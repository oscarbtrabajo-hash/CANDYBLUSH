import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, HelpCircle } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { GUIDE_ARTICLES, STORE_FAQS } from '../data/guides';

import { ASSET_MAP } from '../data/publicAssets';

const GUIDE_COVERS = [
  ASSET_MAP.caseCosmetica,
  ASSET_MAP.caseCursos,
  ASSET_MAP.caseAlianzas,
  ASSET_MAP.academiaCard,
];

export function GuidesPage() {
  const { slug } = useParams<{ slug?: string }>();

  if (slug) {
    const article = GUIDE_ARTICLES.find((a) => a.slug === slug);
    if (!article) {
      return (
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <SeoHead
            title="Guía no encontrada | CandyBlush"
            description="Artículo educativo no encontrado."
            noIndex
          />
          <h1 className="font-serif text-3xl font-bold text-[#1F1A1C]">
            Guía no encontrada
          </h1>
          <Link
            to="/guias"
            className="mt-5 inline-block rounded-full bg-[#8B263E] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Ver todas las guías
          </Link>
        </div>
      );
    }

    return (
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <SeoHead
          title={article.seoTitle}
          description={article.metaDescription}
          canonicalPath={`/guias/${article.slug}`}
          jsonLd={{
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: article.title,
            description: article.metaDescription,
            datePublished: article.publishedAt,
            author: {
              '@type': 'Person',
              name: 'Dalinda Guzmán',
            },
          }}
        />

        <Breadcrumbs
          items={[
            { label: 'Inicio', to: '/' },
            { label: 'Guías SEO', to: '/guias' },
            { label: article.category },
          ]}
        />

        <header className="border-b border-[#eadcdf] pb-6">
          <span className="inline-block rounded-full bg-[#F3E2E4] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8B263E]">
            {article.category} · {article.readTime}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#1F1A1C] sm:text-5xl">
            {article.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6B5E62]">
            {article.excerpt}
          </p>
        </header>

        <div className="mt-8 rounded-3xl border border-[#e3cbd0] bg-[#F3E2E4]/65 p-6">
          <h2 className="font-serif text-2xl font-bold text-[#8B263E]">
            Puntos clave para piel latina
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#1F1A1C]">
            {article.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1E7E56]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 space-y-8">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-2xl font-bold text-[#1F1A1C] sm:text-3xl">
                {section.heading}
              </h2>
              <div className="mt-3 space-y-3 text-base leading-relaxed text-[#6B5E62]">
                {section.body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#8B263E] p-7 text-white">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#F3E2E4]">
              Recomendación de Dalinda Guzmán
            </span>
            <p className="mt-1 font-serif text-2xl font-bold">
              Lleva esta rutina a tu piel hoy
            </p>
          </div>
          <Link
            to={`/producto/${article.recommendedProductSlug}`}
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#8B263E] hover:bg-[#F3E2E4]"
          >
            {article.recommendedProductLabel} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          <Link
            to="/guias"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B263E] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Volver a todas las guías
          </Link>
        </div>
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Guías SEO de Skincare Coreano para Piel Latina | CandyBlush"
        description="Aprende con Dalinda Guzmán a adaptar el K-Beauty al clima de Venezuela, tratar manchas en piel latina y comprar a tasa BCV con envíos MRW/Zoom."
        canonicalPath="/guias"
      />

      <Breadcrumbs
        items={[{ label: 'Inicio', to: '/' }, { label: 'Guías SEO & FAQ' }]}
      />

      <header className="max-w-3xl border-b border-[#eadcdf] pb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#8B263E]">
          <BookOpen className="h-4 w-4" /> Centro Educativo SEO · Dalinda Guzmán
        </span>
        <h1 className="mt-2 font-serif text-4xl font-bold text-[#1F1A1C] sm:text-5xl">
          Guías de Skincare Coreano y Preguntas Frecuentes
        </h1>
        <p className="mt-3 text-base text-[#6B5E62]">
          Contenido técnico pensado para piel latina en clima venezolano, compras
          seguras a tasa oficial BCV y formación en Academia CandyBlush.
        </p>
      </header>

      <section className="mt-10 grid gap-6 md:grid-cols-2">
        {GUIDE_ARTICLES.map((art, idx) => (
          <article
            key={art.slug}
            className="flex flex-col justify-between rounded-3xl border border-[#eadcdf] bg-white p-7 shadow-2xs transition-all duration-300 ease-out hover:border-[#8B263E]/40"
          >
            <div>
              <div className="mb-4 aspect-[16/9] overflow-hidden rounded-2xl bg-[#FAF7F5]">
                <SafeImage
                  src={GUIDE_COVERS[idx % GUIDE_COVERS.length]}
                  alt={art.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#8B263E]">
                <span>{art.category}</span>
                <span className="text-[#6B5E62]">{art.readTime}</span>
              </div>
              <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-[#1F1A1C]">
                <Link to={`/guias/${art.slug}`} className="hover:text-[#8B263E]">
                  {art.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#6B5E62]">
                {art.excerpt}
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#f3eaec] pt-4">
              <Link
                to={`/guias/${art.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8B263E] hover:underline"
              >
                Leer guía completa <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={`/producto/${art.recommendedProductSlug}`}
                className="text-xs font-medium text-[#8B263E] hover:underline"
              >
                Ver producto →
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-16 rounded-3xl border border-[#eadcdf] bg-[#F3E2E4]/55 p-8">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#8B263E]" />
          <h2 className="font-serif text-3xl font-bold text-[#1F1A1C]">
            Preguntas Frecuentes (MRW/Zoom, Clima Tropical, Certificados y BCV)
          </h2>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {STORE_FAQS.map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#eadcdf] bg-white p-5"
            >
              <h3 className="font-serif text-xl font-bold text-[#1F1A1C]">
                {faq.q}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5E62]">
                {faq.a}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
