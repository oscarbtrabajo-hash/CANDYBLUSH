export type ProductCategory =
  | 'skincare'
  | 'maquillaje'
  | 'perfumes'
  | 'kits'
  | 'cursos';

export type ItemType = 'physical' | 'course' | 'kit';

export type LineType = 'producto' | 'curso' | 'b2b';

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: ProductCategory;
  item_type: ItemType;
  skin_type: string;
  active_ingredients: string;
  short_description: string;
  description: string;
  price_usd: number;
  stock: number;
  is_featured: boolean;
  is_active: boolean;
  image_url: string;
  gallery_urls: string[];
  seo_title: string;
  meta_description: string;
  created_at: string;
  updated_at: string;
}

export interface StoreSettings {
  id: string;
  bcv_rate: number;
  updated_at: string;
  pago_movil_bank: string;
  pago_movil_phone: string;
  pago_movil_id: string;
  zelle_email: string;
  zelle_holder: string;
  pickup_location: string;
  shipping_notes: string;
  whatsapp_number: string;
}

export type DeliveryMethod = 'pickup' | 'national_shipping';

export type PaymentMethod =
  | 'pago_movil'
  | 'zelle'
  | 'transferencia'
  | 'efectivo_tienda';

export type PaymentStatus =
  | 'pending_verification'
  | 'verified'
  | 'cash_on_pickup'
  | 'cancelled';

export type OrderStatus =
  | 'new'
  | 'preparing'
  | 'shipped_or_ready'
  | 'completed'
  | 'cancelled';

export interface Order {
  id: string;
  order_code: string;
  lineType: LineType;
  created_at: string;
  customer_name: string;
  customer_id_doc: string;
  customer_email: string;
  customer_whatsapp: string;
  delivery_method: DeliveryMethod;
  shipping_city: string;
  shipping_agency_or_address: string;
  payment_method: PaymentMethod;
  payment_reference: string;
  subtotal_usd: number;
  discount_usd: number;
  promo_code: string | null;
  shipping_cost_usd: number;
  total_usd: number;
  bcv_rate_applied: number;
  total_bs: number;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  accepted_terms: boolean;
  source_page: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name_snapshot: string;
  unit_price_usd_snapshot: number;
  quantity: number;
  line_total_usd: number;
  lineType?: LineType;
}

export interface InboundLead {
  id: string;
  lineType: LineType;
  name: string;
  email: string;
  whatsapp: string;
  skin_interest: string;
  source_page: string;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartQuote {
  subtotal_usd: number;
  promo_code: string | null;
  promo_valid: boolean;
  discount_usd: number;
  shipping_cost_usd: number;
  total_usd: number;
  bcv_rate: number;
  total_bs: number;
  has_physical_items: boolean;
  has_course_items?: boolean;
}
