import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  Lock,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { PRODUCT_ASSET_OPTIONS } from '../data/publicAssets';
import { api } from '../lib/api';
import {
  CATEGORY_LABELS,
  PAYMENT_METHOD_LABELS,
  formatBs,
  formatUsd,
} from '../lib/currency';
import type {
  InboundLead,
  ItemType,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  StoreSettings,
} from '../types';

type AdminTab = 'settings' | 'products' | 'orders' | 'inbound';

const EMPTY_PRODUCT_FORM = {
  id: '',
  sku: '',
  slug: '',
  name: '',
  category: 'skincare' as ProductCategory,
  item_type: 'physical' as ItemType,
  skin_type: 'Todo tipo de piel',
  active_ingredients: '',
  short_description: '',
  description: '',
  price_usd: 20,
  stock: 10,
  is_featured: false,
  is_active: true,
  image_url: '/assets/skincare-beauty-of-joseon-glow-serum.png',
  seo_title: '',
  meta_description: '',
};

export function AdminPage() {
  const { isAdmin, checkingAuth, login, logout } = useAuth();
  const { refreshStore } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('settings');
  const [loadingData, setLoadingData] = useState(false);
  const [syncingBcv, setSyncingBcv] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [settingsForm, setSettingsForm] = useState<StoreSettings | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [leads, setLeads] = useState<InboundLead[]>([]);
  const [inboundSources, setInboundSources] = useState<
    Array<{ source_page: string; orders: number; revenue_usd: number }>
  >([]);

  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [editingProductModal, setEditingProductModal] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setErrorMsg(null);
    try {
      const data = await api.adminDashboard();
      setSettingsForm(data.store_settings);
      setProducts(data.products);
      setOrders(data.orders);
      setOrderItems(data.order_items);
      setLeads(data.leads);
      setInboundSources(data.inbound_sources);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error cargando panel.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadDashboard();
    }
  }, [isAdmin, loadDashboard]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      await login(email, password);
      setPassword('');
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : 'Credenciales inválidas.'
      );
    } finally {
      setLoggingIn(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await api.adminUpdateSettings(settingsForm);
      setSettingsForm(res.store_settings);
      await refreshStore();
      setFeedback(
        `Configuración actualizada. Tasa BCV activa: ${formatBs(res.store_settings.bcv_rate)}.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo actualizar.'
      );
    }
  };

  const handleSyncBcv = async () => {
    setSyncingBcv(true);
    setFeedback(null);
    setErrorMsg(null);
    try {
      const res = await api.adminSyncBcv();
      setSettingsForm(res.store_settings);
      await refreshStore();
      if (res.synced) {
        setFeedback(res.message);
      } else {
        setErrorMsg(res.message);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'No se pudo consultar la tasa del día. Puedes ingresarla manualmente.'
      );
    } finally {
      setSyncingBcv(false);
    }
  };

  const openNewProduct = () => {
    setProductForm(EMPTY_PRODUCT_FORM);
    setEditingProductModal(true);
  };

  const openEditProduct = (p: Product) => {
    setProductForm({
      id: p.id,
      sku: p.sku,
      slug: p.slug,
      name: p.name,
      category: p.category,
      item_type: p.item_type,
      skin_type: p.skin_type,
      active_ingredients: p.active_ingredients,
      short_description: p.short_description,
      description: p.description,
      price_usd: p.price_usd,
      stock: p.stock,
      is_featured: p.is_featured,
      is_active: p.is_active,
      image_url: p.image_url,
      seo_title: p.seo_title,
      meta_description: p.meta_description,
    });
    setEditingProductModal(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    try {
      if (productForm.id) {
        await api.adminUpdateProduct(productForm.id, productForm);
        setFeedback(`Producto "${productForm.name}" actualizado.`);
      } else {
        await api.adminCreateProduct(productForm);
        setFeedback(`Producto "${productForm.name}" creado.`);
      }
      setEditingProductModal(false);
      await Promise.all([loadDashboard(), refreshStore()]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error guardando producto.'
      );
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    payload: { payment_status?: PaymentStatus; order_status?: OrderStatus }
  ) => {
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await api.adminUpdateOrderStatus(orderId, payload);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.order : o))
      );
      setFeedback(`Pedido ${res.order.order_code} actualizado.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error actualizando pedido.'
      );
    }
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <div className="h-64 animate-pulse rounded-3xl bg-[#f3e6ea]" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <SeoHead
          title="Acceso Administrativo | CandyBlush / Romas Beauty"
          description="Panel administrativo protegido."
          noIndex
        />
        <div className="rounded-3xl border border-[#efe2e6] bg-white p-8 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B263E] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-center font-serif text-3xl font-bold text-[#1F1A1C]">
            Panel Administrativo
          </h1>
          <p className="mt-1 text-center text-xs text-[#6B5E62]">
            Inicia sesión para gestionar productos, tasa BCV y pedidos.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Correo administrativo
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@candyblushromas.com"
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-3.5 py-2.5 text-sm outline-none focus:border-[#631c31]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-3.5 py-2.5 text-sm outline-none focus:border-[#631c31]"
              />
            </div>

            {loginError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-[#631c31] py-3 text-sm font-semibold text-white hover:bg-[#7d2440] disabled:opacity-60"
            >
              {loggingIn ? 'Verificando...' : 'Ingresar al Panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Admin Dashboard | CandyBlush / Romas Beauty"
        description="Gestión de tasa BCV, catálogo, pedidos e Inbound analytics."
        noIndex
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efe2e6] pb-6">
        <div>
          <h1 className="font-serif text-4xl font-bold text-[#241b1e]">
            Administración CandyBlush / Romas Beauty
          </h1>
          <p className="mt-1 text-xs text-[#6d5960]">
            Control de tasa BCV, catálogo, pedidos protegidos y atribución
            Inbound (source_page).
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d6bcc4] bg-white px-4 py-2 text-xs font-semibold text-[#433338] hover:bg-[#f9ebef]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
            Recargar
          </button>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#241b1e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3b2d32]"
          >
            <LogOut className="h-3.5 w-3.5" /> Salir
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { key: 'settings', label: 'Tasa BCV & Pagos', icon: Settings },
          { key: 'orders', label: `Pedidos (${orders.length})`, icon: ShoppingCart },
          { key: 'products', label: `Productos (${products.length})`, icon: Package },
          { key: 'inbound', label: `Inbound & Leads (${leads.length})`, icon: BarChart3 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key as AdminTab)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-[#631c31] text-white'
                  : 'border border-[#e3cfd5] bg-white text-[#433338] hover:bg-[#fdf5f7]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* TAB 1: Store Settings & BCV Rate */}
      {activeTab === 'settings' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 rounded-3xl border border-[#efe2e6] bg-white p-6 shadow-2xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#f3e6ea] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
                Configuración de Tasa BCV y Métodos de Pago
              </h2>
              <p className="text-xs text-[#6B5E62]">
                Los pedidos anteriores conservan su propia `bcv_rate_applied` congelada. ·{' '}
                <strong>Última actualización:</strong>{' '}
                {new Date(settingsForm.updated_at).toLocaleString('es-VE')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={syncingBcv}
                onClick={() => void handleSyncBcv()}
                className="inline-flex items-center gap-2 rounded-full border border-[#8B263E] bg-[#F3E2E4]/65 px-5 py-2.5 text-xs font-semibold text-[#8B263E] transition-all duration-300 ease-out hover:bg-[#F3E2E4] disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncingBcv ? 'animate-spin' : ''}`} />
                {syncingBcv ? 'Consultando BCV...' : 'Actualizar tasa del día'}
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#8B263E] px-6 py-2.5 text-xs font-semibold text-white transition-all duration-300 ease-out hover:bg-[#721d32]"
              >
                <Save className="h-4 w-4" /> Guardar Cambios
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-bold text-[#8B263E]">
                Tasa BCV (Bs. por 1 USD) *
              </label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={settingsForm.bcv_rate}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    bcv_rate: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-2xl border-2 border-[#d49fb0] bg-[#FAF7F5] px-3.5 py-2.5 text-base font-bold text-[#1F1A1C] outline-none focus:border-[#8B263E]"
              />
              <span className="mt-1 block text-[11px] text-[#6B5E62]">
                Actualizado el {new Date(settingsForm.updated_at).toLocaleString('es-VE')}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Banco Pago Móvil
              </label>
              <input
                type="text"
                required
                value={settingsForm.pago_movil_bank}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    pago_movil_bank: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Teléfono Pago Móvil
              </label>
              <input
                type="text"
                required
                value={settingsForm.pago_movil_phone}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    pago_movil_phone: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                C.I. / RIF Pago Móvil
              </label>
              <input
                type="text"
                required
                value={settingsForm.pago_movil_id}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    pago_movil_id: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Correo Zelle
              </label>
              <input
                type="email"
                required
                value={settingsForm.zelle_email}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    zelle_email: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Titular Zelle
              </label>
              <input
                type="text"
                required
                value={settingsForm.zelle_holder}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    zelle_holder: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#433338]">
                Punto de retiro en Barcelona (Venezuela)
              </label>
              <input
                type="text"
                required
                value={settingsForm.pickup_location}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    pickup_location: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                WhatsApp Tienda (58...)
              </label>
              <input
                type="text"
                required
                value={settingsForm.whatsapp_number}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    whatsapp_number: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#433338]">
                Notas de envío nacional (MRW / Zoom)
              </label>
              <textarea
                rows={2}
                value={settingsForm.shipping_notes}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    shipping_notes: e.target.value,
                  })
                }
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: Orders */}
      {activeTab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const itemsForOrder = orderItems.filter(
              (i) => i.order_id === order.id
            );
            return (
              <article
                key={order.id}
                className="rounded-3xl border border-[#efe2e6] bg-white p-6 shadow-2xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f3e6ea] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-serif text-2xl font-bold text-[#241b1e]">
                        {order.order_code}
                      </h3>
                      <Link
                        to={`/orden/${order.order_code}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#631c31] hover:underline"
                      >
                        Ver comprobante <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <p className="text-xs text-[#6d5960]">
                      {new Date(order.created_at).toLocaleString('es-VE')} ·
                      Origen Inbound:{' '}
                      <code className="rounded bg-[#f9ebef] px-1.5 py-0.5 text-[#631c31]">
                        {order.source_page}
                      </code>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-[#241b1e]">
                      {formatUsd(order.total_usd)}
                    </p>
                    <p className="text-xs font-semibold text-[#8c2f4d]">
                      {formatBs(order.total_bs)} (Tasa congelada:{' '}
                      {order.bcv_rate_applied.toFixed(2)})
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 text-xs md:grid-cols-3">
                  <div className="space-y-1">
                    <strong className="block uppercase text-[#8c2f4d]">
                      Cliente
                    </strong>
                    <p>{order.customer_name}</p>
                    <p>
                      {order.customer_id_doc} · {order.customer_whatsapp}
                    </p>
                    <p className="text-[#6d5960]">{order.customer_email}</p>
                  </div>

                  <div className="space-y-1">
                    <strong className="block uppercase text-[#8c2f4d]">
                      Entrega & Pago
                    </strong>
                    <p>
                      {order.delivery_method === 'pickup'
                        ? 'Retiro Barcelona'
                        : 'MRW / Zoom'}{' '}
                      ({order.shipping_city})
                    </p>
                    <p className="text-[#6d5960]">
                      {order.shipping_agency_or_address}
                    </p>
                    <p>
                      {PAYMENT_METHOD_LABELS[order.payment_method]} · Ref:{' '}
                      <strong>{order.payment_reference}</strong>
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block font-bold uppercase text-[#8c2f4d]">
                        Estado de Pago
                      </label>
                      <select
                        value={order.payment_status}
                        onChange={(e) =>
                          void handleUpdateOrder(order.id, {
                            payment_status: e.target.value as PaymentStatus,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="pending_verification">
                          Pendiente por verificar
                        </option>
                        <option value="verified">Pago Verificado</option>
                        <option value="cash_on_pickup">
                          Efectivo al retirar
                        </option>
                        <option value="cancelled">Anulado</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold uppercase text-[#8c2f4d]">
                        Estado del Pedido
                      </label>
                      <select
                        value={order.order_status}
                        onChange={(e) =>
                          void handleUpdateOrder(order.id, {
                            order_status: e.target.value as OrderStatus,
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="new">Nuevo</option>
                        <option value="preparing">Preparando</option>
                        <option value="shipped_or_ready">
                          Enviado / Listo en tienda
                        </option>
                        <option value="completed">Completado</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-[#fdfaf8] p-3 text-xs text-[#433338]">
                  <strong>Ítems:</strong>{' '}
                  {itemsForOrder
                    .map(
                      (i) =>
                        `${i.quantity}x ${i.product_name_snapshot} (${formatUsd(i.line_total_usd)})`
                    )
                    .join(' · ')}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 3: Products */}
      {activeTab === 'products' && (
        <div className="mt-6 space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#631c31] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7d2440]"
            >
              <Plus className="h-4 w-4" /> Nuevo Producto / Curso
            </button>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#efe2e6] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fdf5f7] uppercase text-[#6d5960]">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Precio USD / Bs.</th>
                  <th className="px-4 py-3 text-center">Stock</th>
                  <th className="px-4 py-3 text-center">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3e6ea]">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={p.image_url}
                          alt={p.name}
                          className="h-10 w-10 rounded-xl object-cover bg-[#FAF7F5]"
                        />
                        <div>
                          <p className="font-bold text-[#241b1e]">{p.name}</p>
                          <p className="text-[11px] text-[#6d5960]">{p.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {CATEGORY_LABELS[p.category] || p.category}
                    </td>
                    <td className="px-4 py-3">
                      <strong>{formatUsd(p.price_usd)}</strong>
                      <span className="block text-[#8c2f4d]">
                        {formatBs(
                          p.price_usd * (settingsForm?.bcv_rate || 46.85)
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-bold">
                      {p.stock}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          p.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-neutral-100 text-neutral-500'
                        }`}
                      >
                        {p.is_active ? 'Activo' : 'Oculto'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="rounded-full border border-[#d6bcc4] px-3 py-1 font-semibold text-[#631c31] hover:bg-[#f9ebef]"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Inbound & Leads */}
      {activeTab === 'inbound' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#efe2e6] bg-white p-6 lg:col-span-5">
            <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
              Atribución por página de origen (source_page)
            </h2>
            <p className="mt-1 text-xs text-[#6d5960]">
              Páginas o rutas desde donde entraron los visitantes que realizaron pedidos.
            </p>
            <ul className="mt-4 divide-y divide-[#f3e6ea] text-sm">
              {inboundSources.map((src) => (
                <li
                  key={src.source_page}
                  className="flex items-center justify-between py-3"
                >
                  <code className="rounded bg-[#fdf5f7] px-2 py-1 text-xs text-[#631c31]">
                    {src.source_page}
                  </code>
                  <div className="text-right text-xs">
                    <strong className="block text-[#241b1e]">
                      {src.orders} pedido(s)
                    </strong>
                    <span className="text-[#6d5960]">
                      {formatUsd(src.revenue_usd)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#efe2e6] bg-white p-6 lg:col-span-7">
            <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
              Leads Inbound Captados ({leads.length})
            </h2>
            <div className="mt-4 space-y-3">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="rounded-2xl border border-[#f2e6ea] bg-[#fdfaf8] p-4 text-xs"
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <strong className="text-sm text-[#241b1e]">
                      {lead.name}
                    </strong>
                    <span className="text-[#8c2f4d] font-semibold">
                      {lead.skin_interest}
                    </span>
                  </div>
                  <p className="mt-1 text-[#5e4a50]">
                    {lead.email} · WhatsApp: {lead.whatsapp} · Origen:{' '}
                    <code>{lead.source_page}</code>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Product Modal */}
      {editingProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241b1e]/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
              {productForm.id ? 'Editar Producto' : 'Nuevo Producto'}
            </h2>

            <form onSubmit={handleSaveProduct} className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold">Nombre *</label>
                <input
                  type="text"
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({ ...productForm, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">SKU *</label>
                <input
                  type="text"
                  required
                  value={productForm.sku}
                  onChange={(e) =>
                    setProductForm({ ...productForm, sku: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Slug SEO *</label>
                <input
                  type="text"
                  required
                  value={productForm.slug}
                  onChange={(e) =>
                    setProductForm({ ...productForm, slug: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Categoría</label>
                <select
                  value={productForm.category}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      category: e.target.value as ProductCategory,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                >
                  <option value="skincare">skincare</option>
                  <option value="maquillaje">maquillaje</option>
                  <option value="perfumes">perfumes</option>
                  <option value="kits">kits</option>
                  <option value="cursos">cursos</option>
                </select>
              </div>

              <div>
                <label className="font-semibold">Tipo</label>
                <select
                  value={productForm.item_type}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      item_type: e.target.value as ItemType,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                >
                  <option value="physical">physical</option>
                  <option value="kit">kit</option>
                  <option value="course">course</option>
                </select>
              </div>

              <div>
                <label className="font-semibold">Precio USD *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.5"
                  required
                  value={productForm.price_usd}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      price_usd: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Stock *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={productForm.stock}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      stock: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Tipo de piel</label>
                <input
                  type="text"
                  value={productForm.skin_type}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      skin_type: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Imagen del catálogo (/assets/)</label>
                <select
                  value={productForm.image_url}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      image_url: e.target.value,
                    })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#e3cfd5] bg-white px-3 py-2 text-sm"
                >
                  {PRODUCT_ASSET_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>
                      {opt.label} ({opt.url.split('/').pop()})
                    </option>
                  ))}
                  {!PRODUCT_ASSET_OPTIONS.some((o) => o.url === productForm.image_url) && (
                    <option value={productForm.image_url}>
                      {productForm.image_url}
                    </option>
                  )}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold">Ingredientes activos</label>
                <input
                  type="text"
                  value={productForm.active_ingredients}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      active_ingredients: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold">Descripción corta *</label>
                <input
                  type="text"
                  required
                  value={productForm.short_description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      short_description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold">Descripción técnica</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">SEO Title</label>
                <input
                  type="text"
                  value={productForm.seo_title}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      seo_title: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="font-semibold">Meta Description</label>
                <input
                  type="text"
                  value={productForm.meta_description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      meta_description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-[#e3cfd5] px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center gap-4 sm:col-span-2 pt-1">
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        is_featured: e.target.checked,
                      })
                    }
                  />
                  Destacado en Home
                </label>
                <label className="inline-flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={productForm.is_active}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        is_active: e.target.checked,
                      })
                    }
                  />
                  Activo en tienda
                </label>
              </div>

              <div className="mt-3 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditingProductModal(false)}
                  className="rounded-full border border-[#d6bcc4] px-5 py-2 font-semibold text-[#433338]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#631c31] px-6 py-2 font-semibold text-white hover:bg-[#7d2440]"
                >
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
