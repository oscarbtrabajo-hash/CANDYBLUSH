import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CandyIcon } from '../components/CandyIcon';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { ASSETS, BRAND_LOGOS } from '../data/assets';
import { api } from '../lib/api';
import { getInboundSource } from '../lib/tracking';
import { INSTAGRAM_URL, WHATSAPP_CONTACT_URL } from '../lib/whatsapp';

const B2B_CASES_DETAILED = [
  {
    id: 'lanzamientos',
    image: ASSETS.caseCosmetica,
    title: 'Lanzamientos de Producto & Cosmética para Piel Latina',
    brandTag: 'Campañas con Ralph Lauren, YSL Beauty, Kayali & MISSHA',
    challenge:
      'Introducir fórmulas internacionales en el mercado venezolano superando la desconfianza sobre tonos, texturas en clima húmedo y precios en divisas.',
    strategy:
      'Unboxings educativos, pruebas en cámara con luz natural sobre piel latina y códigos de descuento rastreables conectados directamente al catálogo de Romas Beauty.',
    metrics: '+4.3M alcance promedio · 4.8% tasa de interacción · +50 campañas',
    testimonial:
      '“Las reseñas técnicas de Dalinda generaron sold-out de nuestro sérum estrella en dos semanas y tráfico cualificado recurrente.” — Dirección de Marca Aliada',
  },
  {
    id: 'skincare',
    image: ASSETS.caseCursos,
    title: 'Campañas de Skincare & Educación que Convierte',
    brandTag: 'Protocolos K-Beauty con Beauty of Joseon, Celimax & Aestura',
    challenge:
      'Reducir la fricción de compra en clientas que no saben combinar activos como retinal, alfa-arbutina o protectores solares coreanos.',
    strategy:
      'Reels paso a paso por tipo de piel (grasa, mixta, seca, sensible), embudo Inbound con Quiz diagnóstico y enlaces directos a la ficha de producto y cursos.',
    metrics: '+314K comunidad en TikTok · 3.2x mayor retención en guías SEO',
    testimonial:
      '“Al educar primero sobre barrera cutánea, nuestras clientas compran la rutina completa en lugar de un solo producto.” — Cabina Estética Aliada, Barcelona, Venezuela',
  },
  {
    id: 'eventos',
    image: ASSETS.caseAlianzas,
    title: 'Cobertura de Eventos & Alianzas Comerciales',
    brandTag: 'Activaciones con Laura Mercier, Morphe, Sol de Janeiro & SHEIN',
    challenge:
      'Amplificar lanzamientos presenciales y masterclasses hacia una audiencia femenina activa en toda Venezuela.',
    strategy:
      'Cobertura en vivo en Instagram Stories (+116K) y TikTok, entrevistas breves y captación de leads B2B para distribuidores y cabinas estéticas.',
    metrics: '+116K seguidores IG · Cobertura multiplataforma en tiempo real',
    testimonial:
      '“La cobertura generó conversaciones orgánicas y solicitudes directas de distribución desde varias ciudades del país.” — Equipo de PR & Eventos',
  },
];

export function CasesPage() {
  const [brand, setBrand] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [proposal, setProposal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    brand: string;
    email: string;
    whatsapp: string;
    proposal: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleB2bSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);
    setSubmitting(true);
    try {
      await api.submitLead({
        name: brand,
        email,
        whatsapp,
        skin_interest: `[MQL - B2B Media Kit] ${proposal || 'Alianza comercial / Campaña'}`,
        source_page: getInboundSource(),
        lineType: 'b2b',
      });
      setConfirmation({
        brand,
        email,
        whatsapp: whatsapp || 'No especificado',
        proposal: proposal || 'Alianza comercial / Media Kit',
      });
      setBrand('');
      setEmail('');
      setWhatsapp('');
      setProposal('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar.');
    } finally {
      setSubmitting(false);
    }
  };

  const b2bWhatsapp = WHATSAPP_CONTACT_URL;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead
        title="Casos de Éxito B2B y Media Kit | Candy Blush · Dalinda Guzmán"
        description="Campañas con marcas internacionales (+116K IG, +314K TikTok, +4.3M alcance, +50 campañas), reto, estrategia, métricas y contacto B2B."
        canonicalPath="/casos-de-exito"
      />

      <Breadcrumbs
        items={[{ label: 'Inicio', to: '/' }, { label: 'Casos de Éxito B2B' }]}
      />

      <header className="max-w-3xl border-b border-[#e9dce1] pb-6">
        <span className="inline-block rounded-full bg-[#fbe2f5] px-3.5 py-1 text-xs font-semibold text-[#940451]">
          Ruta B2B · Alianzas y Campañas
        </span>
        <h1 className="font-serif mt-3 text-3xl font-bold text-[#4e092e] sm:text-4xl">
          Casos de Éxito B2B: Campañas y Resultados
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4f3341] sm:text-base">
          Colaboraciones de alto impacto lideradas por Dalinda Guzmán junto a
          marcas globales de belleza, cosmética coreana y fragancias.
        </p>
      </header>

      {/* Casos detallados (Reto / Estrategia / Métricas / Testimonio) */}
      <div className="mt-8 space-y-8">
        {B2B_CASES_DETAILED.map((item) => (
          <article
            key={item.id}
            className="grid gap-6 rounded-2xl border border-[#d6c2cb] bg-white p-5 sm:p-7 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <SafeImage
                src={item.image}
                alt={item.title}
                className="aspect-[1.45] w-full rounded-xl object-cover object-top"
              />
              <p className="mt-3 text-xs font-semibold text-[#940451]">
                {item.brandTag}
              </p>
            </div>
            <div className="space-y-3 lg:col-span-8">
              <h2 className="font-serif text-xl font-bold text-[#4e092e] sm:text-2xl">
                {item.title}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 text-xs leading-relaxed text-[#3c192a]">
                <div className="rounded-xl bg-[#FAF7F5] p-3.5">
                  <strong className="block text-[#940451] uppercase">Reto</strong>
                  <p className="mt-1">{item.challenge}</p>
                </div>
                <div className="rounded-xl bg-[#FAF7F5] p-3.5">
                  <strong className="block text-[#940451] uppercase">
                    Estrategia
                  </strong>
                  <p className="mt-1">{item.strategy}</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#e3cdd7] bg-[#fff4fa] px-4 py-2.5 text-xs font-semibold text-[#4e092e]">
                Métricas clave: {item.metrics}
              </div>
              <blockquote className="font-serif not-italic border-l-2 border-[#940451] pl-3 text-sm text-[#4f3341]">
                {item.testimonial}
              </blockquote>
            </div>
          </article>
        ))}
      </div>

      {/* Marcas & Patrocinadores */}
      <section className="mt-10 rounded-2xl border border-[#d6c2cb] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-[#4e092e] sm:text-2xl">
            Marcas &amp; Patrocinadores
          </h2>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-[#940451] underline hover:text-[#4e092e]"
          >
            Ver colaboraciones en @candyblushlife →
          </a>
        </div>
        <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible">
          {BRAND_LOGOS.map((b) => (
            <div
              key={b.name}
              className="flex h-16 min-w-[148px] shrink-0 items-center justify-center rounded-xl border border-[#e3cdd7] bg-[#FAF7F5] px-3 lg:min-w-0"
            >
              <SafeImage
                src={b.src}
                alt={b.alt}
                className="h-10 w-full object-contain"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Formulario B2B */}
      <section className="mt-10 rounded-2xl bg-[#f1e0eb] p-6 sm:p-10">
        <div className="flex items-center justify-center gap-4">
          <CandyIcon className="hidden h-9 w-9 sm:block" />
          <h2 className="font-serif text-center text-2xl font-bold text-[#210917] sm:text-3xl">
            ¿Creamos algo juntas? · Solicitar Media Kit
          </h2>
          <CandyIcon className="hidden h-9 w-9 sm:block" />
        </div>

        <form
          onSubmit={handleB2bSubmit}
          className="mx-auto mt-6 grid max-w-3xl gap-4 rounded-2xl border border-[#d6c2cb] bg-white p-6 sm:grid-cols-2"
        >
          <div>
            <label className="block text-xs font-semibold text-[#210917]">
              Marca / Empresa *
            </label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Nombre de tu marca o agencia"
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
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="marketing@marca.com"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#210917]">
              WhatsApp de contacto
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="0414-0000000"
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#210917]">
              Tipo de campaña / propuesta
            </label>
            <input
              type="text"
              value={proposal}
              onChange={(e) => setProposal(e.target.value)}
              placeholder="Lanzamiento, Reels, Cobertura de evento..."
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#a9959d] px-3.5 text-sm outline-none focus:border-[#940451]"
            />
          </div>

          {error && (
            <p role="alert" className="sm:col-span-2 text-xs font-medium text-[#940451]">
              {error}
            </p>
          )}
          {confirmation && (
            <div
              role="status"
              className="sm:col-span-2 rounded-xl border border-[#1E7E56]/30 bg-[#1E7E56]/10 p-4 text-xs text-[#1F1A1C]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2 font-semibold text-[#1E7E56]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p>
                      ¡Solicitud B2B enviada con éxito! Estado: Recibida.
                    </p>
                    <p className="mt-1 font-normal text-[#210917]">
                      Resumen: <strong>{confirmation.brand}</strong> ·{' '}
                      {confirmation.email} · {confirmation.proposal}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="rounded-full border border-[#1E7E56] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
                  >
                    Enviar otra consulta
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="rounded-full border border-[#86576d] bg-white px-3 py-1.5 text-[11px] font-medium text-[#210917] hover:bg-[#fcedef]"
                  >
                    Cerrar aviso
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <a
              href={b2bWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1E7E56] px-5 text-xs font-semibold text-[#1E7E56] hover:bg-[#1E7E56] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Escribir por WhatsApp (B2B)
            </a>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] rounded-full bg-[#210713] px-7 text-xs font-semibold text-white hover:bg-[#55213a] disabled:opacity-60"
            >
              {submitting ? 'Enviando...' : 'Enviar solicitud B2B'}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/tienda"
            className="text-xs font-semibold text-[#4e092e] underline hover:text-[#940451]"
          >
            ← Ir al catálogo de la tienda
          </Link>
        </div>
      </section>
    </div>
  );
}
