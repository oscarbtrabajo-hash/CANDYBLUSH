import {
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  formatBs,
  formatUsd,
} from './currency';
import type { Order, OrderItem } from '../types';

export const INSTAGRAM_URL = 'https://www.instagram.com/candyblushlife/';
export const TIKTOK_URL = 'https://www.tiktok.com/@candyblushlife';
export const WHATSAPP_CONTACT_URL = 'https://w.app/17rbo3';

export function buildOrderWhatsAppUrl(
  whatsappNumber: string,
  order: Order,
  items: OrderItem[]
): string {
  const cleanPhone = whatsappNumber.replace(/\D/g, '') || '584147892345';
  const itemsText = items
    .map(
      (i) =>
        `• ${i.quantity}x ${i.product_name_snapshot} (${formatUsd(i.line_total_usd)})`
    )
    .join('\n');

  const lines = [
    `Hola *CandyBlush / Romas Beauty*! ✨`,
    `Acabo de realizar mi pedido *${order.order_code}* [SQL · Origen: ${order.source_page}]:`,
    ``,
    itemsText,
    ``,
    `*Entrega:* ${DELIVERY_METHOD_LABELS[order.delivery_method] || order.delivery_method}`,
    `*Destino/Agencia:* ${order.shipping_city} - ${order.shipping_agency_or_address}`,
    `*Método de pago:* ${PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}`,
    `*Referencia / Titular:* ${order.payment_reference}`,
    `*Total USD:* ${formatUsd(order.total_usd)}`,
    `*Total Bs. (Tasa BCV ${order.bcv_rate_applied.toFixed(2)}):* ${formatBs(order.total_bs)}`,
    ``,
    `Adjunto comprobante para validación. ¡Gracias!`,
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
