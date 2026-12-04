import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { ASSET_MAP } from '../data/publicAssets';
import { api } from '../lib/api';
import { formatBs, formatUsd, usdToBs } from '../lib/currency';
import type { CartQuote } from '../types';

export function CartPage() {
  const {
    cart,
    cartCount,
    cartSubtotalUsd,
    promoCode,
    setPromoCode,
    settings,
    featuredProducts,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  const [quote, setQuote] = useState<CartQuote | null>(null);

  useEffect(() => {
    if (cart.length === 0) {
      setQuote(null);
      return;
    }
    api
      .quoteCart({
        items: cart.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
        delivery_method: 'pickup',
        promo_code: promoCode,
      })
      .then(setQuote)
      .catch(() => setQuote(null));
  }, [cart, promoCode]);

  const handlePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode('');
      setPromoMsg(null);
      return;
    }
    if (cleaned === 'GLOW10') {
      setPromoCode('GLOW10');
      setPromoMsg('Cupón GLOW10 aplicado (10% de descuento).');
    } else if (cleaned === 'ROMAS5') {
      if (cartSubtotalUsd >= 40) {
        setPromoCode('ROMAS5');
        setPromoMsg('Cupón ROMAS5 aplicado (-$5.00 USD).');
      } else {
        setPromoMsg('El cupón ROMAS5 requiere mínimo $40.00 USD.');
      }
    } else {
      setPromoCode('');
      setPromoMsg('Cupón inválido. Prueba GLOW10.');
    }
  };

  const displaySubtotal = quote?.subtotal_usd ?? cartSubtotalUsd;
  const displayDiscount = quote?.discount_usd ?? 0;
  const displayTotal = quote?.total_usd ?? cartSubtotalUsd;
  const displayBs = quote?.total_bs ?? usdToBs(displayTotal, settings.bcv_rate);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Mi Carrito | CandyBlush"
        description="Revisa los productos en tu carrito, aplica descuentos y calcula el total en USD y Bs. a tasa oficial BCV."
        canonicalPath="/carrito"
        noIndex
      />

      <Breadcrumbs
        items={[
          { label: 'Inicio', to: '/' },
          { label: 'Tienda Romas Beauty', to: '/tienda' },
          { label: 'Carrito' },
        ]}
      />

      <h1 className="font-serif text-4xl font-bold text-[#1F1A1C]">
        Tu Carrito ({cartCount})
      </h1>

      {cart.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-[#eadcdf] bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#8B263E]" />
          <h2 className="mt-4 font-serif text-2xl font-bold text-[#1F1A1C]">
            Aún no has agregado productos
          </h2>
          <p className="mt-2 text-sm text-[#6B5E62]">
            Explora nuestras fórmulas coreanas para piel latina, kits de rutina
            y cursos certificados.
          </p>
          <Link
            to="/tienda"
            className="mt-6 inline-block rounded-full bg-[#8B263E] px-7 py-3 text-sm font-semibold text-white hover:bg-[#721d32]"
          >
            Ir a Tienda
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.map(({ product, quantity }) => (
              <article
                key={product.id}
                className="flex flex-col gap-4 rounded-3xl border border-[#eadcdf] bg-white p-5 sm:flex-row sm:items-center"
              >
                <SafeImage
                  src={product.image_url}
                  alt={product.name}
                  className="h-24 w-24 shrink-0 rounded-2xl object-cover bg-[#FAF7F5]"
                />
                <div className="flex-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B263E]">
                    {product.sku} ·{' '}
                    {product.item_type === 'course' || product.category === 'cursos'
                      ? 'Servicio / Formación'
                      : product.skin_type}
                  </span>
                  <Link
                    to={`/producto/${product.slug}`}
                    className="mt-0.5 block font-serif text-xl font-bold text-[#1F1A1C] hover:text-[#8B263E]"
                  >
                    {product.name}
                  </Link>
                  <p className="mt-1 text-xs text-[#6B5E62]">
                    Precio unitario: {formatUsd(product.price_usd)} (
                    {formatBs(usdToBs(product.price_usd, settings.bcv_rate))})
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-full border border-[#dfd0d3] bg-[#FAF7F5]">
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="p-2 text-[#6B5E62] hover:text-[#8B263E]"
                      aria-label="Disminuir"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      className="p-2 text-[#6B5E62] hover:text-[#8B263E] disabled:opacity-40"
                      aria-label="Aumentar"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="min-w-[100px] text-right">
                    <p className="font-bold text-[#1F1A1C]">
                      {formatUsd(product.price_usd * quantity)}
                    </p>
                    <p className="text-xs text-[#6B5E62]">
                      {formatBs(
                        usdToBs(product.price_usd * quantity, settings.bcv_rate)
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full hover:bg-[#fcedef]"
                    aria-label="Eliminar producto"
                  >
                    <SafeImage
                      src={ASSET_MAP.trashIcon}
                      alt="Eliminar"
                      className="h-5 w-5 object-contain"
                    />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-[#eadcdf] bg-white p-6 shadow-2xs space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
                Resumen del pedido
              </h2>

              <form onSubmit={handlePromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6B5E62]" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Cupón (ej. GLOW10)"
                    className="w-full rounded-full border border-[#dfd0d3] bg-[#FAF7F5] py-2 pl-9 pr-3 text-xs uppercase outline-none focus:border-[#8B263E]"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full border border-[#8B263E] px-4 py-2 text-xs font-semibold text-[#8B263E] hover:bg-[#F3E2E4]"
                >
                  Aplicar
                </button>
              </form>
              {promoMsg && (
                <p className="text-xs font-medium text-[#8B263E]">{promoMsg}</p>
              )}

              <div className="space-y-2 border-t border-[#f3eaec] pt-4 text-sm">
                <div className="flex justify-between text-[#6B5E62]">
                  <span>Subtotal</span>
                  <span>{formatUsd(displaySubtotal)}</span>
                </div>
                {displayDiscount > 0 && (
                  <div className="flex justify-between font-medium text-[#1E7E56]">
                    <span>Descuento ({promoCode})</span>
                    <span>-{formatUsd(displayDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-[#6B5E62]">
                  <span>
                    {cart.some(
                      (i) => i.product.item_type !== 'course' && i.product.category !== 'cursos'
                    )
                      ? 'Envío'
                      : 'Modalidad'}
                  </span>
                  <span>
                    {cart.some(
                      (i) => i.product.item_type !== 'course' && i.product.category !== 'cursos'
                    )
                      ? 'Se calcula en el checkout ($0 Barcelona / $5 MRW-Zoom)'
                      : 'Inscripción / Reserva sin envío físico ($0.00)'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#f3eaec] pt-3 text-lg font-bold text-[#1F1A1C]">
                  <span>Total estimado</span>
                  <div className="text-right">
                    <span>{formatUsd(displayTotal)}</span>
                    <span className="block text-xs font-semibold text-[#6B5E62]">
                      {formatBs(displayBs)}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                to="/checkout"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#210713] text-sm font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a]"
              >
                Proceder al pago
              </Link>
              <Link
                to="/tienda"
                className="block text-center text-xs font-semibold text-[#8B263E] hover:underline"
              >
                Seguir explorando productos
              </Link>

              {featuredProducts.filter((p) => p.stock > 0 && !cart.some((c) => c.product.id === p.id)).slice(0, 2).length > 0 && (
                <div className="border-t border-[#f3eaec] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#940451]">
                    Completa tu rutina (Cross-selling)
                  </p>
                  <div className="mt-2.5 space-y-2.5">
                    {featuredProducts
                      .filter((p) => p.stock > 0 && !cart.some((c) => c.product.id === p.id))
                      .slice(0, 2)
                      .map((sug) => (
                        <div
                          key={sug.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#e3cdd7] bg-[#FAF7F5] p-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#210917]">{sug.name}</p>
                            <span className="text-[#592940]">{formatUsd(sug.price_usd)}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(sug, 1, false)}
                            className="min-h-[36px] shrink-0 rounded-full bg-[#210713] px-3 text-[11px] font-semibold text-white hover:bg-[#55213a]"
                          >
                            + Añadir
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
