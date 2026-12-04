import './env.js';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import {
  BusinessError,
  calculateShippingCost,
  createAuthoritativeOrder,
  evaluatePromoDiscount,
  round2,
} from './business.js';
import { getDb, saveDb } from './db.js';
import {
  ADMIN_COOKIE_NAME,
  ORDER_COOKIE_NAME,
  canAccessOrder,
  getAdminEmail,
  isAdminAuthenticated,
  isAdminPasswordConfigured,
  isValidEmail,
  isValidImageUrl,
  isValidPhone,
  rateLimit,
  requireAdmin,
  sanitizeMultilineText,
  sanitizeSlug,
  sanitizeText,
  signToken,
  verifyAdminCredentials,
} from './security.js';
import type {
  ItemType,
  LineType,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
} from './types.js';

const VALID_LINE_TYPES: LineType[] = ['producto', 'curso', 'b2b'];

function inferLeadLineType(
  rawLineType: unknown,
  skinInterest: string,
  sourcePage: string
): LineType {
  if (typeof rawLineType === 'string' && VALID_LINE_TYPES.includes(rawLineType as LineType)) {
    return rawLineType as LineType;
  }
  const haystack = `${skinInterest} ${sourcePage}`.toLowerCase();
  if (
    haystack.includes('b2b') ||
    haystack.includes('media kit') ||
    haystack.includes('alianza') ||
    haystack.includes('casos-de-exito') ||
    haystack.includes('creamos-juntas')
  ) {
    return 'b2b';
  }
  if (
    haystack.includes('curso') ||
    haystack.includes('masterclass') ||
    haystack.includes('taller') ||
    haystack.includes('lista de espera') ||
    haystack.includes('academia')
  ) {
    return 'curso';
  }
  return 'producto';
}

async function dispatchAutomationWebhook(order: Order, items: OrderItem[]): Promise<void> {
  const webhookUrl = (process.env.AUTOMATION_WEBHOOK_URL || '').trim();
  if (!webhookUrl || !/^https?:\/\//i.test(webhookUrl)) return;

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(4000),
      body: JSON.stringify({
        orderId: order.order_code,
        lineType: order.lineType,
        customer: {
          name: order.customer_name,
          idDoc: order.customer_id_doc,
          email: order.customer_email,
          whatsapp: order.customer_whatsapp,
          city: order.shipping_city,
        },
        items: items.map((item) => ({
          productId: item.product_id,
          name: item.product_name_snapshot,
          quantity: item.quantity,
          unitPriceUsd: item.unit_price_usd_snapshot,
          lineTotalUsd: item.line_total_usd,
        })),
        totalUsd: order.total_usd,
        totalBs: order.total_bs,
        paymentMethod: order.payment_method,
        source: order.source_page,
      }),
    });
  } catch {
    // Non-blocking automation webhook: never fail order creation if unreachable
  }
}

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT || 3001);
const isProduction = process.env.NODE_ENV === 'production';

function shouldSetSecureCookie(req: express.Request): boolean {
  return isProduction && (req.secure || req.get('x-forwarded-proto') === 'https');
}

// Security headers via Helmet
app.use(
  helmet({
    contentSecurityPolicy: isProduction
      ? {
          directives: {
            defaultSrc: ["'self'"],
            imgSrc: ["'self'", 'data:', 'https:'],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            scriptSrc: ["'self'"],
            connectSrc: ["'self'"],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'candyblush-romas-beauty-api' });
});

// Public Storefront Settings & Featured Products
app.get('/api/storefront', (_req, res) => {
  const db = getDb();
  const activeProducts = db.products.filter((p) => p.is_active);
  res.json({
    store_settings: db.store_settings,
    featured_products: activeProducts.filter((p) => p.is_featured).slice(0, 8),
    total_products: activeProducts.length,
  });
});

// Public Products Catalog (supports filtering, search, sorting)
app.get('/api/products', (req, res) => {
  const db = getDb();
  const category = sanitizeText(req.query.category, 30);
  const skinType = sanitizeText(req.query.skin_type, 60).toLowerCase();
  const search = sanitizeText(req.query.q, 100).toLowerCase();
  const sort = sanitizeText(req.query.sort, 30);

  let results = db.products.filter((p) => p.is_active);

  if (category && category !== 'all') {
    results = results.filter((p) => p.category === category);
  }
  if (skinType && skinType !== 'all') {
    results = results.filter((p) =>
      p.skin_type.toLowerCase().includes(skinType)
    );
  }
  if (search) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search) ||
        p.short_description.toLowerCase().includes(search) ||
        p.active_ingredients.toLowerCase().includes(search) ||
        p.skin_type.toLowerCase().includes(search)
    );
  }

  switch (sort) {
    case 'price_asc':
      results.sort((a, b) => a.price_usd - b.price_usd);
      break;
    case 'price_desc':
      results.sort((a, b) => b.price_usd - a.price_usd);
      break;
    case 'name_asc':
      results.sort((a, b) => a.name.localeCompare(b.name, 'es'));
      break;
    default:
      results.sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
      break;
  }

  res.json({
    products: results,
    bcv_rate: db.store_settings.bcv_rate,
  });
});

// Public Single Product by Slug
app.get('/api/products/:slug', (req, res) => {
  const slug = sanitizeSlug(req.params.slug);
  const db = getDb();
  const product = db.products.find((p) => p.slug === slug && p.is_active);
  if (!product) {
    res.status(404).json({ error: 'Producto no encontrado.' });
    return;
  }

  const related = db.products
    .filter(
      (p) =>
        p.is_active &&
        p.id !== product.id &&
        (p.category === product.category || p.is_featured)
    )
    .slice(0, 4);

  res.json({
    product,
    related,
    store_settings: db.store_settings,
  });
});

// Server-side Quote / Cart Preview (promo + shipping + Bs conversion)
app.post('/api/cart/quote', (req, res) => {
  const db = getDb();
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  const deliveryMethod =
    req.body?.delivery_method === 'national_shipping'
      ? 'national_shipping'
      : 'pickup';
  const promoCode = sanitizeText(req.body?.promo_code || '', 30);

  let subtotalUsd = 0;
  let hasPhysicalOrKit = false;
  let hasCourseItems = false;

  for (const item of items) {
    const productId = sanitizeText(item?.product_id, 60);
    const qty = Math.max(0, Math.min(50, Number(item?.quantity) || 0));
    const product = db.products.find((p) => p.id === productId && p.is_active);
    if (product && qty > 0) {
      subtotalUsd = round2(subtotalUsd + round2(product.price_usd) * qty);
      if (product.item_type === 'course' || product.category === 'cursos') {
        hasCourseItems = true;
      } else {
        hasPhysicalOrKit = true;
      }
    }
  }

  const { promo_code, discount_usd } = evaluatePromoDiscount(
    subtotalUsd,
    promoCode
  );
  const netSubtotal = Math.max(0, round2(subtotalUsd - discount_usd));
  const shippingCostUsd = calculateShippingCost(
    deliveryMethod,
    netSubtotal,
    hasPhysicalOrKit
  );
  const totalUsd = round2(netSubtotal + shippingCostUsd);
  const bcvRate = db.store_settings.bcv_rate;
  const totalBs = round2(totalUsd * bcvRate);

  res.json({
    subtotal_usd: subtotalUsd,
    promo_code,
    promo_valid: Boolean(promo_code),
    discount_usd,
    shipping_cost_usd: shippingCostUsd,
    total_usd: totalUsd,
    bcv_rate: bcvRate,
    total_bs: totalBs,
    has_physical_items: hasPhysicalOrKit,
    has_course_items: hasCourseItems,
  });
});

// Inbound Lead Capture (Home lead magnet / course waitlist / B2B contact)
app.post('/api/leads', rateLimit('leads', 10, 60_000), async (req, res) => {
  const name = sanitizeText(req.body?.name, 100);
  const email = sanitizeText(req.body?.email, 150).toLowerCase();
  const whatsapp = sanitizeText(req.body?.whatsapp, 30);
  const skinInterest = sanitizeText(req.body?.skin_interest, 120);
  const sourcePage = sanitizeText(req.body?.source_page || '/', 200) || '/';
  const lineType = inferLeadLineType(req.body?.lineType, skinInterest, sourcePage);

  if (name.length < 2) {
    res.status(400).json({ error: 'Ingresa tu nombre.' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    return;
  }
  if (whatsapp && !isValidPhone(whatsapp)) {
    res.status(400).json({ error: 'Número de WhatsApp inválido.' });
    return;
  }

  const lead = {
    id: `lead-${crypto.randomUUID().slice(0, 8)}`,
    lineType,
    name,
    email,
    whatsapp: whatsapp || 'No proporcionado',
    skin_interest: skinInterest || 'Guía Rutina K-Beauty Piel Latina',
    source_page: sourcePage,
    created_at: new Date().toISOString(),
  };

  await saveDb((db) => {
    db.leads.unshift(lead);
  });

  res.status(201).json({
    message:
      '¡Listo! Tu solicitud ha sido registrada con éxito.',
    lead_id: lead.id,
    lineType,
  });
});

// Create Order (Checkout) — Authoritative server-side calculations & automatic lineType split
app.post('/api/orders', rateLimit('orders', 15, 60_000), async (req, res) => {
  try {
    // Reject forbidden card/PIN fields explicitly if ever sent
    const forbiddenFields = ['card_number', 'cvv', 'pin', 'bank_password', 'clave'];
    for (const field of forbiddenFields) {
      if (field in (req.body || {})) {
        res.status(400).json({
          error:
            'Por seguridad nunca solicitamos ni procesamos datos de tarjetas, claves bancarias ni PINes.',
        });
        return;
      }
    }

    const { order, items, createdOrders } = await createAuthoritativeOrder(req.body);

    const splitOrdersWithTokens = createdOrders.map((bundle) => ({
      order: bundle.order,
      items: bundle.items,
      receipt_token: signToken(
        {
          sub: bundle.order.id,
          role: 'order_receipt',
          orderCode: bundle.order.order_code,
        },
        60 * 60 * 24
      ),
    }));

    const receiptToken = splitOrdersWithTokens[0].receipt_token;

    res.cookie(ORDER_COOKIE_NAME, receiptToken, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: shouldSetSecureCookie(req),
      maxAge: 24 * 60 * 60 * 1000,
    });

    // Fire optional non-blocking webhook per order
    void Promise.all(
      createdOrders.map((bundle) =>
        dispatchAutomationWebhook(bundle.order, bundle.items)
      )
    );

    res.status(201).json({
      order,
      items,
      receipt_token: receiptToken,
      split_orders: splitOrdersWithTokens,
    });
  } catch (err) {
    if (err instanceof BusinessError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Error interno procesando el pedido.' });
  }
});

// Protected Order Confirmation Lookup (NEVER exposes PII publicly without token or admin auth)
app.get('/api/orders/:orderCode', (req, res) => {
  const orderCode = sanitizeText(req.params.orderCode, 30).toUpperCase();
  const db = getDb();
  const order = db.orders.find((o) => o.order_code.toUpperCase() === orderCode);

  if (!order) {
    res.status(404).json({ error: 'Pedido no encontrado.' });
    return;
  }

  if (!canAccessOrder(req, order.order_code)) {
    res.status(401).json({
      error:
        'Acceso protegido: por privacidad y seguridad, los datos personales del pedido solo son visibles en tu sesión de compra o desde el panel administrativo.',
    });
    return;
  }

  const items = db.order_items.filter((i) => i.order_id === order.id);
  res.json({
    order,
    items,
    store_settings: db.store_settings,
  });
});

// ================== ADMIN AUTH & MANAGEMENT ==================

app.post('/api/admin/login', rateLimit('admin-login', 8, 60_000), (req, res) => {
  if (!isAdminPasswordConfigured()) {
    res.status(503).json({
      error:
        'No hay clave administrativa configurada en el servidor. Define ADMIN_PASSWORD en el archivo .env de la raíz y reinicia npm run dev.',
    });
    return;
  }

  const email = sanitizeText(req.body?.email, 150);
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!verifyAdminCredentials(email, password)) {
    res.status(401).json({ error: 'Correo o contraseña inválidos.' });
    return;
  }

  const token = signToken(
    {
      sub: email.toLowerCase(),
      role: 'admin',
    },
    60 * 60 * 8 // 8 hours
  );

  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: shouldSetSecureCookie(req),
    maxAge: 8 * 60 * 60 * 1000,
  });

  res.json({ authenticated: true, email: email.toLowerCase() });
});

app.post('/api/admin/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ authenticated: false });
});

app.get('/api/admin/me', (req, res) => {
  res.json({
    authenticated: isAdminAuthenticated(req),
    configured: isAdminPasswordConfigured(),
    admin_email: getAdminEmail(),
  });
});

// Admin: Get full dashboard data (orders, products, settings, leads, inbound analytics)
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const db = getDb();

  // Compute Inbound source_page breakdown
  const sourceStatsMap = new Map<string, { orders: number; revenue_usd: number }>();
  for (const order of db.orders) {
    if (order.order_status === 'cancelled') continue;
    const key = order.source_page || '/';
    const current = sourceStatsMap.get(key) || { orders: 0, revenue_usd: 0 };
    current.orders += 1;
    current.revenue_usd = round2(current.revenue_usd + order.total_usd);
    sourceStatsMap.set(key, current);
  }

  const inbound_sources = Array.from(sourceStatsMap.entries())
    .map(([source_page, stats]) => ({ source_page, ...stats }))
    .sort((a, b) => b.orders - a.orders);

  res.json({
    store_settings: db.store_settings,
    products: db.products,
    orders: db.orders,
    order_items: db.order_items,
    leads: db.leads,
    inbound_sources,
  });
});

// Admin: Update store_settings (including bcv_rate)
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const bcvRate = Number(req.body?.bcv_rate);
  if (!Number.isFinite(bcvRate) || bcvRate <= 0 || bcvRate > 1000000) {
    res.status(400).json({ error: 'La tasa BCV debe ser un número mayor a 0.' });
    return;
  }

  const pago_movil_bank = sanitizeText(req.body?.pago_movil_bank, 80);
  const pago_movil_phone = sanitizeText(req.body?.pago_movil_phone, 30);
  const pago_movil_id = sanitizeText(req.body?.pago_movil_id, 30);
  const zelle_email = sanitizeText(req.body?.zelle_email, 150).toLowerCase();
  const zelle_holder = sanitizeText(req.body?.zelle_holder, 120);
  const pickup_location = sanitizeText(req.body?.pickup_location, 220);
  const shipping_notes = sanitizeMultilineText(req.body?.shipping_notes, 500);
  const whatsapp_number = sanitizeText(req.body?.whatsapp_number, 25).replace(/\D/g, '');

  if (!pago_movil_bank || !pago_movil_phone || !pago_movil_id || !pickup_location) {
    res.status(400).json({
      error: 'Completa todos los campos obligatorios de configuración.',
    });
    return;
  }
  if (zelle_email && !isValidEmail(zelle_email)) {
    res.status(400).json({ error: 'Correo Zelle inválido.' });
    return;
  }

  const updated = await saveDb((db) => {
    db.store_settings = {
      ...db.store_settings,
      bcv_rate: round2(bcvRate),
      pago_movil_bank,
      pago_movil_phone,
      pago_movil_id,
      zelle_email: zelle_email || db.store_settings.zelle_email,
      zelle_holder: zelle_holder || db.store_settings.zelle_holder,
      pickup_location,
      shipping_notes: shipping_notes || db.store_settings.shipping_notes,
      whatsapp_number: whatsapp_number || db.store_settings.whatsapp_number,
      updated_at: new Date().toISOString(),
    };
  });

  res.json({ store_settings: updated.store_settings });
});

// Admin: Sync daily BCV USD-VES rate from public sources (with safe offline fallback)
app.post('/api/admin/bcv-sync', requireAdmin, async (_req, res) => {
  const candidates: Array<{
    url: string;
    source: string;
    extract: (data: Record<string, unknown>) => number | null;
  }> = [
    {
      url: 'https://ve.dolarapi.com/v1/dolares/oficial',
      source: 'DolarAPI BCV Oficial',
      extract: (d) => {
        const val = Number(d?.promedio ?? d?.precio);
        return Number.isFinite(val) && val > 0 && val < 1000000 ? val : null;
      },
    },
    {
      url: 'https://pydolarve.org/api/v1/dollar?page=bcv',
      source: 'PyDolarVe BCV',
      extract: (d) => {
        const monitors = d?.monitors as Record<string, Record<string, unknown>> | undefined;
        const val = Number(monitors?.usd?.price);
        return Number.isFinite(val) && val > 0 && val < 1000000 ? val : null;
      },
    },
  ];

  for (const candidate of candidates) {
    try {
      const response = await fetch(candidate.url, {
        signal: AbortSignal.timeout(4500),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) continue;
      const json = (await response.json()) as Record<string, unknown>;
      const extracted = candidate.extract(json);
      if (extracted !== null) {
        const updated = await saveDb((db) => {
          db.store_settings.bcv_rate = round2(extracted);
          db.store_settings.updated_at = new Date().toISOString();
        });
        res.json({
          synced: true,
          source: candidate.source,
          store_settings: updated.store_settings,
          message: `Tasa BCV actualizada desde ${candidate.source}: Bs. ${updated.store_settings.bcv_rate.toFixed(2)}`,
        });
        return;
      }
    } catch {
      // try next source
    }
  }

  const db = getDb();
  res.json({
    synced: false,
    store_settings: db.store_settings,
    message:
      'No hubo respuesta de la fuente pública BCV en este entorno. Ingresa la tasa manualmente y presiona "Guardar Cambios".',
  });
});

// Admin: Create or update product
const VALID_CATEGORIES: ProductCategory[] = [
  'skincare',
  'maquillaje',
  'perfumes',
  'kits',
  'cursos',
];
const VALID_ITEM_TYPES: ItemType[] = ['physical', 'course', 'kit'];

function validateProductPayload(body: Record<string, unknown>) {
  const name = sanitizeText(body.name, 140);
  const sku = sanitizeText(body.sku, 40).toUpperCase();
  const slug = sanitizeSlug(body.slug || name);
  const category = body.category as ProductCategory;
  const item_type = body.item_type as ItemType;
  const skin_type = sanitizeText(body.skin_type, 80);
  const active_ingredients = sanitizeText(body.active_ingredients, 240);
  const short_description = sanitizeText(body.short_description, 260);
  const description = sanitizeMultilineText(body.description, 2000);
  const price_usd = Number(body.price_usd);
  const stock = Number(body.stock);
  const is_featured = Boolean(body.is_featured);
  const is_active = body.is_active !== false;
  const image_url =
    sanitizeText(body.image_url, 300) ||
    '/assets/skincare-beauty-of-joseon-glow-serum.png';
  const seo_title = sanitizeText(body.seo_title, 120) || `${name} | CandyBlush`;
  const meta_description =
    sanitizeText(body.meta_description, 200) || short_description;

  if (name.length < 3 || !sku || !slug) {
    throw new BusinessError('Nombre, SKU y slug son obligatorios.');
  }
  if (!VALID_CATEGORIES.includes(category)) {
    throw new BusinessError('Categoría de producto inválida.');
  }
  if (!VALID_ITEM_TYPES.includes(item_type)) {
    throw new BusinessError('Tipo de ítem inválido.');
  }
  if (!Number.isFinite(price_usd) || price_usd <= 0 || price_usd > 10000) {
    throw new BusinessError('Precio USD inválido.');
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
    throw new BusinessError('Stock debe ser un entero mayor o igual a 0.');
  }
  if (!isValidImageUrl(image_url)) {
    throw new BusinessError('URL de imagen inválida.');
  }

  const galleryRaw = Array.isArray(body.gallery_urls) ? body.gallery_urls : [image_url];
  const gallery_urls = galleryRaw
    .map((u) => sanitizeText(u, 300))
    .filter((u) => isValidImageUrl(u));
  if (gallery_urls.length === 0) gallery_urls.push(image_url);

  return {
    name,
    sku,
    slug,
    category,
    item_type,
    skin_type: skin_type || 'Todo tipo de piel',
    active_ingredients: active_ingredients || 'Formulación K-Beauty',
    short_description,
    description: description || short_description,
    price_usd: round2(price_usd),
    stock,
    is_featured,
    is_active,
    image_url,
    gallery_urls,
    seo_title,
    meta_description,
  };
}

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const data = validateProductPayload(req.body || {});
    const db = getDb();
    if (db.products.some((p) => p.slug === data.slug)) {
      res.status(409).json({ error: 'Ya existe un producto con ese slug.' });
      return;
    }

    const now = new Date().toISOString();
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      created_at: now,
      updated_at: now,
    };

    await saveDb((store) => {
      store.products.unshift(product);
    });

    res.status(201).json({ product });
  } catch (err) {
    if (err instanceof BusinessError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Error creando producto.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = sanitizeText(req.params.id, 60);
    const data = validateProductPayload(req.body || {});
    let updatedProduct: Product | null = null;

    await saveDb((db) => {
      const idx = db.products.findIndex((p) => p.id === id);
      if (idx === -1) {
        throw new BusinessError('Producto no encontrado.', 404);
      }
      if (db.products.some((p) => p.slug === data.slug && p.id !== id)) {
        throw new BusinessError('Ya existe otro producto con ese slug.', 409);
      }
      updatedProduct = {
        ...db.products[idx],
        ...data,
        updated_at: new Date().toISOString(),
      };
      db.products[idx] = updatedProduct;
    });

    res.json({ product: updatedProduct });
  } catch (err) {
    if (err instanceof BusinessError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: 'Error actualizando producto.' });
  }
});

// Admin: Update order status & payment status
const VALID_PAYMENT_STATUS: PaymentStatus[] = [
  'pending_verification',
  'verified',
  'cash_on_pickup',
  'cancelled',
];
const VALID_ORDER_STATUS: OrderStatus[] = [
  'new',
  'preparing',
  'shipped_or_ready',
  'completed',
  'cancelled',
];

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  const id = sanitizeText(req.params.id, 60);
  const paymentStatus = req.body?.payment_status as PaymentStatus | undefined;
  const orderStatus = req.body?.order_status as OrderStatus | undefined;

  if (paymentStatus && !VALID_PAYMENT_STATUS.includes(paymentStatus)) {
    res.status(400).json({ error: 'Estado de pago inválido.' });
    return;
  }
  if (orderStatus && !VALID_ORDER_STATUS.includes(orderStatus)) {
    res.status(400).json({ error: 'Estado de pedido inválido.' });
    return;
  }

  let foundOrder = null as ReturnType<typeof getDb>['orders'][number] | null;

  await saveDb((db) => {
    const order = db.orders.find((o) => o.id === id);
    if (!order) return;
    if (paymentStatus) order.payment_status = paymentStatus;
    if (orderStatus) order.order_status = orderStatus;
    foundOrder = order;
  });

  if (!foundOrder) {
    res.status(404).json({ error: 'Pedido no encontrado.' });
    return;
  }

  res.json({ order: foundOrder });
});

// Dynamic SEO Sitemap XML
app.get('/sitemap.xml', (req, res) => {
  const db = getDb();
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const staticUrls = ['/', '/tienda', '/guias', '/carrito'];
  const productUrls = db.products
    .filter((p) => p.is_active)
    .map((p) => `/producto/${p.slug}`);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...productUrls]
  .map(
    (url) => `  <url>
    <loc>${baseUrl}${url}</loc>
    <changefreq>weekly</changefreq>
  </url>`
  )
  .join('\n')}
</urlset>`;

  res.type('application/xml').send(xml);
});

// Production static asset serving
if (isProduction) {
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

export default app;

if (!process.env.VERCEL) {
  app.listen(PORT, '127.0.0.1', () => {
    console.log(`CandyBlush / Romas Beauty API listening on http://127.0.0.1:${PORT}`);
  });
}
