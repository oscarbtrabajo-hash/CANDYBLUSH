import { PAYMENT_METHOD_LABELS } from './currency';
import type { InboundLead, LineType, Order, OrderItem } from '../types';

export const CSV_HEADERS = [
  'ID',
  'Fecha',
  'Línea de Negocio',
  'Cliente',
  'Teléfono/WhatsApp',
  'Correo',
  'Detalle',
  'Total USD',
  'Total Bs (Ref BCV)',
  'Método de Pago',
  'Estado',
] as const;

export interface ExportCsvRow {
  id: string;
  fecha: string;
  lineaNegocio: string;
  cliente: string;
  telefono: string;
  correo: string;
  detalle: string;
  totalUsd: string;
  totalBs: string;
  metodoPago: string;
  estado: string;
}

const LINE_LABELS: Record<LineType, string> = {
  producto: 'Productos',
  curso: 'Cursos / Academia',
  b2b: 'Alianzas B2B',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  new: 'Nuevo',
  preparing: 'Preparando',
  shipped_or_ready: 'Enviado / Listo',
  completed: 'Completado',
  cancelled: 'Cancelado',
};

function sanitizeFormulaRisk(text: string): string {
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

function escapeCsvCell(value: unknown, guardFormula = true): string {
  const str = String(value ?? '');
  const safe = guardFormula ? sanitizeFormulaRisk(str) : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function formatDateIsoVE(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-VE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildOrderCsvRows(
  orders: Order[],
  orderItems: OrderItem[]
): ExportCsvRow[] {
  return orders.map((order) => {
    const items = orderItems.filter((i) => i.order_id === order.id);
    const itemsText = items
      .map((i) => `${i.quantity}x ${i.product_name_snapshot}`)
      .join(' | ');
    const detailPrefix =
      order.lineType === 'curso'
        ? 'Academia CandyBlush'
        : `${order.delivery_method === 'pickup' ? 'Retiro' : 'Envío'}: ${order.shipping_city} - ${order.shipping_agency_or_address}`;

    return {
      id: order.order_code,
      fecha: formatDateIsoVE(order.created_at),
      lineaNegocio: LINE_LABELS[order.lineType] || 'Productos',
      cliente: order.customer_name,
      telefono: order.customer_whatsapp,
      correo: order.customer_email,
      detalle: `${itemsText} (${detailPrefix})`,
      totalUsd: order.total_usd.toFixed(2),
      totalBs: order.total_bs.toFixed(2),
      metodoPago:
        PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method,
      estado: ORDER_STATUS_LABELS[order.order_status] || order.order_status,
    };
  });
}

export function buildLeadCsvRows(leads: InboundLead[]): ExportCsvRow[] {
  return leads.map((lead) => ({
    id: lead.id,
    fecha: formatDateIsoVE(lead.created_at),
    lineaNegocio: LINE_LABELS[lead.lineType] || 'Productos',
    cliente: lead.name,
    telefono: lead.whatsapp,
    correo: lead.email,
    detalle: `${lead.skin_interest} (Origen: ${lead.source_page})`,
    totalUsd: '0.00',
    totalBs: '0.00',
    metodoPago: 'Solicitud / Registro',
    estado: 'Recibido',
  }));
}

export function rowsToCsvString(rows: ExportCsvRow[]): string {
  const headerLine = CSV_HEADERS.map((h) => escapeCsvCell(h, false)).join(',');
  const dataLines = rows.map((row) =>
    [
      escapeCsvCell(row.id),
      escapeCsvCell(row.fecha),
      escapeCsvCell(row.lineaNegocio),
      escapeCsvCell(row.cliente),
      escapeCsvCell(row.telefono),
      escapeCsvCell(row.correo),
      escapeCsvCell(row.detalle),
      escapeCsvCell(row.totalUsd, false),
      escapeCsvCell(row.totalBs, false),
      escapeCsvCell(row.metodoPago),
      escapeCsvCell(row.estado),
    ].join(',')
  );
  return [headerLine, ...dataLines].join('\r\n');
}

export function downloadCsvFile(filename: string, rows: ExportCsvRow[]): void {
  const csv = rowsToCsvString(rows);
  // Prepend UTF-8 BOM (\uFEFF) so Microsoft Excel opens Spanish tildes & ñ cleanly
  const blob = new Blob([`\uFEFF${csv}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
