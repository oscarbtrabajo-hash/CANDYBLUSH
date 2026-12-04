import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CalendarCheck2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../data/assets';
import { api } from '../lib/api';
import {
  CATEGORY_LABELS,
  formatBs,
  formatUsd,
  usdToBs,
} from '../lib/currency';
import { WHATSAPP_CONTACT_URL } from '../lib/whatsapp';
import type { Product } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { settings, addToCart } = useStore();
  const navigate = useNavigate();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [previewDelivery, setPreviewDelivery] = useState<'pickup' | 'national_shipping'>('pickup');

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    setQuantity(1);

    api
      .getProductBySlug(slug)
      .then((res) => {
        if (!mounted) return;
        setProduct(res.product);
        setRelated(res.related);
        setActiveImage(res.product.image_url);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Producto no encontrado.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-[#fbe2f5]/50" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SeoHead
          title="Producto no encontrado | Candy Blush"
          description="El producto solicitado no se encuentra disponible."
          noIndex
        />
        <h1 className="font-serif text-2xl font-bold text-[#4e092e] sm:text-3xl">
          Producto no encontrado
        </h1>
        <p className="mt-2 text-sm text-[#6c4056]">
          {error || 'Es posible que este producto haya sido desactivado.'}
        </p>
        <Link
          to="/tienda"
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#210713] px-6 text-sm font-semibold text-white"
        >
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const bsPrice = usdToBs(product.price_usd, settings.bcv_rate);
  const ingredients = product.active_ingredients
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const gallery =
    product.gallery_urls.length > 0 ? product.gallery_urls : [product.image_url];
  const outOfStock = product.stock <= 0;
  const isService =
    product.item_type === 'course' || product.category === 'cursos';
  const isPresencial = /presencial|vip/i.test(
    `${product.name} ${product.active_ingredients}`
  );
  const modalityLabel = isPresencial
    ? 'Presencial en Barcelona, Venezuela'
    : 'Online · Clases y guía digital';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead
        title={product.seo_title || `${product.name} | Candy Blush`}
        description={product.meta_description || product.short_description}
        canonicalPath={`/producto/${product.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          sku: product.sku,
          description: product.description,
          category: product.category,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: product.price_usd,
            availability:
              product.stock > 0
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
          },
        }}
      />

      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Tienda Romas Beauty', to: '/tienda' },
          {
            label: CATEGORY_LABELS[product.category] || product.category,
            to: `/tienda?categoria=${product.category}`,
          },
          { label: product.name },
        ]}
      />

      <div className="grid gap-8 rounded-2xl border border-[#d6c2cb] bg-white p-5 sm:p-8 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-[#decdd4] bg-white p-4">
            <SafeImage
              src={activeImage || product.image_url}
              alt={product.name}
              className="aspect-square max-h-[380px] w-full object-contain"
            />
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {gallery.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(url)}
                  className={`h-16 w-16 overflow-hidden rounded-xl border-2 bg-white p-1 transition-all duration-300 ease-out ${
                    activeImage === url
                      ? 'border-[#940451]'
                      : 'border-[#decdd4] opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={url}
                    alt={`${product.name} vista ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product / Service Info */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-[#fbe2f5] px-3 py-1 font-semibold text-[#940451]">
              {isService ? 'Servicio / Formación' : CATEGORY_LABELS[product.category]}
            </span>

            {isService ? (
              <>
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1E7E56] px-3 py-1 font-semibold text-white">
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    Cupos disponibles ({product.stock})
                  </span>
                ) : (
                  <span className="rounded-full bg-rose-100 px-3 py-1 font-semibold text-[#940451]">
                    Cupos agotados
                  </span>
                )}
                <span className="rounded-full bg-[#f5e0ec] px-3 py-1 font-semibold text-[#9d125f]">
                  {isPresencial ? 'Presencial Barcelona' : 'Modalidad Online'}
                </span>
              </>
            ) : (
              <>
                {product.stock > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1E7E56] px-3 py-1 font-semibold text-white">
                    <SafeImage
                      src={ASSETS.inStockIcon}
                      alt=""
                      className="h-3.5 w-3.5 brightness-0 invert"
                    />
                    En stock ({product.stock} uds)
                  </span>
                ) : (
                  <span className="rounded-full bg-rose-100 px-3 py-1 font-semibold text-[#940451]">
                    Agotado
                  </span>
                )}
                <span className="font-medium text-[#9d125f]">
                  4.7 <span aria-hidden="true">★★★★★</span>
                </span>
                <span className="rounded bg-[#f5e0ec] px-2 py-0.5 font-semibold text-[#9d125f]">
                  ● ÚLTIMAS UNIDADES
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif not-italic text-2xl leading-snug text-[#210917] sm:text-3xl">
            {product.name}
          </h1>

          <p className="text-sm leading-relaxed text-[#4f3341]">
            {product.description}
          </p>

          <div className="rounded-2xl border border-[#e3cdd7] bg-[#fff4fa] p-4">
            <strong className="block text-3xl font-bold text-[#210917]">
              {formatUsd(product.price_usd)}
            </strong>
            <p className="mt-0.5 text-xs font-medium text-[#6c4056]">
              {isService
                ? 'Pago Móvil • Zelle • Reserva de cupo'
                : 'Pago Móvil • Zelle • Retiro en Barcelona o envío nacional'}
            </p>
            <p className="mt-1 text-sm font-semibold text-[#940451]">
              {formatBs(bsPrice)} ref. (Tasa BCV: {formatBs(settings.bcv_rate)})
            </p>
          </div>

          {/* Skin & Active Ingredients OR Service Benefits */}
          <div className="space-y-2">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-[#581a3d]">
              {isService
                ? 'Beneficios y contenido incluido:'
                : `Tipo de piel: ${product.skin_type}`}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {ingredients.map((ing) => (
                <span
                  key={ing}
                  className="rounded-full border border-[#d6c2cb] bg-[#FAF7F5] px-3 py-1 text-xs text-[#210917]"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>

          {/* Service Modality OR Physical Delivery Selector */}
          {isService ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="flex min-h-[56px] items-start gap-2.5 rounded-xl border border-[#940451]/50 bg-[#fcedef] p-3 text-xs">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#940451]" />
                <div>
                  <strong className="block text-[#210917]">Modalidad</strong>
                  <span className="text-[#6c4056]">{modalityLabel}</span>
                </div>
              </div>

              <div className="flex min-h-[56px] items-start gap-2.5 rounded-xl border border-[#d6c2cb] bg-white p-3 text-xs">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#940451]" />
                <div>
                  <strong className="block text-[#210917]">
                    Inscripción y Certificado
                  </strong>
                  <span className="text-[#6c4056]">
                    Servicio sin envío físico. Reserva tu cupo y recibe asesoría directa.
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPreviewDelivery('pickup')}
                className={`flex min-h-[56px] items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition ${
                  previewDelivery === 'pickup'
                    ? 'border-[#940451] bg-[#fcedef]'
                    : 'border-[#d6c2cb] bg-white'
                }`}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#940451]" />
                <div>
                  <strong className="block text-[#210917]">
                    Retiro en Romas Beauty Barcelona (Gratis)
                  </strong>
                  <span className="text-[#6c4056]">
                    Pago Móvil, Zelle y efectivo en tienda.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPreviewDelivery('national_shipping')}
                className={`flex min-h-[56px] items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition ${
                  previewDelivery === 'national_shipping'
                    ? 'border-[#940451] bg-[#fcedef]'
                    : 'border-[#d6c2cb] bg-white'
                }`}
              >
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#940451]" />
                <div>
                  <strong className="block text-[#210917]">
                    Envío Nacional MRW / Zoom
                  </strong>
                  <span className="text-[#6c4056]">
                    $5.00 USD (Gratis desde $80 USD).
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* Quantity & Actions (min-h-[44px]) */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex min-h-[44px] items-center rounded-full border border-[#a9959d] bg-white px-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center text-[#210917]"
                aria-label="Restar cantidad"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
                }
                disabled={quantity >= product.stock}
                className="inline-flex min-h-[44px] min-w-[40px] items-center justify-center text-[#210917] disabled:opacity-40"
                aria-label="Sumar cantidad"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addToCart(product, quantity, false);
                navigate('/checkout');
              }}
              className="flex-1 min-h-[44px] rounded-full bg-[#210713] px-6 text-sm font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a] disabled:cursor-not-allowed disabled:bg-[#cbbdc0]"
            >
              {outOfStock
                ? isService
                  ? 'Cupos agotados'
                  : 'Agotado'
                : isService
                  ? 'Inscribirme / Reservar cupo'
                  : 'Comprar ahora'}
            </button>

            {!isService && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity, true)}
                className="min-h-[44px] rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-sm font-semibold text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5] disabled:opacity-50"
              >
                + Carrito
              </button>
            )}

            <a
              href={WHATSAPP_CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#1E7E56] bg-white px-4 text-xs font-semibold text-[#1E7E56] transition hover:bg-[#1E7E56] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              {isService ? 'Consultar por WhatsApp' : 'Pedir por WhatsApp'}
            </a>
          </div>

          <div className="flex items-center gap-2 pt-2 text-xs text-[#6c4056]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E7E56]" />
            <span>
              {isService
                ? 'Inscripción y reserva directa con Academia CandyBlush / Dalinda Guzmán en Barcelona, Venezuela.'
                : settings.shipping_notes}
            </span>
          </div>
        </div>
      </div>

      {/* Completa tu rutina (Cross-selling) */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-serif text-2xl font-bold text-[#581a3d] sm:text-3xl">
            Completa tu rutina (Recomendación complementaria)
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
