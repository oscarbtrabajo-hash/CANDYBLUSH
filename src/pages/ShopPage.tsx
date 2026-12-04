import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Filter, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';
import { ASSET_MAP } from '../data/publicAssets';
import { api } from '../lib/api';
import { formatBs } from '../lib/currency';
import {
  clearCampaignContext,
  getCampaignContext,
  resolveInterestToCategory,
} from '../lib/tracking';
import type { Product } from '../types';

const CATEGORIES = [
  { value: 'all', label: 'Todas' },
  { value: 'skincare', label: 'Skincare Coreano' },
  { value: 'perfumes', label: 'Perfumes Árabes' },
  { value: 'maquillaje', label: 'Maquillaje' },
  { value: 'cursos', label: 'Academia / Cursos' },
];

const SKIN_FILTERS = [
  { value: 'all', label: 'Todos los tipos' },
  { value: 'grasa', label: 'Grasa' },
  { value: 'mixta', label: 'Mixta' },
  { value: 'seca', label: 'Seca' },
  { value: 'sensible', label: 'Sensible' },
];

const SEO_BY_CATEGORY: Record<
  string,
  { h1: string; title: string; description: string; canonical: string }
> = {
  all: {
    h1: 'Catálogo de Skincare Coreano, Maquillaje y Perfumes',
    title: 'Tienda Romas Beauty | Skincare Coreano, Maquillaje y Perfumes',
    description:
      'Catálogo completo de skincare coreano para piel latina, perfumes árabes, maquillaje y cursos en Barcelona, Venezuela con envíos nacionales MRW y Zoom a tasa oficial BCV.',
    canonical: '/tienda',
  },
  skincare: {
    h1: 'Skincare Coreano para Piel Latina en Venezuela',
    title: 'Skincare Coreano Original en Venezuela | Candy Blush · Romas Beauty',
    description:
      'Beauty of Joseon, Celimax, Aestura, Biodance, Banila Co y SKIN1004 adaptados al clima tropical venezolano. Retiro en Barcelona y envíos MRW/Zoom.',
    canonical: '/skincare-coreano',
  },
  perfumes: {
    h1: 'Perfumes Árabes Originales en Venezuela',
    title: 'Perfumes Árabes Lattafa y Armaf en Venezuela | Romas Beauty',
    description:
      'Lattafa Yara Rosa, Lattafa Khamrah y Armaf Club de Nuit Woman 100% originales con precios en USD y Bs. a tasa BCV. Envíos nacionales MRW y Zoom.',
    canonical: '/perfumes-arabes',
  },
  maquillaje: {
    h1: 'Maquillaje para Piel Latina & Skin Prep',
    title: 'Maquillaje K-Beauty y Piel Latina en Barcelona, Venezuela | Candy Blush',
    description:
      'Paletas de rubor, sets de brochas y preparación de piel resistente al calor venezolano en Romas Beauty.',
    canonical: '/maquillaje',
  },
  cursos: {
    h1: 'Academia CandyBlush: Cursos de Maquillaje y Skincare',
    title: 'Cursos de Maquillaje y Skincare Profesional | Academia CandyBlush',
    description:
      'Masterclasses presenciales en Barcelona, Venezuela y cursos online desde cero con Dalinda Guzmán: automaquillaje, rutina K-Beauty y química cosmética.',
    canonical: '/cursos',
  },
};

export function ShopPage({ forcedCategory }: { forcedCategory?: string }) {
  const { settings } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawInterest = searchParams.get('interest') || '';
  const sourceParam = searchParams.get('source') || searchParams.get('utm_source') || '';
  const storedCampaign = getCampaignContext();
  const interestCategory = rawInterest
    ? resolveInterestToCategory(rawInterest)
    : !searchParams.get('categoria') && storedCampaign?.interest
      ? resolveInterestToCategory(storedCampaign.interest)
      : null;

  const categoryParam =
    forcedCategory || searchParams.get('categoria') || interestCategory || 'all';
  const skinParam = searchParams.get('piel') || 'all';
  const queryParam = searchParams.get('q') || '';
  const sortParam = searchParams.get('orden') || 'featured';

  const [showWelcomeBanner, setShowWelcomeBanner] = useState(
    Boolean(sourceParam || rawInterest || storedCampaign)
  );
  const [searchInput, setSearchInput] = useState(queryParam);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [seoOpen, setSeoOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    setSearchInput(queryParam);
  }, [queryParam]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProducts({
        category: categoryParam,
        skin_type: skinParam,
        q: queryParam,
        sort: sortParam,
      })
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categoryParam, skinParam, queryParam, sortParam]);

  const handleCategoryClick = (value: string) => {
    if (forcedCategory) {
      if (value === 'all') navigate('/tienda');
      else navigate(`/tienda?categoria=${encodeURIComponent(value)}`);
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete('categoria');
    else next.set('categoria', value);
    setSearchParams(next);
  };

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam('q', searchInput.trim());
  };

  const clearAllFilters = () => {
    setSearchInput('');
    clearCampaignContext();
    setShowWelcomeBanner(false);
    if (forcedCategory) navigate('/tienda');
    else setSearchParams({});
  };

  const seoMeta = SEO_BY_CATEGORY[categoryParam] || SEO_BY_CATEGORY.all;

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <SeoHead
          title={seoMeta.title}
          description={seoMeta.description}
          canonicalPath={seoMeta.canonical}
        />

        <Breadcrumbs
          items={[{ label: 'Inicio', to: '/' }, { label: seoMeta.h1 }]}
        />

        {showWelcomeBanner && (sourceParam || rawInterest || storedCampaign) && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3cdd7] bg-[#fff4fa] px-4 py-3 text-xs text-[#4e092e]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-[#940451]" />
              <span>
                Bienvenida desde{' '}
                <strong className="capitalize">
                  {sourceParam || storedCampaign?.source || 'Instagram'}
                </strong>
                {(rawInterest || storedCampaign?.interest) &&
                  ` · Mostrando selección para "${rawInterest || storedCampaign?.interest}".`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {categoryParam !== 'all' && !forcedCategory && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-full border border-[#86576d] bg-white px-3 py-1 font-semibold text-[#210917] hover:bg-[#fcedef]"
                >
                  Ver todo el catálogo
                </button>
              )}
              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => {
                  clearCampaignContext();
                  setShowWelcomeBanner(false);
                }}
                className="rounded-full p-1 text-[#6c4056] hover:bg-[#f3dce5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e9dce1] pb-5">
          <div>
            <h1 className="font-serif text-2xl font-bold text-[#4e092e] sm:text-4xl">
              {seoMeta.h1}
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs text-[#4f3341] sm:text-sm">
              {categoryParam === 'cursos'
                ? `Precios en USD y referencia en Bs. a tasa BCV (${formatBs(settings.bcv_rate)}). Talleres presenciales en Barcelona, Venezuela y formación online sin envío físico.`
                : `Precios en USD y referencia en Bs. a tasa BCV (${formatBs(settings.bcv_rate)}). Retiro en Romas Beauty Barcelona, Venezuela o envíos nacionales MRW / Zoom.`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fbe2f5] px-3.5 py-1.5 text-xs font-semibold text-[#940451]">
              <Sparkles className="h-3.5 w-3.5" />
              BCV: {formatBs(settings.bcv_rate)}
            </span>
            <span className="text-xs font-semibold text-[#4f3341]">
              {products.length} ítem{products.length === 1 ? '' : 's'}
            </span>
          </div>
        </div>

        {/* Mobile-first Filter Bar */}
        <div className="mt-6 rounded-2xl border border-[#d6c2cb] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4f3341] mr-1">
              <Filter className="h-3.5 w-3.5" /> Categoría:
            </span>
            {CATEGORIES.map((cat) => {
              const active = categoryParam === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition-all duration-300 ease-out ${
                    active
                      ? 'bg-[#210713] text-white'
                      : 'border border-[#86576d] bg-[#fcedef] text-[#210917] hover:bg-[#f3dce5]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-3 md:grid-cols-12">
            <form onSubmit={handleSearchSubmit} className="relative md:col-span-5">
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Buscar Lattafa, Beauty of Joseon, Biodance..."
                className="min-h-[44px] w-full rounded-full border border-[#a9959d] bg-[#FAF7F5] py-2 pl-4 pr-24 text-sm outline-none focus:border-[#940451]"
              />
              <button
                type="submit"
                aria-label="Buscar"
                className="absolute right-1.5 top-1 inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#210713] px-4 text-xs font-semibold text-white hover:bg-[#55213a]"
              >
                <SafeImage
                  src={ASSET_MAP.searchIcon}
                  alt=""
                  className="h-3.5 w-3.5 invert"
                />
                Filtrar
              </button>
            </form>

            <div className="md:col-span-4">
              <label htmlFor="skin-filter" className="sr-only">
                Tipos de piel
              </label>
              <select
                id="skin-filter"
                value={skinParam}
                onChange={(e) => updateParam('piel', e.target.value)}
                className="min-h-[44px] w-full rounded-full border border-[#a9959d] bg-[#FAF7F5] px-4 text-sm text-[#210917] outline-none focus:border-[#940451]"
              >
                {SKIN_FILTERS.map((sf) => (
                  <option key={sf.value} value={sf.value}>
                    Tipo de piel: {sf.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 md:col-span-3">
              <SlidersHorizontal className="h-4 w-4 shrink-0 text-[#940451]" />
              <label htmlFor="sort-select" className="sr-only">
                Ordenar productos
              </label>
              <select
                id="sort-select"
                value={sortParam}
                onChange={(e) => updateParam('orden', e.target.value)}
                className="min-h-[44px] w-full rounded-full border border-[#a9959d] bg-[#FAF7F5] px-4 text-sm text-[#210917] outline-none focus:border-[#940451]"
              >
                <option value="featured">Ordenar: Destacados</option>
                <option value="price_asc">Precio: Menor a Mayor</option>
                <option value="price_desc">Precio: Mayor a Menor</option>
                <option value="name_asc">Nombre: A - Z</option>
              </select>
            </div>
          </div>

          {(categoryParam !== 'all' ||
            skinParam !== 'all' ||
            queryParam !== '') && (
            <div className="flex items-center justify-between border-t border-[#efe4e7] pt-3">
              <span className="text-xs text-[#4f3341]">Filtros aplicados</span>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[#940451] hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Restablecer filtros
              </button>
            </div>
          )}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-2xl bg-[#fbe2f5]/50"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#d6c2cb] bg-white p-10 text-center">
            <h2 className="font-serif text-xl font-bold text-[#4e092e]">
              No hay productos para estos filtros
            </h2>
            <p className="mt-2 text-sm text-[#4f3341]">
              Prueba restableciendo los filtros para ver todo el catálogo.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-5 min-h-[44px] rounded-full bg-[#210713] px-6 text-sm font-semibold text-white"
            >
              Restablecer filtros
            </button>
          </div>
        ) : (
          <section aria-label="Listado de productos">
            <h2 className="sr-only">Productos disponibles</h2>
            <div className="mt-8 grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Guía SEO colapsable en móvil y debajo del catálogo */}
      <section className="mt-6 bg-[#f5e8ef]">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSeoOpen((v) => !v)}
            aria-expanded={seoOpen}
            className="flex min-h-[44px] w-full items-center justify-between gap-4 text-left"
          >
            <h2 className="font-serif text-lg font-bold text-[#4e092e] sm:text-2xl">
              Guía de Perfumes Árabes y Skincare Coreano para Piel Latina
            </h2>
            <SafeImage
              src={ASSET_MAP.chevronIcon}
              alt=""
              className={`h-4 w-5 shrink-0 object-contain transition-transform duration-300 ${
                seoOpen ? '' : 'rotate-180'
              }`}
            />
          </button>

          {seoOpen && (
            <div className="mt-3 max-w-4xl space-y-3 text-sm leading-relaxed text-[#3c192a]">
              <p>
                La filosofía del skincare coreano (K-Beauty) revolucionó el
                cuidado facial al priorizar la salud de la barrera cutánea, la
                hidratación profunda y la prevención del daño solar. En Candy
                Blush adaptamos los 10 pasos tradicionales de la rutina coreana
                para crear regímenes efectivos y simplificados, diseñados a la
                medida de la piel latina.
              </p>
              <p>
                Integrar cosmética coreana a tu cuidado diario ayuda a controlar
                brotes, atenuar hiperpigmentaciones, balancear la producción de
                sebo y devolver la luminosidad natural al rostro. Disponemos de
                limpiadores de bajo pH, sérums concentrados con mucina de
                caracol, centella asiática o alfa-arbutina, y protectores solares
                de textura ligera sin residuo blanco.
              </p>
              <p>
                Explora también los perfumes árabes (Lattafa Yara, Khamrah y
                Armaf Club de Nuit) con perfiles florales, dulces y ambarados de
                alta fijación para distintas ocasiones.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
