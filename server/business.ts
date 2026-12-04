import crypto from 'node:crypto';
import { getDb, saveDb } from './db.js';
import {
  isValidEmail,
  isValidPhone,
  isValidVenezuelanIdDoc,
  sanitizeText,
} from './security.js';
import type {
  DeliveryMethod,
  LineType,
  Order,
  OrderItem,
  PaymentMethod,
  PaymentStatus,
  Product,
} from './types.js';

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const FREE_SHIPPING_THRESHOLD_USD = 80;
export const NATIONAL_SHIPPING_COST_USD = 5;

export function resolveProductLineType(product: Product): LineType {
  return product.item_type === 'course' || product.category === 'cursos'
    ? 'curso'
    : 'producto';
}

export function evaluatePromoDiscount(
  subtotalUsd: number,
  rawPromoCode?: string | null
): { promo_code: string | null; discount_usd: number } {
  const code = sanitizeText(rawPromoCode || '', 30).toUpperCase();
  if (!code) return { promo_code: null, discount_usd: 0 };

  if (code === 'GLOW10') {
    return {
      promo_code: 'GLOW10',
      discount_usd: round2(subtotalUsd * 0.1),
    };
  }
  if (code === 'ROMAS5' && subtotalUsd >= 40) {
    return {
      promo_code: 'ROMAS5',
      discount_usd: 5.0,
    };
  }
  return { promo_code: null, discount_usd: 0 };
}

export function calculateShippingCost(
  deliveryMethod: DeliveryMethod,
  netSubtotalUsd: number,
  hasPhysicalOrKitItems: boolean
): number {
  if (deliveryMethod === 'pickup') return 0;
  if (!hasPhysicalOrKitItems) return 0;
  if (netSubtotalUsd >= FREE_SHIPPING_THRESHOLD_USD) return 0;
  return NATIONAL_SHIPPING_COST_USD;
}

export interface CreateOrderInput {
  items: Array<{ product_id: string; quantity: number }>;
  customer_name: string;
  customer_id_doc: string;
  customer_email: string;
  customer_whatsapp: string;
  delivery_method: DeliveryMethod;
  shipping_city: string;
  shipping_agency_or_address: string;
  payment_method: PaymentMethod;
  payment_reference: string;
  promo_code?: string | null;
  accepted_terms: boolean;
  source_page?: string;
}

export class BusinessError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export interface CreatedOrderBundle {
  order: Order;
  items: OrderItem[];
}

export async function createAuthoritativeOrder(
  rawInput: CreateOrderInput
): Promise<{
  order: Order;
  items: OrderItem[];
  createdOrders: CreatedOrderBundle[];
}> {
  const customer_name = sanitizeText(rawInput.customer_name, 120);
  const customer_id_doc = sanitizeText(rawInput.customer_id_doc, 30).toUpperCase();
  const customer_email = sanitizeText(rawInput.customer_email, 150).toLowerCase();
  const customer_whatsapp = sanitizeText(rawInput.customer_whatsapp, 30);
  const delivery_method = rawInput.delivery_method;
  const shipping_city = sanitizeText(rawInput.shipping_city, 100);
  const shipping_agency_or_address = sanitizeText(
    rawInput.shipping_agency_or_address,
    250
  );
  const payment_method = rawInput.payment_method;
  const payment_reference = sanitizeText(rawInput.payment_reference, 120);
  const source_page = sanitizeText(rawInput.source_page || '/', 200) || '/';

  if (rawInput.accepted_terms !== true) {
    throw new BusinessError(
      'Debes aceptar los términos y condiciones de compra para confirmar el pedido.'
    );
  }

  if (customer_name.length < 3) {
    throw new BusinessError('Ingresa tu nombre y apellido completo.');
  }
  if (!isValidVenezuelanIdDoc(customer_id_doc)) {
    throw new BusinessError(
      'Ingresa una cédula o RIF venezolano válido (ej. V-26450120).'
    );
  }
  if (!isValidEmail(customer_email)) {
    throw new BusinessError('Ingresa un correo electrónico válido.');
  }
  if (!isValidPhone(customer_whatsapp)) {
    throw new BusinessError(
      'Ingresa un número de WhatsApp válido (ej. 0414-7892345).'
    );
  }

  if (delivery_method !== 'pickup' && delivery_method !== 'national_shipping') {
    throw new BusinessError('Método de entrega inválido.');
  }

  const validPaymentMethods: PaymentMethod[] = [
    'pago_movil',
    'zelle',
    'transferencia',
    'efectivo_tienda',
  ];
  if (!validPaymentMethods.includes(payment_method)) {
    throw new BusinessError('Método de pago inválido.');
  }

  // Regla de negocio: efectivo_tienda solo aplica para retiro presencial
  if (delivery_method === 'national_shipping' && payment_method === 'efectivo_tienda') {
    throw new BusinessError(
      'El pago en efectivo en tienda solo está disponible para retiro presencial en Barcelona, Venezuela.'
    );
  }

  if (payment_method === 'pago_movil' || payment_method === 'transferencia') {
    if (!/^[A-Za-z0-9-]{6,30}$/.test(payment_reference)) {
      throw new BusinessError(
        'Para Pago Móvil o transferencia debes ingresar el número de referencia bancaria (mínimo 6 dígitos).'
      );
    }
  } else if (payment_method === 'zelle') {
    if (payment_reference.length < 3) {
      throw new BusinessError(
        'Para pagos por Zelle debes indicar el nombre del titular de la cuenta que envía.'
      );
    }
  }

  if (!Array.isArray(rawInput.items) || rawInput.items.length === 0) {
    throw new BusinessError('Tu carrito está vacío.');
  }

  // Merge duplicate product_ids cleanly
  const requestedQtyById = new Map<string, number>();
  for (const entry of rawInput.items) {
    const productId = sanitizeText(entry?.product_id, 60);
    const qty = Number(entry?.quantity);
    if (!productId || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new BusinessError('Cantidad de producto inválida.');
    }
    requestedQtyById.set(productId, (requestedQtyById.get(productId) || 0) + qty);
  }

  const createdOrders: CreatedOrderBundle[] = [];

  await saveDb((db) => {
    const settings = db.store_settings;
    const bcvRateApplied = Number(settings.bcv_rate);
    if (!Number.isFinite(bcvRateApplied) || bcvRateApplied <= 0) {
      throw new BusinessError('Tasa BCV no configurada correctamente.', 500);
    }

    const groupedLines: Record<'producto' | 'curso', Array<{ product: Product; quantity: number }>> = {
      producto: [],
      curso: [],
    };

    let combinedSubtotalUsd = 0;

    for (const [productId, quantity] of requestedQtyById.entries()) {
      const product = db.products.find((p) => p.id === productId && p.is_active);
      if (!product) {
        throw new BusinessError(
          `Uno de los productos seleccionados ya no está disponible (${productId}).`
        );
      }
      if (product.stock < quantity) {
        throw new BusinessError(
          `Stock insuficiente para "${product.name}". Disponible: ${product.stock} unidad(es).`
        );
      }

      const lineType = resolveProductLineType(product) === 'curso' ? 'curso' : 'producto';
      groupedLines[lineType].push({ product, quantity });
      combinedSubtotalUsd = round2(combinedSubtotalUsd + round2(product.price_usd) * quantity);
    }

    const hasPhysicalGroup = groupedLines.producto.length > 0;
    if (hasPhysicalGroup && delivery_method === 'national_shipping') {
      if (shipping_city.length < 2) {
        throw new BusinessError('Indica la ciudad/estado de destino para el envío.');
      }
      if (shipping_agency_or_address.length < 5) {
        throw new BusinessError(
          'Indica la agencia MRW / Zoom o dirección exacta de entrega.'
        );
      }
    }

    const { promo_code, discount_usd: totalDiscountUsd } = evaluatePromoDiscount(
      combinedSubtotalUsd,
      rawInput.promo_code
    );

    const activeGroups = (['producto', 'curso'] as const).filter(
      (groupType) => groupedLines[groupType].length > 0
    );

    let remainingDiscount = totalDiscountUsd;
    const createdTimestamp = new Date().toISOString();

    for (let idx = 0; idx < activeGroups.length; idx++) {
      const groupLineType = activeGroups[idx];
      const entries = groupedLines[groupLineType];
      const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
      const orderCode = `CB-${db.next_order_number}`;
      db.next_order_number += 1;

      let groupSubtotalUsd = 0;
      const nextOrderItems: OrderItem[] = [];

      for (const { product, quantity } of entries) {
        const unitPrice = round2(product.price_usd);
        const lineTotal = round2(unitPrice * quantity);
        groupSubtotalUsd = round2(groupSubtotalUsd + lineTotal);

        nextOrderItems.push({
          id: `oi-${crypto.randomUUID().slice(0, 8)}`,
          order_id: orderId,
          product_id: product.id,
          product_name_snapshot: product.name,
          unit_price_usd_snapshot: unitPrice,
          quantity,
          line_total_usd: lineTotal,
          lineType: groupLineType,
        });
      }

      const isLastGroup = idx === activeGroups.length - 1;
      const groupDiscountUsd = isLastGroup
        ? round2(remainingDiscount)
        : combinedSubtotalUsd > 0
          ? round2((totalDiscountUsd * groupSubtotalUsd) / combinedSubtotalUsd)
          : 0;
      remainingDiscount = round2(Math.max(0, remainingDiscount - groupDiscountUsd));

      const groupNetSubtotal = Math.max(0, round2(groupSubtotalUsd - groupDiscountUsd));
      const isCourseGroup = groupLineType === 'curso';
      const effectiveDelivery: DeliveryMethod = isCourseGroup ? 'pickup' : delivery_method;
      const shippingCostUsd = calculateShippingCost(
        effectiveDelivery,
        groupNetSubtotal,
        !isCourseGroup
      );
      const totalUsd = round2(groupNetSubtotal + shippingCostUsd);
      const totalBs = round2(totalUsd * bcvRateApplied);

      const paymentStatus: PaymentStatus =
        payment_method === 'efectivo_tienda' ? 'cash_on_pickup' : 'pending_verification';

      const order: Order = {
        id: orderId,
        order_code: orderCode,
        lineType: groupLineType,
        created_at: createdTimestamp,
        customer_name,
        customer_id_doc,
        customer_email,
        customer_whatsapp,
        delivery_method: effectiveDelivery,
        shipping_city: isCourseGroup
          ? 'Barcelona, Anzoátegui'
          : effectiveDelivery === 'pickup'
            ? 'Barcelona, Anzoátegui'
            : shipping_city,
        shipping_agency_or_address: isCourseGroup
          ? 'Reserva Academia CandyBlush (Sin envío físico)'
          : effectiveDelivery === 'pickup'
            ? `Retiro en tienda: ${settings.pickup_location}`
            : shipping_agency_or_address,
        payment_method,
        payment_reference:
          payment_method === 'efectivo_tienda'
            ? 'Pago en efectivo al retirar en Barcelona, Venezuela'
            : payment_reference,
        subtotal_usd: groupSubtotalUsd,
        discount_usd: groupDiscountUsd,
        promo_code,
        shipping_cost_usd: shippingCostUsd,
        total_usd: totalUsd,
        bcv_rate_applied: bcvRateApplied,
        total_bs: totalBs,
        payment_status: paymentStatus,
        order_status: 'new',
        accepted_terms: true,
        source_page,
      };

      db.orders.unshift(order);
      db.order_items.push(...nextOrderItems);
      createdOrders.push({ order, items: nextOrderItems });
    }

    // Deduct stock atomically after all split orders succeed
    for (const [productId, quantity] of requestedQtyById.entries()) {
      const product = db.products.find((p) => p.id === productId);
      if (product) {
        product.stock = Math.max(0, product.stock - quantity);
        product.updated_at = createdTimestamp;
      }
    }
  });

  if (createdOrders.length === 0) {
    throw new BusinessError('No se pudo procesar la orden.', 500);
  }

  return {
    order: createdOrders[0].order,
    items: createdOrders[0].items,
    createdOrders,
  };
}

export function getPublicStoreSettings() {
  const { store_settings } = getDb();
  return store_settings;
}
