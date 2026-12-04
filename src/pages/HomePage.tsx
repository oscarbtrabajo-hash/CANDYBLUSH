import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronDown, MessageCircle, Sparkles, X } from 'lucide-react';
import { CandyIcon } from '../components/CandyIcon';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { STORE_FAQS } from '../data/guides';
import { ASSETS, BRAND_LOGOS } from '../data/assets';
import { useStore } from '../context/StoreContext';
import { api } from '../lib/api';
import { formatBs, formatUsd, usdToBs } from '../lib/currency';
import {
  clearCampaignContext,
  getCampaignContext,
  getInboundSource,
  resolveInterestToCategory,
} from '../lib/tracking';
import { WHATSAPP_CONTACT_URL } from '../lib/whatsapp';
import type { Product } from '../types';

const B2B_METRICS = [
  { value: '+116K', label: 'Instagram' },
  { value: '+314K', label: 'TikTok' },
  { value: '+4.3M', label: 'Alcance promedio' },
  { value: '+50', label: 'Campañas internacionales' },
];

export function HomePage() {
  const { settings, featuredProducts, addToCart } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [showCampaignBanner, setShowCampaignBanner] = useState(true);
  const campaignCtx = getCampaignContext();
  const campaignCategory = campaignCtx?.interest
    ? resolveInterestToCategory(campaignCtx.interest)
    : null;

  // Waitlist Academia MQL (lineType: 'curso')
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistWhatsapp, setWaitlistWhatsapp] = useState('');
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [waitlistDone, setWaitlistDone] = useState<{
    name: string;
    email: string;
  } | null>(null);

  // Quiz / Asesoría MQL state
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizSkin, setQuizSkin] = useState<'grasa' | 'mixta' | 'seca' | 'sensible'>('grasa');
  const [quizGoal, setQuizGoal] = useState('Control de brillo y poros');
  const [quizName, setQuizName] = useState('');
  const [quizEmail, setQuizEmail] = useState('');
  const [quizWhatsapp, setQuizWhatsapp] = useState('');
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizSummary, setQuizSummary] = useState<{
    name: string;
    skin: string;
    goal: string;
  } | null>(null);
  const [quizRecommendations, setQuizRecommendations] = useState<Product[] | null>(null);

  // B2B Media Kit MQL form state
  const [showB2bForm, setShowB2bForm] = useState(false);
  const [b2bBrand, setB2bBrand] = useState('');
  const [b2bEmail, setB2bEmail] = useState('');
  const [b2bWhatsapp, setB2bWhatsapp] = useState('');
  const [b2bSubmitting, setB2bSubmitting] = useState(false);
  const [b2bConfirmation, setB2bConfirmation] = useState<{
    brand: string;
    email: string;
    whatsapp: string;
  } | null>(null);
  const [b2bError, setB2bError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getProducts()
      .then((res) => setAllProducts(res.products))
      .catch(() => setAllProducts([]));
  }, []);

  const catalogProducts = (allProducts.length > 0 ? allProducts : featuredProducts).filter(
    (p) => p.item_type !== 'course' && p.category !== 'cursos'
  );
  const academyCourses = (allProducts.length > 0 ? allProducts : featuredProducts).filter(
    (p) => p.item_type === 'course' || p.category === 'cursos'
  );

  const handleQuizSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuizError(null);
    setQuizSubmitting(true);
    try {
      await api.submitLead({
        name: quizName,
        email: quizEmail,
        whatsapp: quizWhatsapp,
        skin_interest: `[MQL - Quiz Skincare] Piel ${quizSkin} · ${quizGoal}`,
        source_page: getInboundSource(),
        lineType: 'producto',
      });

      const pool = allProducts.length > 0 ? allProducts : featuredProducts;
      const matches = pool.filter(
        (p) =>
          p.category === 'skincare' &&
          p.skin_type.toLowerCase().includes(quizSkin)
      );
      const fallback = pool.filter((p) => p.category === 'skincare');
      setQuizSummary({ name: quizName, skin: quizSkin, goal: quizGoal });
      setQuizRecommendations((matches.length > 0 ? matches : fallback).slice(0, 3));
    } catch (err) {
      setQuizError(
        err instanceof Error ? err.message : 'No pudimos procesar tu asesoría.'
      );
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleB2bSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setB2bError(null);
    setB2bConfirmation(null);
    setB2bSubmitting(true);
    try {
      await api.submitLead({
        name: b2bBrand,
        email: b2bEmail,
        whatsapp: b2bWhatsapp,
        skin_interest: '[MQL - B2B Media Kit] Solicitud Trabaja Conmigo',
        source_page: `${getInboundSource()}#creamos-juntas`,
        lineType: 'b2b',
      });
      setB2bConfirmation({
        brand: b2bBrand,
        email: b2bEmail,
        whatsapp: b2bWhatsapp || 'No especificado',
      });
      setB2bBrand('');
      setB2bEmail('');
      setB2bWhatsapp('');
    } catch (err) {
      setB2bError(
        err instanceof Error ? err.message : 'Error enviando solicitud B2B.'
      );
    } finally {
      setB2bSubmitting(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistError(null);
    setWaitlistSubmitting(true);
    try {
      await api.submitLead({
        name: waitlistName,
        email: waitlistEmail,
        whatsapp: waitlistWhatsapp,
        skin_interest: 'Lista de espera · Próxima edición Academia CandyBlush',
        source_page: `${location.pathname}#academia-lista-espera`,
        lineType: 'curso',
      });
      setWaitlistDone({ name: waitlistName, email: waitlistEmail });
      setWaitlistName('');
      setWaitlistEmail('');
      setWaitlistWhatsapp('');
    } catch (err) {
      setWaitlistError(
        err instanceof Error ? err.message : 'No se pudo registrar tu cupo.'
      );
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const advisoryMqlUrl = WHATSAPP_CONTACT_URL;

  return (
    <>
      <SeoHead
        title="Candy Blush | Cursos de Maquillaje & Skincare Coreano en Venezuela"
        description="Candy Blush y Romas Beauty en Barcelona, Venezuela: cursos profesionales de maquillaje, skincare coreano y perfumes árabes con envío nacional."
        canonicalPath="/"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Candy Blush / Romas Beauty',
            founder: 'Dalinda Guzmán',
            email: 'hello@candyblush.com.es',
            areaServed: 'VE',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Barcelona',
              addressRegion: 'Anzoátegui',
              addressCountry: 'VE',
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: STORE_FAQS.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
        ]}
      />

      {/* 1. Hero: Candy Blush | Cursos de Maquillaje & Skincare Coreano en Venezuela */}
      <section className="candy-hero-gradient relative isolate overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-stretch gap-4 px-4 pt-8 sm:px-6 md:grid-cols-[1fr_42%] md:pt-10 lg:min-h-[420px] lg:grid-cols-[minmax(0,1.2fr)_minmax(340px,430px)] lg:px-8 lg:pt-6">
          <div className="cb-fade-up flex flex-col justify-center pb-6 md:pb-12 lg:py-12">
            <h1 className="font-serif not-italic text-2xl uppercase leading-[1.12] tracking-[0.015em] text-[#4e092e] sm:text-4xl lg:text-[44px]">
              Candy Blush | Cursos de Maquillaje &amp; Skincare Coreano en Venezuela
            </h1>
            <p className="font-serif not-italic mt-3 max-w-xl text-base leading-relaxed text-[#7a274d] sm:text-lg">
              Aprende técnicas profesionales de maquillaje y skincare adaptadas a
              la piel latina con Dalinda Guzmán.
              <br className="hidden sm:inline" /> Descubre cursos, asesorías y
              cosmética especializada
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/tienda"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#210713] px-7 text-xs font-medium text-white transition-all duration-300 ease-out hover:bg-[#55213a] sm:text-sm"
              >
                Quiero comprar
              </Link>
              <a
                href="#asesoria"
                onClick={() => setShowQuizForm(true)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#86576d] bg-[#fcedef] px-7 text-xs font-medium text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5] sm:text-sm"
              >
                Recibir asesoría
              </a>
            </div>
          </div>

          <div className="flex h-full items-end justify-center self-end overflow-hidden md:justify-end">
            <SafeImage
              src={ASSETS.heroPortrait}
              alt="Dalinda Guzmán maquilladora profesional sosteniendo paleta de maquillaje Candy Blush"
              className="mx-auto block max-h-72 w-auto translate-y-[4.5%] object-contain object-bottom sm:max-h-88 lg:max-h-[410px]"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
        {showCampaignBanner && campaignCtx && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3cdd7] bg-[#fff4fa] px-4 py-3 text-xs text-[#4e092e]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-[#940451]" />
              <span>
                Bienvenida desde{' '}
                <strong className="capitalize">{campaignCtx.source}</strong>
                {campaignCtx.interest
                  ? ` · Preparamos recomendaciones para tu interés en ${campaignCtx.interest}.`
                  : ' · Explora Romas Beauty y Academia CandyBlush.'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to={
                  campaignCategory === 'cursos'
                    ? '/cursos'
                    : campaignCategory
                      ? `/tienda?categoria=${campaignCategory}`
                      : '/tienda'
                }
                className="rounded-full bg-[#210713] px-3.5 py-1.5 font-semibold text-white hover:bg-[#55213a]"
              >
                Ir directo a ver →
              </Link>
              <button
                type="button"
                aria-label="Cerrar bienvenida"
                onClick={() => {
                  clearCampaignContext();
                  setShowCampaignBanner(false);
                }}
                className="rounded-full p-1 text-[#6c4056] hover:bg-[#f3dce5]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 2. Elige tu experiencia (Sin superposición de texto sobre imágenes) */}
        <section>
          <h2 className="font-serif not-italic mb-5 text-center text-xl uppercase tracking-wide text-[#4e092e] sm:text-2xl">
            Elige tu experiencia
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {/* Tarjeta 1: Tienda Romas Beauty */}
            <Link
              to="/tienda"
              className="group grid grid-cols-1 overflow-hidden rounded-2xl bg-[#f3ccd8] shadow-2xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="flex flex-col justify-between p-6 sm:pr-3">
                <div>
                  <h3 className="font-serif not-italic text-xl text-[#210917] sm:text-2xl">
                    Tienda Romas Beauty
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4f2639] sm:text-sm">
                    Maquillaje, skincare y perfumes con envío nacional.
                  </p>
                </div>
                <span className="mt-5 inline-flex min-h-[40px] w-fit items-center rounded-full bg-[#fff0f2] px-5 text-xs font-medium text-[#210917] transition group-hover:bg-white sm:text-sm">
                  Explorar la tienda →
                </span>
              </div>

              <div className="relative h-44 sm:h-auto sm:min-h-[195px]">
                <SafeImage
                  src={ASSETS.romasBeautyCard}
                  alt="Productos de maquillaje Tienda Romas Beauty"
                  className="h-full w-full object-cover object-right transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f3ccd8] via-transparent to-transparent sm:bg-gradient-to-r"
                />
              </div>
            </Link>

            {/* Tarjeta 2: Academia CandyBlush */}
            <Link
              to="/cursos"
              className="group grid grid-cols-1 overflow-hidden rounded-2xl bg-[#f3ccd8] shadow-2xs transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md sm:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="flex flex-col justify-between p-6 sm:pr-3">
                <div>
                  <h3 className="font-serif not-italic text-xl text-[#210917] sm:text-2xl">
                    Academia CandyBlush
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4f2639] sm:text-sm">
                    Automaquillaje y cursos profesionales con inscripción.
                  </p>
                </div>
                <span className="mt-5 inline-flex min-h-[40px] w-fit items-center rounded-full bg-[#fff0f2] px-5 text-xs font-medium text-[#210917] transition group-hover:bg-white sm:text-sm">
                  Explorar los cursos →
                </span>
              </div>

              <div className="relative h-44 sm:h-auto sm:min-h-[195px]">
                <SafeImage
                  src={ASSETS.academiaCard}
                  alt="Skincare y cosmética Academia CandyBlush"
                  className="h-full w-full object-cover object-right transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f3ccd8] via-transparent to-transparent sm:bg-gradient-to-r"
                />
              </div>
            </Link>
          </div>
        </section>

        {/* 3. Quiz de Skincare Coreano (Lead Magnet MQL) */}
        <section
          id="asesoria"
          className="candy-wash rounded-2xl border border-[#e3cdd7] p-6 sm:p-8"
        >
          <div className="grid items-center gap-4 text-center sm:grid-cols-[18%_1fr_18%]">
            <SafeImage
              src={ASSETS.quizLeft}
              alt="Limpiador SKIN1004"
              className="hidden h-28 w-full rounded-xl border border-[#b8a2ad] bg-white object-contain p-1 sm:block"
            />
            <div>
              <h2 className="font-serif not-italic text-xl text-[#581a3d] sm:text-2xl">
                Quiz de Skincare Coreano
              </h2>
              <p className="font-serif not-italic mt-1 mb-4 text-base text-[#591536]">
                ¿Cuál es tu rutina de skincare coreano? (Diagnóstico gratuito · MQL)
              </p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowQuizForm((v) => !v)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#210713] px-7 text-sm font-medium text-white transition-all duration-300 ease-out hover:bg-[#55213a]"
                >
                  Descubrir mi rutina
                </button>
                <a
                  href={advisoryMqlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#86576d] bg-white px-5 text-xs font-semibold text-[#210917] hover:bg-[#fcedef]"
                >
                  <MessageCircle className="h-4 w-4 text-[#1E7E56]" />
                  Asesoría WhatsApp
                </a>
              </div>
            </div>
            <SafeImage
              src={ASSETS.quizRight}
              alt="Tónico Anua Heartleaf 77"
              className="hidden h-28 w-full rounded-xl border border-[#b8a2ad] bg-white object-contain p-1 sm:block"
            />
          </div>

          {showQuizForm && (
            <div className="cb-fade-up mt-6 rounded-2xl border border-[#d6c2cb] bg-white p-5 text-left sm:p-7">
              <form onSubmit={handleQuizSubmit} className="grid gap-5 md:grid-cols-2">
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#581a3d]">
                    1. Tu tipo de piel
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[
                      { key: 'grasa', label: 'Grasa' },
                      { key: 'mixta', label: 'Mixta' },
                      { key: 'seca', label: 'Seca' },
                      { key: 'sensible', label: 'Sensible' },
                    ].map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() =>
                          setQuizSkin(
                            opt.key as 'grasa' | 'mixta' | 'seca' | 'sensible'
                          )
                        }
                        className={`min-h-[44px] rounded-full px-4 text-xs font-semibold transition-all duration-300 ease-out ${
                          quizSkin === opt.key
                            ? 'bg-[#210713] text-white'
                            : 'border border-[#a9959d] bg-[#fcedef] text-[#210917]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <label
                    htmlFor="quiz-goal"
                    className="mt-4 block text-xs font-bold uppercase tracking-wider text-[#581a3d]"
                  >
                    2. Prioridad principal
                  </label>
                  <select
                    id="quiz-goal"
                    value={quizGoal}
                    onChange={(e) => setQuizGoal(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#a9959d] bg-white px-3.5 text-sm text-[#210917] outline-none focus:border-[#940451]"
                  >
                    <option value="Control de brillo y poros">
                      Control de brillo y poros
                    </option>
                    <option value="Manchas y luminosidad">
                      Manchas y luminosidad
                    </option>
                    <option value="Reparar barrera e hidratar">
                      Reparar barrera e hidratar
                    </option>
                    <option value="Protección solar sin rastro blanco">
                      Protección solar sin rastro blanco
                    </option>
                  </select>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#210917]">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={quizName}
                      onChange={(e) => setQuizName(e.target.value)}
                      placeholder="Ej. Paola Hernández"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#210917]">
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      required
                      value={quizEmail}
                      onChange={(e) => setQuizEmail(e.target.value)}
                      placeholder="tu@correo.com"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#210917]">
                      WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={quizWhatsapp}
                      onChange={(e) => setQuizWhatsapp(e.target.value)}
                      placeholder="0414-7892345"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                    />
                  </div>
                  {quizError && (
                    <p className="text-xs font-medium text-[#940451]">{quizError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={quizSubmitting}
                    className="min-h-[44px] w-full rounded-full bg-[#210713] text-sm font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a] disabled:opacity-60"
                  >
                    {quizSubmitting ? 'Calculando rutina...' : 'Ver productos recomendados'}
                  </button>
                </div>
              </form>

              {quizSummary && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-[#1E7E56]/30 bg-[#1E7E56]/10 p-4 text-xs text-[#1F1A1C]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-2 font-semibold text-[#1E7E56]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      <div>
                        <p>
                          ¡Asesoría registrada con éxito! Estado: Enviado.
                        </p>
                        <p className="mt-1 font-normal text-[#210917]">
                          Resumen: <strong>{quizSummary.name}</strong> · Piel{' '}
                          <strong>{quizSummary.skin}</strong> · Prioridad:{' '}
                          {quizSummary.goal}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setQuizSummary(null);
                          setQuizRecommendations(null);
                          setQuizName('');
                          setQuizEmail('');
                          setQuizWhatsapp('');
                        }}
                        className="rounded-full border border-[#1E7E56] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
                      >
                        Enviar otra consulta
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuizSummary(null)}
                        className="rounded-full border border-[#86576d] bg-white px-3 py-1.5 text-[11px] font-medium text-[#210917] hover:bg-[#fcedef]"
                      >
                        Cerrar aviso
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {quizRecommendations && (
                <div className="mt-6 border-t border-[#e9dce1] pt-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#1E7E56]">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>
                      Rutina recomendada para piel {quizSkin}. Cupón activo:{' '}
                      <strong>GLOW10</strong>
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    {quizRecommendations.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex flex-col justify-between rounded-xl border border-[#d6c2cb] bg-[#FAF7F5] p-4"
                      >
                        <div>
                          <Link
                            to={`/producto/${prod.slug}`}
                            className="text-sm font-bold text-[#4e092e] hover:underline"
                          >
                            {prod.name}
                          </Link>
                          <p className="mt-1 text-xs text-[#4f3341]">
                            {prod.short_description}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="text-xs">
                            <strong className="block text-sm text-[#210917]">
                              {formatUsd(prod.price_usd)}
                            </strong>
                            <span className="text-[#592940]">
                              {formatBs(usdToBs(prod.price_usd, settings.bcv_rate))}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              addToCart(prod, 1, false);
                              navigate('/checkout');
                            }}
                            className="min-h-[44px] rounded-full bg-[#210713] px-4 text-xs font-semibold text-white hover:bg-[#55213a]"
                          >
                            Comprar ahora
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 4. Catálogo PDF Principal */}
        <section aria-label="Catálogo de Skincare Coreano, Maquillaje y Perfumes Árabes">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-serif not-italic text-sm text-[#591536]">
                Tienda Romas Beauty · Precios USD y Bs. BCV
              </span>
              <h2 className="font-serif not-italic text-2xl text-[#581a3d] sm:text-3xl">
                Catálogo de Skincare Coreano y Perfumes Árabes
              </h2>
            </div>
            <Link
              to="/tienda"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-xs font-semibold text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5]"
            >
              Filtrar catálogo completo →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3">
            {catalogProducts.slice(0, 9).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        {/* 5. Academia CandyBlush — Cursos y Talleres (Servicios) */}
        {academyCourses.length > 0 && (
          <section aria-label="Cursos y Talleres de Academia CandyBlush">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="font-serif not-italic text-sm text-[#591536]">
                  Academia CandyBlush · Presencial Barcelona, Venezuela &amp; Online
                </span>
                <h2 className="font-serif not-italic text-2xl text-[#581a3d] sm:text-3xl">
                  Cursos, Masterclasses y Talleres Profesionales
                </h2>
              </div>
              <Link
                to="/cursos"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-xs font-semibold text-[#210917] hover:bg-[#f3dce5]"
              >
                Ver todos los cursos →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {academyCourses.map((course) => {
                const isPresencial = /presencial|vip/i.test(
                  `${course.name} ${course.active_ingredients}`
                );
                return (
                  <article
                    key={course.id}
                    className="grid gap-4 rounded-2xl border border-[#d6c2cb] bg-white p-4 sm:grid-cols-[36%_1fr]"
                  >
                    <Link
                      to={`/producto/${course.slug}`}
                      className="overflow-hidden rounded-xl border border-[#ece0e5] bg-white"
                    >
                      <SafeImage
                        src={course.image_url}
                        alt={course.name}
                        className="aspect-square h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-col justify-between">
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="rounded-full bg-[#fbe2f5] px-2.5 py-0.5 text-[#940451]">
                            {isPresencial ? 'Presencial Barcelona' : 'Modalidad Online'}
                          </span>
                          <span className="rounded-full bg-[#1E7E56]/10 px-2.5 py-0.5 text-[#1E7E56]">
                            {course.stock > 0
                              ? `${course.stock} cupos disponibles`
                              : 'Cupos agotados'}
                          </span>
                        </div>
                        <h3 className="font-serif not-italic text-lg text-[#210917]">
                          <Link
                            to={`/producto/${course.slug}`}
                            className="hover:text-[#940451] hover:underline"
                          >
                            {course.name}
                          </Link>
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#4f3341]">
                          {course.short_description}
                        </p>
                        <p className="mt-1.5 text-[11px] font-medium text-[#6c4056]">
                          <strong>Incluye:</strong> {course.active_ingredients}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[#940451]">
                          <strong className="block text-lg">
                            {formatUsd(course.price_usd)}
                          </strong>
                          <span className="text-xs text-[#592940]">
                            {formatBs(usdToBs(course.price_usd, settings.bcv_rate))} ref.
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={course.stock <= 0}
                            onClick={() => {
                              addToCart(course, 1, false);
                              navigate('/checkout');
                            }}
                            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#210713] px-4 text-xs font-semibold text-white transition-all duration-300 ease-out hover:bg-[#55213a] disabled:opacity-50"
                          >
                            Reservar cupo
                          </button>
                          <a
                            href={WHATSAPP_CONTACT_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#1E7E56] px-3.5 text-xs font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Lista de espera para próximos talleres (lineType: curso) */}
            <div
              id="academia-lista-espera"
              className="mt-6 rounded-2xl border border-[#e3cdd7] bg-[#fff4fa] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-serif not-italic text-lg text-[#4e092e]">
                    Lista de espera · Próximos Talleres y Masterclasses
                  </h3>
                  <p className="text-xs text-[#6c4056]">
                    Regístrate para recibir fechas VIP en Barcelona, Venezuela o preventa online.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleWaitlistSubmit}
                className="mt-4 grid gap-3 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  value={waitlistName}
                  onChange={(e) => setWaitlistName(e.target.value)}
                  placeholder="Tu nombre *"
                  className="min-h-[44px] rounded-xl border border-[#a9959d] bg-white px-3.5 text-sm outline-none focus:border-[#940451]"
                />
                <input
                  type="email"
                  required
                  value={waitlistEmail}
                  onChange={(e) => setWaitlistEmail(e.target.value)}
                  placeholder="Tu correo *"
                  className="min-h-[44px] rounded-xl border border-[#a9959d] bg-white px-3.5 text-sm outline-none focus:border-[#940451]"
                />
                <input
                  type="tel"
                  value={waitlistWhatsapp}
                  onChange={(e) => setWaitlistWhatsapp(e.target.value)}
                  placeholder="WhatsApp (ej. 0414-0000000)"
                  className="min-h-[44px] rounded-xl border border-[#a9959d] bg-white px-3.5 text-sm outline-none focus:border-[#940451]"
                />
                <button
                  type="submit"
                  disabled={waitlistSubmitting}
                  className="min-h-[44px] rounded-full bg-[#210713] px-5 text-xs font-semibold text-white hover:bg-[#55213a] disabled:opacity-60"
                >
                  {waitlistSubmitting ? 'Registrando...' : 'Unirme a lista de espera'}
                </button>
              </form>

              {waitlistError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#940451]">
                  {waitlistError}
                </p>
              )}
              {waitlistDone && (
                <div
                  role="status"
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E7E56]/30 bg-[#1E7E56]/10 px-4 py-3 text-xs text-[#1F1A1C]"
                >
                  <span className="font-semibold text-[#1E7E56]">
                    ¡Cupo en lista de espera confirmado para {waitlistDone.name} (
                    {waitlistDone.email})! Estado: Registrado en Academia CandyBlush.
                  </span>
                  <button
                    type="button"
                    onClick={() => setWaitlistDone(null)}
                    className="rounded-full border border-[#86576d] bg-white px-3 py-1 text-[11px] font-medium text-[#210917]"
                  >
                    Cerrar aviso
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 6. RUTA B2B — Casos de éxito / Campañas y resultados */}
        <section id="casos-exito" className="scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-serif not-italic text-sm tracking-wider text-[#591536]">
                Ruta B2B · Casos de éxito
              </p>
              <h2 className="font-serif not-italic text-2xl text-[#581a3d] sm:text-3xl">
                Campañas y resultados
              </h2>
            </div>
            <Link
              to="/casos-de-exito"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-xs font-semibold text-[#210917] hover:bg-[#f3dce5]"
            >
              Ver detalle B2B (Reto, Estrategia y Testimonios) →
            </Link>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              {
                src: ASSETS.caseCosmetica,
                title: 'Cosmética seleccionada para piel latina',
                challenge: 'Superar dudas de tono y textura en clima tropical.',
                strategy:
                  'Unboxings y reseñas con códigos de descuento rastreables.',
                action: 'Explorar cosmética →',
                to: '/skincare-coreano',
              },
              {
                src: ASSETS.caseCursos,
                title: 'Formación profesional y cursos de automaquillaje',
                challenge: 'Convertir audiencia educativa en alumnas activas.',
                strategy:
                  'Rutinas en reels con enlaces directos a la academia y tienda.',
                action: 'Conocer los cursos →',
                to: '/cursos',
              },
              {
                src: ASSETS.caseAlianzas,
                title: 'Alianzas y colaboraciones comerciales',
                challenge: 'Posicionar lanzamientos internacionales en Venezuela.',
                strategy:
                  'Cobertura en vivo de eventos y activaciones IG + TikTok.',
                action: 'Ver casos B2B →',
                to: '/casos-de-exito',
              },
            ].map((item) => (
              <article
                key={item.title}
                className="flex flex-col rounded-2xl border border-[#e3d1d9] bg-white p-4"
              >
                <SafeImage
                  src={item.src}
                  alt={item.title}
                  className="aspect-[1.45] w-full rounded-xl object-cover object-top"
                />
                <h3 className="font-serif mt-3 text-base font-bold text-[#920452]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4f3341]">
                  <strong>Reto:</strong> {item.challenge}
                </p>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-[#4f3341]">
                  <strong>Estrategia:</strong> {item.strategy}
                </p>
                <Link
                  to={item.to}
                  className="mt-3 inline-flex min-h-[44px] w-fit items-center rounded-full border border-[#86576d] bg-[#fcedef] px-5 text-xs font-semibold text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5]"
                >
                  {item.action}
                </Link>
              </article>
            ))}
          </div>

          {/* Franja de Patrocinadores y Métricas B2B */}
          <div className="mt-8 rounded-2xl border border-[#d6c2cb] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efe4e7] pb-4">
              <div>
                <span className="font-serif not-italic text-sm text-[#591536]">
                  Colaboraciones con marcas internacionales
                </span>
                <h3 className="font-serif not-italic text-lg text-[#581a3d] sm:text-xl">
                  Marcas &amp; Patrocinadores
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fbe2f5] px-3 py-1 text-xs font-semibold text-[#940451]">
                <Sparkles className="h-3.5 w-3.5" /> +50 Campañas
              </span>
            </div>

            <div
              aria-label="Cinta horizontal de marcas aliadas"
              className="mt-5 flex items-center gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible"
            >
              {BRAND_LOGOS.map((brand) => (
                <div
                  key={brand.name}
                  className="flex h-16 min-w-[148px] shrink-0 items-center justify-center rounded-xl border border-[#e3cdd7] bg-[#FAF7F5] px-3 transition-colors hover:border-[#940451]/40 hover:bg-[#fff4fa] lg:min-w-0"
                >
                  <SafeImage
                    src={brand.src}
                    alt={brand.alt}
                    className="h-10 w-full object-contain"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {B2B_METRICS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl bg-[#FAF7F5] px-3 py-3 text-center"
                >
                  <strong className="font-serif block text-2xl text-[#940451]">
                    {m.value}
                  </strong>
                  <span className="text-[11px] font-medium text-[#592940]">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 7. Banner "¿Creamos algo juntas?" (B2B Lead MQL) */}
      <section id="creamos-juntas" className="bg-[#f1e0eb] py-8 text-center">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-6 sm:justify-between">
            <CandyIcon className="hidden h-10 w-10 sm:block" />
            <div>
              <h2 className="font-serif mb-4 text-2xl font-bold text-[#210917] sm:text-3xl">
                ¿Creamos algo juntas?
              </h2>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowB2bForm((v) => !v)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#86576d] bg-[#fcedef] px-7 text-xs font-semibold text-[#210917] transition-all duration-300 ease-out hover:bg-[#f3dce5]"
                >
                  Solicitar Media Kit / Trabaja Conmigo
                </button>
                <Link
                  to="/casos-de-exito"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#210713] px-6 text-xs font-semibold text-white hover:bg-[#55213a]"
                >
                  Ver Casos de Éxito
                </Link>
              </div>
            </div>
            <CandyIcon className="hidden h-10 w-10 sm:block" />
          </div>

          {showB2bForm && (
            <form
              onSubmit={handleB2bSubmit}
              className="cb-fade-up mx-auto mt-6 grid max-w-3xl gap-3 rounded-2xl border border-[#d6c2cb] bg-white p-6 text-left sm:grid-cols-3"
            >
              <div>
                <label className="block text-xs font-semibold text-[#210917]">
                  Marca / Empresa *
                </label>
                <input
                  type="text"
                  required
                  value={b2bBrand}
                  onChange={(e) => setB2bBrand(e.target.value)}
                  placeholder="Ej. Laboratorio K-Glow"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#210917]">
                  Correo corporativo *
                </label>
                <input
                  type="email"
                  required
                  value={b2bEmail}
                  onChange={(e) => setB2bEmail(e.target.value)}
                  placeholder="marketing@marca.com"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#210917]">
                  WhatsApp
                </label>
                <input
                  type="tel"
                  value={b2bWhatsapp}
                  onChange={(e) => setB2bWhatsapp(e.target.value)}
                  placeholder="0414-0000000"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
                />
              </div>
              <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3">
                {b2bError && (
                  <p role="alert" className="w-full text-xs font-medium text-[#940451]">
                    {b2bError}
                  </p>
                )}
                {b2bConfirmation && (
                  <div
                    role="status"
                    className="w-full rounded-xl border border-[#1E7E56]/30 bg-[#1E7E56]/10 p-4 text-xs text-[#1F1A1C]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-2 font-semibold text-[#1E7E56]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          <p>
                            ¡Solicitud B2B enviada con éxito! Estado: Recibida.
                          </p>
                          <p className="mt-1 font-normal text-[#210917]">
                            Resumen: <strong>{b2bConfirmation.brand}</strong> ·{' '}
                            {b2bConfirmation.email} · WhatsApp:{' '}
                            {b2bConfirmation.whatsapp}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setB2bConfirmation(null)}
                          className="rounded-full border border-[#1E7E56] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
                        >
                          Enviar otra consulta
                        </button>
                        <button
                          type="button"
                          onClick={() => setB2bConfirmation(null)}
                          className="rounded-full border border-[#86576d] bg-white px-3 py-1.5 text-[11px] font-medium text-[#210917] hover:bg-[#fcedef]"
                        >
                          Cerrar aviso
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                <a
                  href={WHATSAPP_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1E7E56] px-5 text-xs font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  Escribir por WhatsApp (B2B)
                </a>
                <button
                  type="submit"
                  disabled={b2bSubmitting}
                  className="ml-auto min-h-[44px] rounded-full bg-[#210713] px-6 text-xs font-semibold text-white hover:bg-[#55213a] disabled:opacity-60"
                >
                  {b2bSubmitting ? 'Enviando...' : 'Enviar solicitud B2B'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* 8. FAQ SEO */}
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="font-serif not-italic text-sm text-[#591536]">
            Preguntas Frecuentes
          </span>
          <h2 className="font-serif not-italic mt-1 text-2xl text-[#581a3d] sm:text-3xl">
            Envíos MRW/Zoom, rutinas, cursos y tasa BCV
          </h2>
        </div>

        <div className="mt-6 space-y-3">
          {STORE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-[#d6c2cb] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex min-h-[48px] w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm font-semibold text-[#210917] hover:bg-[#fcedef]"
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#940451] transition-transform duration-300 ease-out ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#efe4e7] px-5 py-4 text-sm leading-relaxed text-[#4f3341]">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
