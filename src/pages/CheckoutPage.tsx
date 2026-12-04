import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Copy,
  Lock,
  MapPin,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { formatBs, formatUsd, usdToBs } from '../lib/currency';
import { getInboundSource } from '../lib/tracking';
import type { CartQuote, DeliveryMethod, PaymentMethod } from '../types';

const VENEZUELAN_CITIES = [
  'Caracas, Distrito Capital',
  'Valencia, Carabobo',
  'Maracaibo, Zulia',
  'Lechería / Barcelona, Anzoátegui',
  'Barquisimeto, Lara',
  'Maracay, Aragua',
  'Maturín, Monagas',
  'Puerto Ordaz, Bolívar',
  'Porlamar, Nueva Esparta',
  'Mérida, Mérida',
  'San Cristóbal, Táchira',
  'Otra ciudad en Venezuela',
];

export function CheckoutPage() {
  const { cart, promoCode, settings, clearCart } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [customerIdDoc, setCustomerIdDoc] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup');
  const [shippingCity, setShippingCity] = useState('Caracas, Distrito Capital');
  const [customCity, setCustomCity] = useState('');
  const [shippingAgencyOrAddress, setShippingAgencyOrAddress] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pago_movil');
  const [paymentReference, setPaymentReference] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const hasPhysicalItems = cart.some(
    (i) => i.product.item_type !== 'course' && i.product.category !== 'cursos'
  );
  const hasCourseItems = cart.some(
    (i) => i.product.item_type === 'course' || i.product.category === 'cursos'
  );
  const hasMixedLineTypes = hasPhysicalItems && hasCourseItems;

  // Courses/workshops never use national_shipping
  useEffect(() => {
    if (!hasPhysicalItems && deliveryMethod !== 'pickup') {
      setDeliveryMethod('pickup');
    }
  }, [hasPhysicalItems, deliveryMethod]);

  // Business Rule: disable efectivo_tienda if national_shipping is selected
  useEffect(() => {
    if (deliveryMethod === 'national_shipping' && paymentMethod === 'efectivo_tienda') {
      setPaymentMethod('pago_movil');
    }
  }, [deliveryMethod, paymentMethod]);

  useEffect(() => {
    if (cart.length === 0) return;
    api
      .quoteCart({
        items: cart.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        delivery_method: deliveryMethod,
        promo_code: promoCode,
      })
      .then(setQuote)
      .catch(() => setQuote(null));
  }, [cart, deliveryMethod, promoCode]);

  const copyText = (label: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1800);
    });
  };

  const resolvedCity =
    deliveryMethod === 'pickup'
      ? 'Barcelona, Anzoátegui'
      : shippingCity === 'Otra ciudad en Venezuela'
        ? customCity.trim()
        : shippingCity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!acceptedTerms) {
      setError(
        'Debes marcar la casilla de aceptación de términos y condiciones para confirmar tu pedido.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createOrder({
        items: cart.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        customer_name: customerName,
        customer_id_doc: customerIdDoc,
        customer_email: customerEmail,
        customer_whatsapp: customerWhatsapp,
        delivery_method: deliveryMethod,
        shipping_city: resolvedCity,
        shipping_agency_or_address:
          deliveryMethod === 'pickup'
            ? settings.pickup_location
            : shippingAgencyOrAddress,
        payment_method: paymentMethod,
        payment_reference:
          paymentMethod === 'efectivo_tienda'
            ? 'Pago en tienda al retirar'
            : paymentReference,
        promo_code: promoCode || null,
        accepted_terms: acceptedTerms,
        source_page: getInboundSource(),
      });

      try {
        sessionStorage.setItem(
          `cb_receipt_${res.order.order_code}`,
          res.receipt_token
        );
        if (Array.isArray(res.split_orders)) {
          for (const bundle of res.split_orders) {
            sessionStorage.setItem(
              `cb_receipt_${bundle.order.order_code}`,
              bundle.receipt_token
            );
          }
        }
      } catch {
        // cookie fallback also set by server
      }

      const relatedCodes =
        res.split_orders && res.split_orders.length > 1
          ? res.split_orders.slice(1).map((b) => b.order.order_code)
          : [];
      const relatedQuery =
        relatedCodes.length > 0
          ? `?related=${encodeURIComponent(relatedCodes.join(','))}`
          : '';

      clearCart();
      navigate(`/orden/${res.order.order_code}${relatedQuery}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No pudimos procesar tu pedido.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SeoHead
          title="Checkout | CandyBlush"
          description="Finaliza tu compra nacional en Venezuela."
          noIndex
        />
        <h1 className="font-serif text-3xl font-bold text-[#1F1A1C]">
          Tu carrito está vacío
        </h1>
        <p className="mt-2 text-sm text-[#6B5E62]">
          Agrega productos antes de continuar al flujo de compra nacional.
        </p>
        <Link
          to="/tienda"
          className="mt-6 inline-block rounded-full bg-[#8B263E] px-7 py-3 text-sm font-semibold text-white"
        >
          Ir a Tienda Romas Beauty
        </Link>
      </div>
    );
  }

  const paymentTabs: Array<{
    value: PaymentMethod;
    label: string;
    disabled?: boolean;
  }> = [
    { value: 'pago_movil', label: 'Pago Móvil' },
    { value: 'transferencia', label: 'Transferencia' },
    { value: 'zelle', label: 'Zelle' },
    {
      value: 'efectivo_tienda',
      label: 'Efectivo en Tienda',
      disabled: deliveryMethod === 'national_shipping',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Checkout Nacional Venezuela | CandyBlush"
        description="Completa tus datos, elige retiro en Romas Beauty Barcelona, Venezuela o envío MRW/Zoom y paga a tasa oficial BCV."
        canonicalPath="/checkout"
        noIndex
      />

      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Carrito', to: '/carrito' },
          { label: 'Checkout Nacional' },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eadcdf] pb-5">
        <div>
          <h1 className="font-serif text-4xl font-bold text-[#1F1A1C]">
            Checkout Nacional
          </h1>
          <p className="mt-1 text-sm text-[#6B5E62]">
            Al confirmar, congelamos la tasa BCV del día ({formatBs(settings.bcv_rate)}) en tu orden.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1E7E56]/10 px-3.5 py-1.5 text-xs font-semibold text-[#1E7E56]">
          <Lock className="h-3.5 w-3.5" /> Sin almacenamiento de tarjetas ni claves
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {hasMixedLineTypes && (
            <div className="rounded-2xl border border-[#940451]/30 bg-[#fff4fa] p-4 text-xs text-[#4e092e]">
              <strong className="block text-[#940451]">
                Separación automática por línea de negocio
              </strong>
              <span className="mt-1 block leading-relaxed">
                Tu carrito combina productos físicos de Romas Beauty y formación de Academia CandyBlush. Al confirmar, crearemos automáticamente dos órdenes independientes (<strong>Producto</strong> y <strong>Curso</strong>) para gestionar envíos y cupos por separado sin cargos extras de envío en tus cursos.
              </span>
            </div>
          )}

          {/* Paso 1: Datos de la clienta */}
          <section className="rounded-3xl border border-[#eadcdf] bg-white p-6">
            <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
              1. Datos de la clienta
            </h2>
            <p className="mt-1 text-xs text-[#6B5E62]">
              Necesarios para emitir tu orden, guía MRW/Zoom o validar retiro en Barcelona, Venezuela.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1F1A1C]">
                  Nombre y Apellido *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ej. María Fernanda López"
                  className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1A1C]">
                  Cédula o RIF *
                </label>
                <input
                  type="text"
                  required
                  value={customerIdDoc}
                  onChange={(e) => setCustomerIdDoc(e.target.value)}
                  placeholder="V-26450120"
                  className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm uppercase outline-none focus:border-[#8B263E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F1A1C]">
                  WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value)}
                  placeholder="0414-7892345"
                  className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#1F1A1C]">
                  Correo electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="clienta@correo.com"
                  className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                />
              </div>
            </div>
          </section>

          {/* Paso 2: Entrega / Modalidad */}
          <section className="rounded-3xl border border-[#eadcdf] bg-white p-6">
            <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
              {hasPhysicalItems ? '2. Entrega' : '2. Modalidad de servicio / inscripción'}
            </h2>

            {!hasPhysicalItems ? (
              <div className="mt-4 rounded-2xl border border-[#8B263E]/40 bg-[#F3E2E4]/55 p-4 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#1F1A1C]">
                  <MapPin className="h-4 w-4 text-[#8B263E]" /> Reserva de Taller / Curso Academia CandyBlush
                </span>
                <span className="mt-1 block text-[#6B5E62]">
                  Sin envío físico por MRW/Zoom. Confirmaremos tu cupo y detalles de asistencia (Presencial en Barcelona o Modalidad Online) tras validar el pago.
                </span>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#8B263E] bg-[#F3E2E4]/55'
                      : 'border-[#dfd0d3] bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery_method"
                    value="pickup"
                    checked={deliveryMethod === 'pickup'}
                    onChange={() => setDeliveryMethod('pickup')}
                    className="mt-1 accent-[#8B263E]"
                  />
                  <div className="text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-[#1F1A1C]">
                      <MapPin className="h-4 w-4 text-[#8B263E]" /> Retiro en Romas Beauty Barcelona
                    </span>
                    <span className="mt-1 block text-[#6B5E62]">
                      {settings.pickup_location} · <strong>Gratis ($0.00)</strong>
                    </span>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    deliveryMethod === 'national_shipping'
                      ? 'border-[#8B263E] bg-[#F3E2E4]/55'
                      : 'border-[#dfd0d3] bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery_method"
                    value="national_shipping"
                    checked={deliveryMethod === 'national_shipping'}
                    onChange={() => setDeliveryMethod('national_shipping')}
                    className="mt-1 accent-[#8B263E]"
                  />
                  <div className="text-xs">
                    <span className="flex items-center gap-1.5 font-bold text-[#1F1A1C]">
                      <Truck className="h-4 w-4 text-[#8B263E]" /> Envío Nacional MRW / Zoom
                    </span>
                    <span className="mt-1 block text-[#6B5E62]">
                      Tarifa asegurada $5.00 (Gratis desde $80 USD).
                    </span>
                  </div>
                </label>
              </div>
            )}

            {deliveryMethod === 'national_shipping' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1C]">
                    Estado / Ciudad de destino *
                  </label>
                  <select
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                  >
                    {VENEZUELAN_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {shippingCity === 'Otra ciudad en Venezuela' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1A1C]">
                      Especifica ciudad y estado *
                    </label>
                    <input
                      type="text"
                      required
                      value={customCity}
                      onChange={(e) => setCustomCity(e.target.value)}
                      placeholder="Ej. Cumaná, Sucre"
                      className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                    />
                  </div>
                )}

                <div
                  className={
                    shippingCity === 'Otra ciudad en Venezuela'
                      ? 'sm:col-span-2'
                      : ''
                  }
                >
                  <label className="block text-xs font-semibold text-[#1F1A1C]">
                    Agencia MRW / Zoom o Dirección exacta *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAgencyOrAddress}
                    onChange={(e) => setShippingAgencyOrAddress(e.target.value)}
                    placeholder="Ej. MRW Agencia Chacao / Zoom Av. Bolívar"
                    className="mt-1 w-full rounded-xl border border-[#dfd0d3] bg-[#FAF7F5] px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Paso 3: Método de pago con pestañas */}
          <section className="rounded-3xl border border-[#eadcdf] bg-white p-6">
            <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
              3. Método de pago
            </h2>
            <p className="mt-1 text-xs text-[#6B5E62]">
              El pago en efectivo se deshabilita automáticamente para envíos
              nacionales por MRW / Zoom.
            </p>

            {/* Payment Tabs */}
            <div
              role="tablist"
              aria-label="Métodos de pago"
              className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4"
            >
              {paymentTabs.map((tab) => {
                const isSelected = paymentMethod === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    disabled={tab.disabled}
                    onClick={() => {
                      setPaymentMethod(tab.value);
                      setPaymentReference('');
                    }}
                    className={`rounded-full px-3.5 py-2.5 text-xs font-semibold transition ${
                      tab.disabled
                        ? 'cursor-not-allowed border border-[#eadcdf] bg-[#FAF7F5] text-[#b5a7ab]'
                        : isSelected
                          ? 'bg-[#8B263E] text-white shadow-xs'
                          : 'border border-[#dfd0d3] bg-white text-[#1F1A1C] hover:bg-[#F3E2E4]/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Panel: Pago Móvil / Transferencia */}
            {(paymentMethod === 'pago_movil' ||
              paymentMethod === 'transferencia') && (
              <div className="mt-4 rounded-2xl border border-[#e3cbd0] bg-[#F3E2E4]/55 p-4 text-xs space-y-3">
                <p className="font-bold text-[#8B263E]">
                  Datos copiables para{' '}
                  {paymentMethod === 'pago_movil'
                    ? 'Pago Móvil (Bs. BCV)'
                    : 'Transferencia Bancaria (Bs. BCV)'}
                  :
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-white p-2.5">
                    <span className="text-[#6B5E62] block">Banco</span>
                    <strong className="text-[#1F1A1C]">
                      {settings.pago_movil_bank}
                    </strong>
                  </div>
                  <div className="flex items-center justify-between gap-1 rounded-xl bg-white p-2.5">
                    <div>
                      <span className="text-[#6B5E62] block">Teléfono</span>
                      <strong className="text-[#1F1A1C]">
                        {settings.pago_movil_phone}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('phone', settings.pago_movil_phone)}
                      className="rounded-lg p-1.5 hover:bg-[#F3E2E4]"
                      title="Copiar teléfono"
                    >
                      {copiedField === 'phone' ? (
                        <Check className="h-3.5 w-3.5 text-[#1E7E56]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#8B263E]" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-1 rounded-xl bg-white p-2.5">
                    <div>
                      <span className="text-[#6B5E62] block">C.I. / RIF</span>
                      <strong className="text-[#1F1A1C]">
                        {settings.pago_movil_id}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('id', settings.pago_movil_id)}
                      className="rounded-lg p-1.5 hover:bg-[#F3E2E4]"
                      title="Copiar cédula/RIF"
                    >
                      {copiedField === 'id' ? (
                        <Check className="h-3.5 w-3.5 text-[#1E7E56]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#8B263E]" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1C]">
                    Referencia bancaria (mínimo 6 dígitos) *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Ej. 004819"
                    className="mt-1 w-full rounded-xl border border-[#d6bcc1] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                  />
                </div>
              </div>
            )}

            {/* Tab Panel: Zelle */}
            {paymentMethod === 'zelle' && (
              <div className="mt-4 rounded-2xl border border-[#e3cbd0] bg-[#F3E2E4]/55 p-4 text-xs space-y-3">
                <p className="font-bold text-[#8B263E]">
                  Datos copiables para pago vía Zelle (USD):
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl bg-white p-2.5">
                    <div>
                      <span className="text-[#6B5E62] block">Correo Zelle</span>
                      <strong className="text-[#1F1A1C]">
                        {settings.zelle_email}
                      </strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText('zelle', settings.zelle_email)}
                      className="rounded-lg p-1.5 hover:bg-[#F3E2E4]"
                      title="Copiar correo Zelle"
                    >
                      {copiedField === 'zelle' ? (
                        <Check className="h-3.5 w-3.5 text-[#1E7E56]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-[#8B263E]" />
                      )}
                    </button>
                  </div>
                  <div className="rounded-xl bg-white p-2.5">
                    <span className="text-[#6B5E62] block">Titular</span>
                    <strong className="text-[#1F1A1C]">
                      {settings.zelle_holder}
                    </strong>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1F1A1C]">
                    Nombre del titular de la cuenta Zelle que envía *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="mt-1 w-full rounded-xl border border-[#d6bcc1] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#8B263E]"
                  />
                </div>
              </div>
            )}

            {/* Tab Panel: Efectivo en Barcelona */}
            {paymentMethod === 'efectivo_tienda' && (
              <div className="mt-4 rounded-2xl border border-[#1E7E56]/30 bg-[#1E7E56]/10 p-4 text-xs text-[#1F1A1C]">
                Pagarás en efectivo al retirar tu pedido en{' '}
                <strong>{settings.pickup_location}</strong>. Reservamos tu
                inventario durante 24 horas hábiles.
              </div>
            )}

            <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs text-[#6B5E62]">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#8B263E]"
              />
              <span>
                Acepto los términos y condiciones de compra de CandyBlush /
                Romas Beauty, confirmando que la tasa BCV vigente queda
                congelada en mi orden y que los envíos nacionales salen vía MRW o
                Zoom.
              </span>
            </label>
          </section>
        </div>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[#eadcdf] bg-white p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
              Resumen de tu orden
            </h2>

            <ul className="divide-y divide-[#f3eaec] text-sm">
              {cart.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <SafeImage
                      src={product.image_url}
                      alt={product.name}
                      className="h-12 w-12 rounded-2xl object-cover bg-[#FAF7F5]"
                    />
                    <div>
                      <p className="font-semibold text-[#1F1A1C] line-clamp-1">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#6B5E62]">
                        {quantity} x {formatUsd(product.price_usd)}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#1F1A1C]">
                    {formatUsd(product.price_usd * quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-[#eadcdf] pt-4 text-sm">
              <div className="flex justify-between text-[#6B5E62]">
                <span>Subtotal</span>
                <span>{formatUsd(quote?.subtotal_usd ?? 0)}</span>
              </div>
              {quote && quote.discount_usd > 0 && (
                <div className="flex justify-between font-medium text-[#1E7E56]">
                  <span>Descuento ({quote.promo_code})</span>
                  <span>-{formatUsd(quote.discount_usd)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6B5E62]">
                <span>
                  {!hasPhysicalItems
                    ? 'Reserva Academia CandyBlush (Sin envío físico)'
                    : deliveryMethod === 'pickup'
                      ? 'Retiro en Romas Beauty Barcelona'
                      : 'Envío Nacional MRW / Zoom'}
                </span>
                <span>
                  {quote?.shipping_cost_usd === 0
                    ? 'Gratis ($0.00)'
                    : formatUsd(quote?.shipping_cost_usd ?? 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#f3eaec] pt-3 text-lg font-bold text-[#1F1A1C]">
                <span>Total a pagar</span>
                <div className="text-right">
                  <span>{formatUsd(quote?.total_usd ?? 0)}</span>
                  <span className="block text-sm font-bold text-[#8B263E]">
                    {formatBs(
                      quote?.total_bs ??
                        usdToBs(quote?.total_usd ?? 0, settings.bcv_rate)
                    )}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-[#6B5E62]">
                Tasa BCV aplicada al confirmar:{' '}
                <strong>{formatBs(quote?.bcv_rate ?? settings.bcv_rate)}</strong>
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-2xl border border-[#8B263E]/30 bg-[#F3E2E4] p-3.5 text-xs text-[#8B263E]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#8B263E] py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#721d32] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Confirmando pedido...' : 'Confirmar Pedido'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
