import { PAYMENT_METHOD_LABELS, formatBs, formatUsd } from './currency';
import type { Order, OrderItem } from '../types';

export const INSTAGRAM_URL = 'https://www.instagram.com/candyblushlife/';
export const TIKTOK_URL = 'https://www.tiktok.com/@candyblushlife';
export const WHATSAPP_CONTACT_URL = 'https://w.app/17rbo3';

const LINE_TYPE_LABELS: Record<string, string> = {
  producto: 'Producto',
  curso: 'Curso / Academia',
  b2b: 'Alianza B2B',
};

export function buildOrderWhatsAppUrl(
  whatsappNumber: string,
  order: Order,
  items: OrderItem[]
): string {
  const cleanPhone = whatsappNumber.replace(/\D/g, '') || '584147892345';
  const itemsText = items
    .map((i) => `• ${i.quantity}x ${i.product_name_snapshot} (${formatUsd(i.line_total_usd)})`)
    .join('\n');

  const lineLabel = LINE_TYPE_LABELS[order.lineType] || 'Producto';
  const payLabel = PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method;
  const refSuffix = order.payment_reference ? ` · Ref: ${order.payment_reference}` : '';

  const lines = [
    `Hola CandyBlush / Romas Beauty`,
    `Orden: *${order.order_code}* | Línea: *${lineLabel}*`,
    itemsText,
    `Total: *${formatUsd(order.total_usd)}* (${formatBs(order.total_bs)})`,
    `Pago: *${payLabel}*${refSuffix}`,
  ];

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildInboundWhatsAppUrl(
  _whatsappNumber: string,
  _options: {
    stage: 'MQL' | 'SQL';
    sourcePage: string;
    topic: string;
    productName?: string;
    priceUsd?: number;
  }
): string {
  return WHATSAPP_CONTACT_URL;
}
