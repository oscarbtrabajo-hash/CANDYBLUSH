import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Tag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSET_MAP } from '../data/publicAssets';
import { formatBs, formatUsd, round2, usdToBs } from '../lib/currency';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotalUsd,
    promoCode,
    setPromoCode,
    settings,
    featuredProducts,
    isCartDrawerOpen,
    closeCartDrawer,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  if (!isCartDrawerOpen) return null;

  const discountUsd =
    promoCode === 'GLOW10'
      ? round2(cartSubtotalUsd * 0.1)
      : promoCode === 'ROMAS5' && cartSubtotalUsd >= 40
        ? 5.0
        : 0;
  const netSubtotalUsd = Math.max(0, round2(cartSubtotalUsd - discountUsd));

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setPromoCode('');
      setPromoFeedback(null);
      return;
    }
    if (cleaned === 'GLOW10') {
      setPromoCode('GLOW10');
      setPromoFeedback('Código GLOW10 aplicado: 10% de descuento.');
    } else if (cleaned === 'ROMAS5') {
      if (cartSubtotalUsd >= 40) {
        setPromoCode('ROMAS5');
        setPromoFeedback('Código ROMAS5 aplicado: -$5.00 USD.');
      } else {
        setPromoFeedback('ROMAS5 aplica en compras desde $40.00 USD.');
      }
    } else {
      setPromoCode('');
      setPromoFeedback('Código no válido. Prueba GLOW10.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#1F1A1C]/45 backdrop-blur-xs"
        onClick={closeCartDrawer}
        aria-hidden="true"
      />
      <aside
        aria-label="Carrito lateral"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF7F5] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#eadcdf] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#8B263E]" />
            <h2 className="font-serif text-2xl font-bold text-[#1F1A1C]">
              Tu Carrito ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCartDrawer}
            className="rounded-full p-1.5 text-[#6B5E62] hover:bg-[#F3E2E4]"
            aria-label="Cerrar carrito"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="rounded-full bg-[#F3E2E4] p-4 text-[#8B263E]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="mt-4 font-serif text-2xl font-semibold text-[#1F1A1C]">
                Tu carrito está vacío
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#6B5E62]">
                Explora la tienda Romas Beauty y los cursos de Academia
                CandyBlush.
              </p>
              <Link
                to="/tienda"
                onClick={closeCartDrawer}
                className="mt-5 rounded-full bg-[#8B263E] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#721d32]"
              >
                Ir a Tienda
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-3.5 rounded-2xl border border-[#eadcdf] bg-white p-3"
                >
                  <SafeImage
                    src={product.image_url}
                    alt={product.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover bg-[#FAF7F5]"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/producto/${product.slug}`}
                        onClick={closeCartDrawer}
                        className="text-sm font-semibold text-[#1F1A1C] hover:text-[#8B263E] line-clamp-2"
                      >
                        {product.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-full hover:bg-[#fcedef]"
                        aria-label={`Eliminar ${product.name}`}
                      >
                        <SafeImage
                          src={ASSET_MAP.trashIcon}
                          alt="Eliminar"
                          className="h-4 w-4 object-contain"
                        />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#dfd0d3] bg-[#FAF7F5]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity - 1)
                          }
                          className="p-1.5 text-[#6B5E62] hover:text-[#8B263E]"
                          aria-label="Disminuir cantidad"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(product.id, quantity + 1)
                          }
                          disabled={quantity >= product.stock}
                          className="p-1.5 text-[#6B5E62] hover:text-[#8B263E] disabled:opacity-40"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-bold text-[#1F1A1C]">
                          {formatUsd(product.price_usd * quantity)}
                        </p>
                        <p className="text-[11px] text-[#6B5E62]">
                          {formatBs(
                            usdToBs(
                              product.price_usd * quantity,
                              settings.bcv_rate
                            )
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-[#eadcdf] bg-white px-5 py-4 space-y-3">
            {/* Cross-selling complementario */}
            {featuredProducts.filter((p) => p.stock > 0 && !cart.some((c) => c.product.id === p.id)).slice(0, 2).length > 0 && (
              <div className="rounded-xl border border-[#e3cdd7] bg-[#fff4fa] p-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#940451]">
                  Completa tu rutina
                </p>
                <div className="mt-2 space-y-2">
                  {featuredProducts
                    .filter((p) => p.stock > 0 && !cart.some((c) => c.product.id === p.id))
                    .slice(0, 2)
                    .map((sug) => (
                      <div key={sug.id} className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[#210917]">{sug.name}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(sug, 1, false)}
                          className="shrink-0 rounded-full border border-[#86576d] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#210917] hover:bg-[#f3dce5]"
                        >
                          + {formatUsd(sug.price_usd)}
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}

            <form onSubmit={handleApplyPromo} className="flex gap-2">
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
            {promoFeedback && (
              <p className="text-xs font-medium text-[#8B263E]">{promoFeedback}</p>
            )}

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#6B5E62]">
                <span>Subtotal</span>
                <span>{formatUsd(cartSubtotalUsd)}</span>
              </div>
              {discountUsd > 0 && (
                <div className="flex justify-between text-[#1E7E56] font-medium">
                  <span>Descuento ({promoCode})</span>
                  <span>-{formatUsd(discountUsd)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#f3eaec] pt-2 text-base font-bold text-[#1F1A1C]">
                <span>Total estimado</span>
                <div className="text-right">
                  <span>{formatUsd(netSubtotalUsd)}</span>
                  <span className="block text-xs font-medium text-[#6B5E62]">
                    {formatBs(usdToBs(netSubtotalUsd, settings.bcv_rate))} (Tasa BCV)
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/carrito"
                onClick={closeCartDrawer}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#86576d] bg-[#fcedef] text-xs font-semibold text-[#210917] hover:bg-[#f3dce5]"
              >
                Ver carrito
              </Link>
              <Link
                to="/checkout"
                onClick={closeCartDrawer}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#210713] text-xs font-semibold text-white hover:bg-[#55213a]"
              >
                Proceder al pago
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
