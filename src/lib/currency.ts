export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatBs(amount: number): string {
  return `Bs. ${new Intl.NumberFormat('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function usdToBs(usd: number, bcvRate: number): number {
  return round2(usd * bcvRate);
}

export const CATEGORY_LABELS: Record<string, string> = {
  skincare: 'Skincare Coreano',
  maquillaje: 'Maquillaje',
  perfumes: 'Perfumes',
  kits: 'Kits de Rutina',
  cursos: 'Cursos & Talleres',
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pago_movil: 'Pago Móvil',
  zelle: 'Zelle',
  transferencia: 'Transferencia Bancaria',
  efectivo_tienda: 'Efectivo en Tienda (Barcelona, Venezuela)',
};

export const DELIVERY_METHOD_LABELS: Record<string, string> = {
  pickup: 'Retiro en Tienda (Barcelona, Venezuela)',
  national_shipping: 'Envío Nacional (MRW / Zoom)',
};
