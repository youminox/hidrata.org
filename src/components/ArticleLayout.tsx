import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ReadingProgress from "@/components/ReadingProgress";
import ClientEffects from "@/components/ClientEffects";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AdSenseSlot from "@/components/AdSenseSlot";
import ArticleCard from "@/components/ArticleCard";
import OpenChatButton from "@/components/OpenChatButton";
import type { ArticleDoc, ArticleIndexEntry, Category } from "@/lib/content";
import {
  ADSENSE_SLOT_DISPLAY,
  ADSENSE_SLOT_IN_ARTICLE,
  LEGAL_OWNER,
  OG_DEFAULT_IMAGE,
  SITE_NAME,
  SITE_URL,
} from "@/lib/site";

function formatEsDate(iso: string) {
  try {
    return new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-ES", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function ArticleLayout({
  article,
  category,
  related,
  published,
}: {
  article: ArticleDoc;
  category: Category;
  related: ArticleIndexEntry[];
  published: boolean;
}) {
  const url = `${SITE_URL}${article.path}`;
  const displayDate = article.seoStatus === "vault" ? article.releaseAt : article.dateModified || article.releaseAt;
  const isTrans = article.type === "transactional";
  const hasImage = Boolean(article.image?.src);

  // Valid Spanish JSON-LD (NEVER fake AggregateRating stars)
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: article.title,
      description: article.metaDescription,
      inLanguage: "es",
      datePublished: article.seoStatus === "vault" ? article.releaseAt : article.datePublished,
      dateModified: displayDate,
      mainEntityOfPage: url,
      author: { "@id": `${SITE_URL}/#author` },
      publisher: { "@id": `${SITE_URL}/#org` },
      articleSection: category.name,
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}${hasImage && article.image ? article.image.src : OG_DEFAULT_IMAGE}`,
        width: (hasImage && article.image?.width) || 1200,
        height: (hasImage && article.image?.height) || 675,
      },
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: article.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    });
  }

  if (isTrans && article.products && article.products.length > 0) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      name: article.title,
      numberOfItems: article.products.length,
      itemListElement: article.products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: p.name,
      })),
    });
  }

  return (
    <>
      <ReadingProgress />
      <ClientEffects />
      <Header />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": graph }} />

      <main className="pt-[68px]">
        {/* Header Variant 1 (With Verified <100KB Photo) vs Variant 2 (Clean Editorial Typographic Header) */}
        <section className="relative overflow-hidden border-b border-[var(--line)] bg-gradient-to-b from-[#edf7fc] via-[#f8fcff] to-white">
          <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full bg-[#0084c7]/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-32 top-16 h-72 w-72 rounded-full bg-[#7ac92b]/12 blur-3xl" />

          <div className="wrap relative py-10 sm:py-12">
            <Breadcrumbs
              items={[
                { name: category.name, href: `/${category.slug}/` },
                { name: article.title, href: article.path },
              ]}
            />

            {!published && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3.5 py-1 text-xs font-bold text-amber-900">
                Programado para publicación pública el {formatEsDate(article.releaseAt)} (noindex temporal)
              </div>
            )}

            <div className={`mt-6 grid items-center gap-8 ${hasImage ? "lg:grid-cols-[1.15fr_1fr]" : "max-w-4xl"}`}>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/${category.slug}/`} className="eyebrow hover:border-[#0084c7]">
                    {category.name}
                  </Link>
                  <span className="rounded-full bg-[#0e1e2a] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#a6e35c]">
                    {isTrans ? "Comparativa & Compra" : "Guía Técnica"}
                  </span>
                </div>

                <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] text-[var(--slate-ink)] sm:text-5xl">
                  {article.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-[var(--muted)] sm:text-sm">
                  <span>
                    Equipo editorial{" "}
                    <Link href="/sobre-nosotros/" className="text-[var(--slate-ink)] underline decoration-[#0084c7]/40 hover:text-[#0084c7]">
                      {SITE_NAME}
                    </Link>
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={displayDate}>Actualizado el {formatEsDate(displayDate)}</time>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingMinutes} min de lectura</span>
                </div>

                {/* Featured Snippet Answer Box */}
                <div className="mt-6 rounded-2xl border-l-4 border-[#7ac92b] bg-white p-5 shadow-[0_14px_38px_-24px_rgba(0,95,148,0.45)]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#005f94]">
                    {isTrans ? "Veredicto rápido" : "Respuesta directa"}
                  </p>
                  <p className="mt-1.5 text-base leading-relaxed text-[var(--slate-ink)]">
                    {article.quickAnswer}
                  </p>
                </div>
              </div>

              {hasImage && article.image && (
                <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-[var(--line)] bg-slate-100 shadow-xl">
                  <Image
                    src={article.image.src}
                    alt={article.image.alt || article.title}
                    width={1200}
                    height={675}
                    priority
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Main Content Grid + Sticky TOC */}
        <section className="wrap py-10 sm:py-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0">
              {/* Key Points Box */}
              {article.keyPoints && article.keyPoints.length > 0 && (
                <div className="mb-8 rounded-2xl border border-[var(--line)] bg-[#f7fbfd] p-5 sm:p-6" data-reveal>
                  <p className="font-display text-sm font-extrabold uppercase tracking-wider text-[#005f94]">
                    Puntos clave de esta guía
                  </p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {article.keyPoints.map((kp, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#1f3444]">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#7ac92b]/25 text-xs font-extrabold text-[#365314]">
                          ✓
                        </span>
                        <span>{kp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Top Comparison Table for Transactional Articles */}
              {article.comparison && article.comparison.rows.length > 0 && (
                <div className="mb-8" data-reveal>
                  <h2 className="font-display text-2xl font-extrabold text-[var(--slate-ink)]">
                    Tabla comparativa técnica rápida
                  </h2>
                  <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--line)] shadow-sm">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-[#0e1e2a] text-white">
                        <tr>
                          {article.comparison.columns.map((col, i) => (
                            <th key={i} className="px-4 py-3 font-display font-bold whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {article.comparison.rows.map((row, ri) => (
                          <tr key={ri} className={ri % 2 === 1 ? "bg-[#f8fbfd]" : "bg-white"}>
                            {row.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`border-t border-[var(--line)] px-4 py-3 ${
                                  ci === 0 ? "font-bold text-[var(--slate-ink)]" : "text-[#294052]"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Inline Amazon card early on informational guides */}
              {!isTrans && article.products && article.products.length > 0 && (
                <AmazonAffiliateBox products={[article.products[0]]} variant="inline" />
              )}

              {/* Real AdSense In-Article Unit (5970091293) in high Active-View reading zone */}
              {published && <AdSenseSlot slot={ADSENSE_SLOT_IN_ARTICLE} variant="in-article" />}

              {/* Editorial HTML Body */}
              <div
                className="prose-hidrata"
                dangerouslySetInnerHTML={{ __html: article.html }}
              />

              {/* Full Product Analysis Showcase */}
              {article.products && article.products.length > 0 && (
                <AmazonAffiliateBox
                  products={isTrans ? article.products : article.products.slice(0, 2)}
                  variant="showcase"
                  heading={
                    isTrans
                      ? "Análisis detallado y enlaces directos en Amazon"
                      : "Accesorios y equipamiento recomendado"
                  }
                />
              )}

              {/* Real AdSense Responsive Display Unit (5366266691) before FAQs */}
              {published && <AdSenseSlot slot={ADSENSE_SLOT_DISPLAY} variant="display" />}

              {/* Collapsible FAQs */}
              {article.faqs && article.faqs.length > 0 && (
                <section id="preguntas-frecuentes" className="my-10" data-reveal>
                  <span className="eyebrow">Dudas frecuentes</span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                    Preguntas frecuentes
                  </h2>
                  <div className="mt-4 space-y-3">
                    {article.faqs.map((faq, idx) => (
                      <details
                        key={idx}
                        open={idx === 0}
                        className="group rounded-2xl border border-[var(--line)] bg-white p-5 shadow-2xs"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-extrabold text-[var(--slate-ink)]">
                          <span>{faq.q}</span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf7fc] text-[#005f94] transition group-open:rotate-45">
                            +
                          </span>
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-[#294052]">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              {/* E-E-A-T Authorship & Transparency Box */}
              <aside className="mt-10 rounded-2xl border border-[var(--line)] bg-[#f7fbfd] p-5 sm:p-6">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#005f94]">
                  Metodología Editorial &amp; Transparencia · {SITE_NAME}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#294052]">
                  Artículo revisado por el equipo técnico de equipamiento outdoor e hidratación deportiva de{" "}
                  <strong>{SITE_NAME}</strong> (titular: <strong>{LEGAL_OWNER}</strong>). Contrastamos especificaciones
                  de materiales TPU/PEVA libres de BPA, pesos reales, caudales de válvula y ergonomía en ruta.
                  Las recomendaciones de electrolitos e ingesta hídrica son orientativas y no sustituyen el criterio de un profesional de salud.{" "}
                  <Link href="/sobre-nosotros/" className="font-bold text-[#005f94] underline">
                    Ver metodología completa
                  </Link>{" "}
                  ·{" "}
                  <Link href="/aviso-de-afiliados/" className="font-bold text-[#005f94] underline">
                    Política de afiliados
                  </Link>
                  .
                </p>
              </aside>
            </div>

            {/* Sticky Sidebar TOC & Quick Tools */}
            <aside className="hidden lg:block">
              <div className="sticky top-[88px] space-y-5">
                {article.toc && article.toc.length > 0 && (
                  <div className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-2xs">
                    <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#005f94]">
                      Índice de contenidos
                    </p>
                    <ul className="mt-3 space-y-2 text-xs font-semibold text-[#294052]">
                      {article.toc.map((item) => (
                        <li key={item.id}>
                          <a href={`#${item.id}`} className="block py-0.5 transition hover:text-[#0084c7]">
                            {item.text}
                          </a>
                        </li>
                      ))}
                      {article.faqs && article.faqs.length > 0 && (
                        <li>
                          <a href="#preguntas-frecuentes" className="block py-0.5 transition hover:text-[#0084c7]">
                            Preguntas frecuentes
                          </a>
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                <div className="rounded-2xl bg-gradient-to-br from-[#0e1e2a] to-[#005f94] p-5 text-white shadow-lg">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#a6e35c]">
                    Herramienta gratuita
                  </p>
                  <h3 className="mt-1 font-display text-lg font-extrabold">
                    ¿Cuántos litros necesitas?
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-white/80">
                    Calcula tu ingesta exacta en ml/h, sodio y si te conviene 1.5L, 2L, 3L o chaleco trail.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <Link href="/calculadora-hidratacion/" className="btn btn-lime !py-2.5 text-xs">
                      Abrir Calculadora →
                    </Link>
                    <OpenChatButton label="Preguntar al Asesor IA" className="btn btn-ghost !py-2.5 text-xs" />
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Temporally-Safe Related Articles */}
          {related.length > 0 && (
            <section className="mt-14 border-t border-[var(--line)] pt-12">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">Sigue explorando</span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                    Guías relacionadas en {category.name}
                  </h2>
                </div>
                <Link href={`/${category.slug}/`} className="text-sm font-bold text-[#005f94] hover:underline">
                  Ver todo en {category.name} →
                </Link>
              </div>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((r) => (
                  <ArticleCard key={r.path} article={r} categoryName={category.name} />
                ))}
              </div>
            </section>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
