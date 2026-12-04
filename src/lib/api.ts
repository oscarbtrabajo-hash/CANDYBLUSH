import type {
  CartQuote,
  DeliveryMethod,
  InboundLead,
  LineType,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  StoreSettings,
} from '../types';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Error HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  getStorefront() {
    return requestJson<{
      store_settings: StoreSettings;
      featured_products: Product[];
      total_products: number;
    }>('/api/storefront');
  },

  getProducts(params?: {
    category?: string;
    skin_type?: string;
    q?: string;
    sort?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all')
      query.set('category', params.category);
    if (params?.skin_type && params.skin_type !== 'all')
      query.set('skin_type', params.skin_type);
    if (params?.q) query.set('q', params.q);
    if (params?.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return requestJson<{ products: Product[]; bcv_rate: number }>(
      `/api/products${qs ? `?${qs}` : ''}`
    );
  },

  getProductBySlug(slug: string) {
    return requestJson<{
      product: Product;
      related: Product[];
      store_settings: StoreSettings;
    }>(`/api/products/${encodeURIComponent(slug)}`);
  },

  quoteCart(payload: {
    items: Array<{ product_id: string; quantity: number }>;
    delivery_method: DeliveryMethod;
    promo_code?: string;
  }) {
    return requestJson<CartQuote>('/api/cart/quote', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  submitLead(payload: {
    name: string;
    email: string;
    whatsapp: string;
    skin_interest: string;
    source_page: string;
    lineType?: LineType;
  }) {
    return requestJson<{
      message: string;
      lead_id: string;
      lineType: LineType;
    }>('/api/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  createOrder(payload: {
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
    source_page: string;
  }) {
    return requestJson<{
      order: Order;
      items: OrderItem[];
      receipt_token: string;
      split_orders?: Array<{
        order: Order;
        items: OrderItem[];
        receipt_token: string;
      }>;
    }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getOrderByCode(orderCode: string, receiptToken?: string | null) {
    return requestJson<{
      order: Order;
      items: OrderItem[];
      store_settings: StoreSettings;
    }>(`/api/orders/${encodeURIComponent(orderCode)}`, {
      headers: receiptToken ? { 'X-Order-Token': receiptToken } : {},
    });
  },

  adminMe() {
    return requestJson<{
      authenticated: boolean;
      configured?: boolean;
      admin_email?: string;
    }>('/api/admin/me');
  },

  adminLogin(email: string, password: string) {
    return requestJson<{ authenticated: boolean; email: string }>(
      '/api/admin/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }
    );
  },

  adminLogout() {
    return requestJson<{ authenticated: boolean }>('/api/admin/logout', {
      method: 'POST',
    });
  },

  adminDashboard() {
    return requestJson<{
      store_settings: StoreSettings;
      products: Product[];
      orders: Order[];
      order_items: OrderItem[];
      leads: InboundLead[];
      inbound_sources: Array<{
        source_page: string;
        orders: number;
        revenue_usd: number;
      }>;
    }>('/api/admin/dashboard');
  },

  adminUpdateSettings(settings: Partial<StoreSettings>) {
    return requestJson<{ store_settings: StoreSettings }>(
      '/api/admin/settings',
      {
        method: 'PUT',
        body: JSON.stringify(settings),
      }
    );
  },

  adminSyncBcv() {
    return requestJson<{
      synced: boolean;
      source?: string;
      message: string;
      store_settings: StoreSettings;
    }>('/api/admin/bcv-sync', {
      method: 'POST',
    });
  },

  adminCreateProduct(product: Partial<Product>) {
    return requestJson<{ product: Product }>('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
  },

  adminUpdateProduct(id: string, product: Partial<Product>) {
    return requestJson<{ product: Product }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(product),
      }
    );
  },

  adminUpdateOrderStatus(
    id: string,
    payload: { payment_status?: PaymentStatus; order_status?: OrderStatus }
  ) {
    return requestJson<{ order: Order }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
  },
};
