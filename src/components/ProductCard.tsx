import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ASSETS } from '../data/assets';
import {
  CATEGORY_LABELS,
  formatBs,
  formatUsd,
  usdToBs,
} from '../lib/currency';
import { WHATSAPP_CONTACT_URL } from '../lib/whatsapp';
import type { Product } from '../types';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { settings, addToCart } = useStore();
  const navigate = useNavigate();
  const bsPrice = usdToBs(product.price_usd, settings.bcv_rate);
  const outOfStock = product.stock <= 0;
  const isService =
    product.item_type === 'course' || product.category === 'cursos';
  const isPresencial = /presencial|vip/i.test(
    `${product.name} ${product.active_ingredients}`
  );

  const handleBuyNow = () => {
    if (outOfStock) return;
    addToCart(product, 1, false);
    navigate('/checkout');
  };

  return (
    <article className="group flex flex-col gap-2.5 rounded-2xl border border-[#d6c2cb] bg-white p-4 shadow-[0_6px_22px_-12px_rgba(78,9,46,0.12)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#940451]/40 hover:shadow-md">
      <Link
        to={`/producto/${product.slug}`}
        className="block w-full overflow-hidden rounded-xl border border-[#ece0e5] bg-white p-2"
      >
        <SafeImage
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="aspect-[1.4] w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      {/* Indicators: Service vs Physical Product */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        {isService ? (
          <span
            className={`inline-flex items-center gap-1 ${
              outOfStock ? 'text-[#940451]' : 'text-[#1E7E56]'
            }`}
          >
            <CalendarCheck2 className="h-3.5 w-3.5" />
            {outOfStock ? 'Cupos agotados' : `Cupos disponibles (${product.stock})`}
          </span>
        ) : !outOfStock ? (
          <span className="inline-flex items-center gap-1 text-[#1E7E56]">
            <SafeImage src={ASSETS.inStockIcon} alt="" className="h-3.5 w-3.5" />
            En stock
          </span>
        ) : (
          <span className="text-[#940451]">Agotado</span>
        )}

        {!isService && product.is_featured && (
          <span className="inline-flex items-center gap-1 text-[#9d125f]">
            <SafeImage src={ASSETS.topIcon} alt="" className="h-3.5 w-3.5" />
            Top
          </span>
        )}

        <span className="ml-auto rounded-full bg-[#fbe2f5] px-2.5 py-0.5 text-[10px] font-semibold text-[#940451]">
          {isService
            ? isPresencial
              ? 'Presencial Barcelona'
              : 'Modalidad Online'
            : CATEGORY_LABELS[product.category] || product.category}
        </span>
      </div>

      <h3 className="flex-1 text-sm font-semibold leading-snug text-[#210917]">
        <Link
          to={`/producto/${product.slug}`}
          className="hover:text-[#940451] hover:underline line-clamp-2"
        >
          {product.name}
        </Link>
      </h3>

      {isService ? (
        <p className="text-[11px] leading-snug text-[#6c4056] line-clamp-2">
          <strong>Beneficios:</strong> {product.active_ingredients}
        </p>
      ) : (
        product.category === 'perfumes' && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9d125f]">
            <span>
              4.7 <span aria-hidden="true">★★★★★</span>
            </span>
            <span className="rounded bg-[#f5e0ec] px-2 py-0.5 text-[10px] font-semibold">
              ● ÚLTIMAS UNIDADES
            </span>
          </div>
        )
      )}

      <div className="border-t border-[#f3eaec] pt-2">
        <div className="flex flex-col">
          <strong className="text-lg font-bold text-[#210917]">
            {formatUsd(product.price_usd)}
          </strong>
          <span className="text-xs text-[#6c4056]">{formatBs(bsPrice)} ref.</span>
        </div>
      </div>

      {isService ? (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleBuyNow}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#210713] px-3 text-xs font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a] disabled:cursor-not-allowed disabled:bg-[#cbbdc0]"
          >
            {outOfStock ? 'Agotado' : 'Reservar cupo'}
          </button>
          <a
            href={WHATSAPP_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#1E7E56] bg-white px-3 text-xs font-semibold text-[#1E7E56] transition hover:bg-[#1E7E56] hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleBuyNow}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#210713] px-3 text-xs font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a] disabled:cursor-not-allowed disabled:bg-[#cbbdc0]"
          >
            {outOfStock ? 'Agotado' : 'Comprar ahora'}
          </button>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1, true)}
            aria-label={`Añadir al carrito: ${product.name}`}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#86576d] bg-[#fcedef] px-3 text-xs font-semibold text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Carrito
          </button>
        </div>
      )}
    </article>
  );
}
