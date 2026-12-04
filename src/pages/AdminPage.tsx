import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  Download,
  ExternalLink,
  Filter,
  GraduationCap,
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
  buildLeadCsvRows,
  buildOrderCsvRows,
  downloadCsvFile,
} from '../lib/csvExport';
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

type AdminTab =
  | 'orders_productos'
  | 'orders_cursos'
  | 'leads_b2b'
  | 'catalog'
  | 'settings'
  | 'inbound';

type DateRangeFilter = 'all' | 'today' | '7d' | '30d' | 'custom';

function matchesDateFilter(
  isoDate: string,
  range: DateRangeFilter,
  customDay: string
): boolean {
  if (range === 'all') return true;
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  if (range === 'today') {
    return d.toDateString() === now.toDateString();
  }
  if (range === '7d') {
    return now.getTime() - d.getTime() <= 7 * 86400000;
  }
  if (range === '30d') {
    return now.getTime() - d.getTime() <= 30 * 86400000;
  }
  if (range === 'custom' && customDay) {
    return isoDate.slice(0, 10) === customDay;
  }
  return true;
}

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
  const {
    isAdmin,
    adminConfigured,
    adminEmailHint,
    checkingAuth,
    login,
    logout,
  } = useAuth();
  const { refreshStore } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    if (adminEmailHint) {
      setEmail((prev) => prev || adminEmailHint);
    }
  }, [adminEmailHint]);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders_productos');
  const [dateFilter, setDateFilter] = useState<DateRangeFilter>('all');
  const [customDate, setCustomDate] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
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

  const orderItemsByOrderId = useMemo(() => {
    const map = new Map<string, OrderItem[]>();
    for (const item of orderItems) {
      const list = map.get(item.order_id) || [];
      list.push(item);
      map.set(item.order_id, list);
    }
    return map;
  }, [orderItems]);

  const filterOrder = useCallback(
    (order: Order) => {
      if (!matchesDateFilter(order.created_at, dateFilter, customDate)) {
        return false;
      }
      if (statusFilter === 'all') return true;
      if (statusFilter === 'pending_verification' || statusFilter === 'verified') {
        return order.payment_status === statusFilter;
      }
      return order.order_status === statusFilter;
    },
    [dateFilter, customDate, statusFilter]
  );

  const productOrdersAll = useMemo(
    () => orders.filter((o) => o.lineType !== 'curso'),
    [orders]
  );
  const courseOrdersAll = useMemo(
    () => orders.filter((o) => o.lineType === 'curso'),
    [orders]
  );

  const productOrdersFiltered = useMemo(
    () => productOrdersAll.filter(filterOrder),
    [productOrdersAll, filterOrder]
  );
  const courseOrdersFiltered = useMemo(
    () => courseOrdersAll.filter(filterOrder),
    [courseOrdersAll, filterOrder]
  );

  const courseLeadsAll = useMemo(
    () => leads.filter((l) => l.lineType === 'curso'),
    [leads]
  );
  const b2bLeadsAll = useMemo(
    () => leads.filter((l) => l.lineType === 'b2b'),
    [leads]
  );
  const productLeadsAll = useMemo(
    () => leads.filter((l) => l.lineType !== 'curso' && l.lineType !== 'b2b'),
    [leads]
  );

  const courseLeadsFiltered = useMemo(
    () =>
      courseLeadsAll.filter((l) =>
        matchesDateFilter(l.created_at, dateFilter, customDate)
      ),
    [courseLeadsAll, dateFilter, customDate]
  );
  const b2bLeadsFiltered = useMemo(
    () =>
      b2bLeadsAll.filter((l) =>
        matchesDateFilter(l.created_at, dateFilter, customDate)
      ),
    [b2bLeadsAll, dateFilter, customDate]
  );
  const productLeadsFiltered = useMemo(
    () =>
      productLeadsAll.filter((l) =>
        matchesDateFilter(l.created_at, dateFilter, customDate)
      ),
    [productLeadsAll, dateFilter, customDate]
  );

  const todayStamp = new Date().toISOString().slice(0, 10);

  const handleExportProducts = () => {
    const rows = [
      ...buildOrderCsvRows(productOrdersFiltered, orderItems),
      ...buildLeadCsvRows(productLeadsFiltered),
    ];
    downloadCsvFile(`candyblush-productos-${todayStamp}.csv`, rows);
    setFeedback(`Exportados ${rows.length} registro(s) de Productos a CSV.`);
  };

  const handleExportCourses = () => {
    const rows = [
      ...buildOrderCsvRows(courseOrdersFiltered, orderItems),
      ...buildLeadCsvRows(courseLeadsFiltered),
    ];
    downloadCsvFile(`candyblush-cursos-${todayStamp}.csv`, rows);
    setFeedback(`Exportados ${rows.length} registro(s) de Cursos / Academia a CSV.`);
  };

  const handleExportB2b = () => {
    const rows = buildLeadCsvRows(b2bLeadsFiltered);
    downloadCsvFile(`candyblush-b2b-${todayStamp}.csv`, rows);
    setFeedback(`Exportados ${rows.length} registro(s) de Alianzas B2B a CSV.`);
  };

  const handleExportAllSeparated = () => {
    handleExportProducts();
    setTimeout(() => handleExportCourses(), 180);
    setTimeout(() => handleExportB2b(), 360);
    setFeedback(
      'Descarga iniciada en 3 archivos CSV separados: Productos, Cursos y Alianzas B2B.'
    );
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
            Inicia sesión con las credenciales configuradas en <code>.env</code>.
          </p>

          {!adminConfigured && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900"
            >
              <strong>Configuración pendiente en local:</strong> crea el archivo{' '}
              <code>.env</code> en la raíz a partir de <code>.env.example</code>,
              define <code>ADMIN_PASSWORD</code> y reinicia{' '}
              <code>npm run dev</code>.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Correo administrativo
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={adminEmailHint}
                className="mt-1 w-full rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-3.5 py-2.5 text-sm outline-none focus:border-[#631c31]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#433338]">
                Contraseña (<code>ADMIN_PASSWORD</code>)
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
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

      {/* Resumen rápido por línea de negocio */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setActiveTab('orders_productos')}
          className="rounded-2xl border border-[#efe2e6] bg-white p-4 text-left transition hover:border-[#8B263E]/50"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8c2f4d]">
            <span>Productos</span>
            <ShoppingCart className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#241b1e]">
            {productOrdersAll.length} pedidos
          </p>
          <p className="mt-0.5 text-xs text-[#6d5960]">
            {formatUsd(
              productOrdersAll
                .filter((o) => o.order_status !== 'cancelled')
                .reduce((acc, o) => acc + o.total_usd, 0)
            )}{' '}
            · {productLeadsAll.length} quiz/consultas
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders_cursos')}
          className="rounded-2xl border border-[#efe2e6] bg-white p-4 text-left transition hover:border-[#8B263E]/50"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8c2f4d]">
            <span>Cursos / Academia</span>
            <GraduationCap className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#241b1e]">
            {courseOrdersAll.length + courseLeadsAll.length} registros
          </p>
          <p className="mt-0.5 text-xs text-[#6d5960]">
            {courseOrdersAll.length} inscripciones · {courseLeadsAll.length}{' '}
            lista de espera
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('leads_b2b')}
          className="rounded-2xl border border-[#efe2e6] bg-white p-4 text-left transition hover:border-[#8B263E]/50"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8c2f4d]">
            <span>Alianzas B2B</span>
            <Briefcase className="h-4 w-4" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-[#241b1e]">
            {b2bLeadsAll.length} solicitudes
          </p>
          <p className="mt-0.5 text-xs text-[#6d5960]">
            Marcas patrocinadoras y Media Kit
          </p>
        </button>
      </div>

      {/* Filtro compartido por fecha, estado y exportación global */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#efe2e6] bg-white px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1 font-bold text-[#433338]">
            <Filter className="h-3.5 w-3.5 text-[#8c2f4d]" /> Filtros:
          </span>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as DateRangeFilter)}
            aria-label="Filtrar por fecha"
            className="min-h-[36px] rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-3 font-medium text-[#241b1e]"
          >
            <option value="all">Todas las fechas</option>
            <option value="today">Hoy</option>
            <option value="7d">Últimos 7 días</option>
            <option value="30d">Últimos 30 días</option>
            <option value="custom">Fecha específica</option>
          </select>

          {dateFilter === 'custom' && (
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="min-h-[36px] rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-2.5"
            />
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar por estado"
            className="min-h-[36px] rounded-xl border border-[#e3cfd5] bg-[#fdfaf8] px-3 font-medium text-[#241b1e]"
          >
            <option value="all">Todos los estados</option>
            <option value="pending_verification">Pago por verificar</option>
            <option value="verified">Pago verificado</option>
            <option value="new">Nuevo</option>
            <option value="preparing">Preparando</option>
            <option value="shipped_or_ready">Enviado / Listo</option>
            <option value="completed">Completado</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleExportAllSeparated}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#8B263E] bg-[#F3E2E4]/70 px-4 font-semibold text-[#631c31] hover:bg-[#F3E2E4]"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar todo separado por tipo (.csv)
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {[
          {
            key: 'orders_productos',
            label: `Productos (${productOrdersFiltered.length})`,
            icon: ShoppingCart,
          },
          {
            key: 'orders_cursos',
            label: `Cursos / Academia (${courseOrdersFiltered.length + courseLeadsFiltered.length})`,
            icon: GraduationCap,
          },
          {
            key: 'leads_b2b',
            label: `Alianzas B2B (${b2bLeadsFiltered.length})`,
            icon: Briefcase,
          },
          {
            key: 'catalog',
            label: `Catálogo (${products.length})`,
            icon: Package,
          },
          { key: 'settings', label: 'Tasa BCV & Pagos', icon: Settings },
          {
            key: 'inbound',
            label: `Atribución (${inboundSources.length})`,
            icon: BarChart3,
          },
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

      {/* TAB: Productos (Pedidos físicos + Quiz Skincare) */}
      {activeTab === 'orders_productos' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
                Pedidos de Productos Físicos ({productOrdersFiltered.length})
              </h2>
              <p className="text-xs text-[#6d5960]">
                Línea Productos · Incluye dirección MRW/Zoom o retiro y método de pago.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportProducts}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#631c31] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7d2440]"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar a Excel (.csv)
            </button>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#efe2e6] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fdf5f7] uppercase text-[#6d5960]">
                <tr>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Cliente / WhatsApp</th>
                  <th className="px-4 py-3">Dirección / Entrega</th>
                  <th className="px-4 py-3">Detalle</th>
                  <th className="px-4 py-3">Total USD / Bs</th>
                  <th className="px-4 py-3">Método de Pago</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3e6ea]">
                {productOrdersFiltered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-[#6d5960]"
                    >
                      No hay pedidos de productos para los filtros seleccionados.
                    </td>
                  </tr>
                ) : (
                  productOrdersFiltered.map((order) => {
                    const itemsForOrder = orderItemsByOrderId.get(order.id) || [];
                    return (
                      <tr key={order.id} className="align-top">
                        <td className="px-4 py-3 font-bold text-[#241b1e]">
                          <span>{order.order_code}</span>
                          <Link
                            to={`/orden/${order.order_code}`}
                            className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#631c31] hover:underline"
                          >
                            Comprobante <ExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#6d5960]">
                          {new Date(order.created_at).toLocaleDateString('es-VE')}
                        </td>
                        <td className="px-4 py-3">
                          <strong className="block text-[#241b1e]">
                            {order.customer_name}
                          </strong>
                          <span>{order.customer_whatsapp}</span>
                          <span className="block text-[11px] text-[#6d5960]">
                            {order.customer_id_doc}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-[220px]">
                          <strong className="block text-[#241b1e]">
                            {order.delivery_method === 'pickup'
                              ? 'Retiro Barcelona'
                              : 'MRW / Zoom'}{' '}
                            ({order.shipping_city})
                          </strong>
                          <span className="text-[11px] text-[#6d5960]">
                            {order.shipping_agency_or_address}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-[240px]">
                          {itemsForOrder
                            .map((i) => `${i.quantity}x ${i.product_name_snapshot}`)
                            .join(' · ')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <strong className="block text-[#241b1e]">
                            {formatUsd(order.total_usd)}
                          </strong>
                          <span className="text-[11px] font-semibold text-[#8c2f4d]">
                            {formatBs(order.total_bs)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <strong className="block text-[#241b1e]">
                            {PAYMENT_METHOD_LABELS[order.payment_method]}
                          </strong>
                          <span className="text-[11px] text-[#6d5960]">
                            Ref: {order.payment_reference}
                          </span>
                        </td>
                        <td className="px-4 py-3 space-y-1.5 min-w-[155px]">
                          <select
                            aria-label={`Estado de pago ${order.order_code}`}
                            value={order.payment_status}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                payment_status: e.target.value as PaymentStatus,
                              })
                            }
                            className="w-full rounded-lg border border-[#e3cfd5] bg-[#fdfaf8] px-2 py-1 text-[11px] font-semibold"
                          >
                            <option value="pending_verification">
                              Pendiente verificar
                            </option>
                            <option value="verified">Pago verificado</option>
                            <option value="cash_on_pickup">
                              Efectivo al retirar
                            </option>
                            <option value="cancelled">Anulado</option>
                          </select>
                          <select
                            aria-label={`Estado del pedido ${order.order_code}`}
                            value={order.order_status}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                order_status: e.target.value as OrderStatus,
                              })
                            }
                            className="w-full rounded-lg border border-[#e3cfd5] bg-[#fdfaf8] px-2 py-1 text-[11px] font-semibold"
                          >
                            <option value="new">Nuevo</option>
                            <option value="preparing">Preparando</option>
                            <option value="shipped_or_ready">
                              Enviado / Listo
                            </option>
                            <option value="completed">Completado</option>
                            <option value="cancelled">Cancelado</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {productLeadsFiltered.length > 0 && (
            <div className="rounded-3xl border border-[#efe2e6] bg-white p-5">
              <h3 className="font-serif text-lg font-bold text-[#241b1e]">
                Consultas / Quiz Skincare ({productLeadsFiltered.length})
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {productLeadsFiltered.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-2xl border border-[#f2e6ea] bg-[#fdfaf8] p-3 text-xs"
                  >
                    <strong className="text-[#241b1e]">{lead.name}</strong> ·{' '}
                    <span className="text-[#8c2f4d] font-semibold">
                      {lead.skin_interest}
                    </span>
                    <p className="mt-0.5 text-[#5e4a50]">
                      {lead.email} · {lead.whatsapp}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: Cursos / Academia */}
      {activeTab === 'orders_cursos' && (
        <div className="mt-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
                Cursos / Academia ({courseOrdersFiltered.length} inscripciones ·{' '}
                {courseLeadsFiltered.length} lista de espera)
              </h2>
              <p className="text-xs text-[#6d5960]">
                Línea Cursos · Modalidad, cupos reservados, correo de alumna y estado de pago.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCourses}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#631c31] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7d2440]"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar a Excel (.csv)
            </button>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#efe2e6] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fdf5f7] uppercase text-[#6d5960]">
                <tr>
                  <th className="px-4 py-3">Inscripción</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Alumna</th>
                  <th className="px-4 py-3">Correo / WhatsApp</th>
                  <th className="px-4 py-3">Curso / Modalidad / Cupos</th>
                  <th className="px-4 py-3">Total USD / Bs</th>
                  <th className="px-4 py-3">Método de Pago</th>
                  <th className="px-4 py-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3e6ea]">
                {courseOrdersFiltered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-8 text-center text-[#6d5960]"
                    >
                      No hay inscripciones pagadas en Cursos / Academia para este filtro.
                    </td>
                  </tr>
                ) : (
                  courseOrdersFiltered.map((order) => {
                    const itemsForOrder = orderItemsByOrderId.get(order.id) || [];
                    return (
                      <tr key={order.id} className="align-top">
                        <td className="px-4 py-3 font-bold text-[#241b1e]">
                          <span>{order.order_code}</span>
                          <Link
                            to={`/orden/${order.order_code}`}
                            className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#631c31] hover:underline"
                          >
                            Ver reserva <ExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-[#6d5960]">
                          {new Date(order.created_at).toLocaleDateString('es-VE')}
                        </td>
                        <td className="px-4 py-3 font-semibold text-[#241b1e]">
                          {order.customer_name}
                        </td>
                        <td className="px-4 py-3">
                          <span className="block text-[#241b1e]">
                            {order.customer_email}
                          </span>
                          <span className="text-[11px] text-[#6d5960]">
                            {order.customer_whatsapp}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-[260px]">
                          {itemsForOrder.map((i) => {
                            const isPres = /presencial|vip/i.test(
                              i.product_name_snapshot
                            );
                            return (
                              <div key={i.id} className="mb-1">
                                <span className="font-semibold text-[#241b1e]">
                                  {i.product_name_snapshot}
                                </span>
                                <span className="block text-[11px] text-[#8c2f4d]">
                                  {isPres
                                    ? 'Presencial Barcelona'
                                    : 'Modalidad Online'}{' '}
                                  · {i.quantity} cupo(s)
                                </span>
                              </div>
                            );
                          })}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <strong className="block text-[#241b1e]">
                            {formatUsd(order.total_usd)}
                          </strong>
                          <span className="text-[11px] font-semibold text-[#8c2f4d]">
                            {formatBs(order.total_bs)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <strong className="block text-[#241b1e]">
                            {PAYMENT_METHOD_LABELS[order.payment_method]}
                          </strong>
                          <span className="text-[11px] text-[#6d5960]">
                            Ref: {order.payment_reference}
                          </span>
                        </td>
                        <td className="px-4 py-3 space-y-1.5 min-w-[155px]">
                          <select
                            aria-label={`Estado pago curso ${order.order_code}`}
                            value={order.payment_status}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                payment_status: e.target.value as PaymentStatus,
                              })
                            }
                            className="w-full rounded-lg border border-[#e3cfd5] bg-[#fdfaf8] px-2 py-1 text-[11px] font-semibold"
                          >
                            <option value="pending_verification">
                              Pendiente verificar
                            </option>
                            <option value="verified">Cupo confirmado</option>
                            <option value="cash_on_pickup">
                              Pago en sede
                            </option>
                            <option value="cancelled">Anulado</option>
                          </select>
                          <select
                            aria-label={`Estado curso ${order.order_code}`}
                            value={order.order_status}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                order_status: e.target.value as OrderStatus,
                              })
                            }
                            className="w-full rounded-lg border border-[#e3cfd5] bg-[#fdfaf8] px-2 py-1 text-[11px] font-semibold"
                          >
                            <option value="new">Inscrita</option>
                            <option value="preparing">Material enviado</option>
                            <option value="shipped_or_ready">Lista para clase</option>
                            <option value="completed">Completado</option>
                            <option value="cancelled">Cancelado</option>
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="rounded-3xl border border-[#efe2e6] bg-white p-6">
            <h3 className="font-serif text-xl font-bold text-[#241b1e]">
              Lista de Espera &amp; Registros Academia ({courseLeadsFiltered.length})
            </h3>
            {courseLeadsFiltered.length === 0 ? (
              <p className="mt-2 text-xs text-[#6d5960]">
                Sin registros en lista de espera para este filtro.
              </p>
            ) : (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#fdf5f7] uppercase text-[#6d5960]">
                    <tr>
                      <th className="px-3 py-2">ID</th>
                      <th className="px-3 py-2">Fecha</th>
                      <th className="px-3 py-2">Alumna / Interesada</th>
                      <th className="px-3 py-2">Correo</th>
                      <th className="px-3 py-2">WhatsApp</th>
                      <th className="px-3 py-2">Curso / Interés</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f3e6ea]">
                    {courseLeadsFiltered.map((lead) => (
                      <tr key={lead.id}>
                        <td className="px-3 py-2 font-mono text-[11px]">
                          {lead.id}
                        </td>
                        <td className="px-3 py-2 text-[#6d5960]">
                          {new Date(lead.created_at).toLocaleDateString('es-VE')}
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#241b1e]">
                          {lead.name}
                        </td>
                        <td className="px-3 py-2">{lead.email}</td>
                        <td className="px-3 py-2">{lead.whatsapp}</td>
                        <td className="px-3 py-2 text-[#8c2f4d] font-medium">
                          {lead.skin_interest}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: Alianzas B2B */}
      {activeTab === 'leads_b2b' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#241b1e]">
                Alianzas B2B &amp; Marcas ({b2bLeadsFiltered.length})
              </h2>
              <p className="text-xs text-[#6d5960]">
                Línea B2B · Marcas patrocinadoras, solicitudes de Media Kit y propuestas comerciales.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportB2b}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#631c31] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#7d2440]"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar a Excel (.csv)
            </button>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#efe2e6] bg-white shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fdf5f7] uppercase text-[#6d5960]">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Marca / Empresa</th>
                  <th className="px-4 py-3">Correo corporativo</th>
                  <th className="px-4 py-3">WhatsApp</th>
                  <th className="px-4 py-3">Propuesta / Campaña</th>
                  <th className="px-4 py-3">Origen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3e6ea]">
                {b2bLeadsFiltered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-8 text-center text-[#6d5960]"
                    >
                      No hay solicitudes B2B registradas para este filtro.
                    </td>
                  </tr>
                ) : (
                  b2bLeadsFiltered.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3 font-mono text-[11px]">
                        {lead.id}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-[#6d5960]">
                        {new Date(lead.created_at).toLocaleDateString('es-VE')}
                      </td>
                      <td className="px-4 py-3 font-bold text-[#241b1e]">
                        {lead.name}
                      </td>
                      <td className="px-4 py-3">{lead.email}</td>
                      <td className="px-4 py-3">{lead.whatsapp}</td>
                      <td className="px-4 py-3 text-[#433338]">
                        {lead.skin_interest}
                      </td>
                      <td className="px-4 py-3">
                        <code className="rounded bg-[#fdf5f7] px-2 py-0.5 text-[11px] text-[#631c31]">
                          {lead.source_page}
                        </code>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: Catálogo */}
      {activeTab === 'catalog' && (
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
