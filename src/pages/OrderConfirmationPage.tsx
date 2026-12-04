import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Lock,
  MessageCircle,
  PackageCheck,
  ShieldAlert,
} from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { api } from '../lib/api';
import {
  DELIVERY_METHOD_LABELS,
  PAYMENT_METHOD_LABELS,
  formatBs,
  formatUsd,
} from '../lib/currency';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';
import type { Order, OrderItem, StoreSettings } from '../types';

export function OrderConfirmationPage() {
  const { orderCode } = useParams<{ orderCode: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderCode) return;
    let mounted = true;
    setLoading(true);
    setError(null);

    let receiptToken: string | null = null;
    try {
      receiptToken = sessionStorage.getItem(
        `cb_receipt_${orderCode.toUpperCase()}`
      );
    } catch {
      receiptToken = null;
    }

    api
      .getOrderByCode(orderCode, receiptToken)
      .then((res) => {
        if (!mounted) return;
        setOrder(res.order);
        setItems(res.items);
        setStoreSettings(res.store_settings);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'No fue posible consultar esta orden.'
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [orderCode]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="h-72 animate-pulse rounded-3xl bg-[#F3E2E4]/60" />
      </div>
    );
  }

  if (error || !order || !storeSettings) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <SeoHead
          title="Comprobante Protegido | CandyBlush"
          description="Acceso protegido a comprobante de pedido."
          noIndex
        />
        <div className="rounded-3xl border border-[#eadcdf] bg-white p-10 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F3E2E4] text-[#8B263E]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#1F1A1C]">
            Comprobante protegido ({orderCode})
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#6B5E62]">{error}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8B263E] px-5 py-2.5 text-xs font-semibold text-[#8B263E] hover:bg-[#F3E2E4]"
            >
              <Lock className="h-3.5 w-3.5" /> Iniciar sesión Admin
            </Link>
            <Link
              to="/tienda"
              className="rounded-full bg-[#8B263E] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#721d32]"
            >
              Volver a Tienda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const whatsappUrl = buildOrderWhatsAppUrl(
    storeSettings.whatsapp_number,
    order,
    items
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <SeoHead
        title={`Pedido ${order.order_code} Confirmado | CandyBlush`}
        description="Resumen de tu orden en CandyBlush / Romas Beauty."
        noIndex
      />

      <div className="rounded-3xl border border-[#eadcdf] bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f3eaec] pb-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1E7E56]/15 text-[#1E7E56]">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#1E7E56]">
                Pedido confirmado con éxito
              </span>
              <h1 className="mt-1 font-serif text-3xl font-bold text-[#1F1A1C] sm:text-4xl">
                Orden {order.order_code}
              </h1>
              <p className="mt-1 text-xs text-[#6B5E62]">
                Fecha: {new Date(order.created_at).toLocaleString('es-VE')} ·
                Tasa BCV congelada:{' '}
                <strong>{formatBs(order.bcv_rate_applied)}</strong>
              </p>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E7E56] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#176544]"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar comprobante por WhatsApp
          </a>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#eadcdf] bg-[#FAF7F5] p-4 text-xs space-y-1.5">
            <h2 className="font-bold uppercase tracking-wider text-[#8B263E]">
              Clienta & Entrega
            </h2>
            <p>
              <strong>Nombre:</strong> {order.customer_name}
            </p>
            <p>
              <strong>C.I. / RIF:</strong> {order.customer_id_doc}
            </p>
            <p>
              <strong>WhatsApp:</strong> {order.customer_whatsapp}
            </p>
            <p>
              <strong>Modalidad:</strong>{' '}
              {DELIVERY_METHOD_LABELS[order.delivery_method]}
            </p>
            <p>
              <strong>Destino:</strong> {order.shipping_city} ·{' '}
              {order.shipping_agency_or_address}
            </p>
          </div>

          <div className="rounded-2xl border border-[#eadcdf] bg-[#FAF7F5] p-4 text-xs space-y-1.5">
            <h2 className="font-bold uppercase tracking-wider text-[#8B263E]">
              Pago & Tasa Congelada
            </h2>
            <p>
              <strong>Método:</strong>{' '}
              {PAYMENT_METHOD_LABELS[order.payment_method]}
            </p>
            <p>
              <strong>Referencia / Titular:</strong> {order.payment_reference}
            </p>
            <p>
              <strong>Estado de pago:</strong> {order.payment_status}
            </p>
            <p>
              <strong>Total USD:</strong> {formatUsd(order.total_usd)}
            </p>
            <p className="text-sm font-bold text-[#8B263E]">
              Total Bs.: {formatBs(order.total_bs)}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#1F1A1C]">
            <PackageCheck className="h-5 w-5 text-[#8B263E]" /> Productos del pedido
          </h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-[#eadcdf]">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F3E2E4]/65 text-xs uppercase text-[#1F1A1C]">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3 text-center">Cant.</th>
                  <th className="px-4 py-3 text-right">Precio Unit.</th>
                  <th className="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3eaec]">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium text-[#1F1A1C]">
                      {item.product_name_snapshot}
                    </td>
                    <td className="px-4 py-3 text-center">{item.quantity}</td>
                    <td className="px-4 py-3 text-right">
                      {formatUsd(item.unit_price_usd_snapshot)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatUsd(item.line_total_usd)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col items-end space-y-1 text-sm">
            <p className="text-[#6B5E62]">
              Subtotal: <strong>{formatUsd(order.subtotal_usd)}</strong>
            </p>
            {order.discount_usd > 0 && (
              <p className="text-[#1E7E56]">
                Descuento ({order.promo_code}):{' '}
                <strong>-{formatUsd(order.discount_usd)}</strong>
              </p>
            )}
            <p className="text-[#6B5E62]">
              Envío: <strong>{formatUsd(order.shipping_cost_usd)}</strong>
            </p>
            <p className="text-lg font-bold text-[#1F1A1C]">
              Total: {formatUsd(order.total_usd)} ·{' '}
              <span className="text-[#8B263E]">{formatBs(order.total_bs)}</span>
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#f3eaec] pt-6">
          <Link
            to="/tienda"
            className="text-sm font-semibold text-[#8B263E] hover:underline"
          >
            ← Seguir comprando en la tienda
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#1E7E56] px-6 py-3 text-sm font-semibold text-white hover:bg-[#176544]"
          >
            <MessageCircle className="h-4 w-4" />
            Abrir WhatsApp con mi orden {order.order_code}
          </a>
        </div>
      </div>
    </div>
  );
}
