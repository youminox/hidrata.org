import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientEffects from "@/components/ClientEffects";
import ReadingProgress from "@/components/ReadingProgress";
import SplitHeading from "@/components/SplitHeading";
import OpenChatButton from "@/components/OpenChatButton";
import ArticleCard from "@/components/ArticleCard";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import HydrationCalculator from "@/components/home/HydrationCalculator";
import { JsonLd } from "@/components/Breadcrumbs";
import { HOME_STAR_PRODUCTS } from "@/lib/amazon";
import {
  getCategories,
  getFeaturedVisualArticles,
  getPublishedByCategory,
  getSiteStats,
} from "@/lib/content";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Hidrata.org — Mochilas de Hidratación, Chalecos Trail, Bolsas TPU y Filtros",
  description: SITE_TAGLINE,
  alternates: { canonical: `${SITE_URL}/` },
};

const HOME_FAQS = [
  {
    q: "¿Qué capacidad de mochila de hidratación conviene elegir: 1.5L, 2L o 3L?",
    a: "Para salidas rápidas de 1 a 2 horas basta con 1.5L o dos soft flasks de 500 ml. Para la mayoría de rutas de senderismo, MTB o trail de 2 a 4 horas, 2L es el punto más equilibrado. En jornadas sin fuentes, calor por encima de 28 °C o trabajos de campo elige 3L.",
  },
  {
    q: "¿Cómo quitar el sabor a plástico de una bolsa de hidratación nueva?",
    a: "Llena el depósito con agua tibia, dos cucharadas de bicarbonato sódico y el zumo de medio limón; deja actuar 2 horas, pasa líquido por la manguera presionando la boquilla, aclara con abundante agua fría y sécala completamente abierta.",
  },
  {
    q: "¿Chaleco de trail running o mochila de hidratación clásica?",
    a: "Si corres por montaña o asfalto, un chaleco con soft flasks delanteros evita rebotes y te permite ver cuánta agua queda. Si haces MTB, senderismo técnico o necesitas llevar más de 10 litros de carga y herramientas, una mochila con depósito dorsal es más estable y versátil.",
  },
  {
    q: "¿Cómo evitar que salga moho negro dentro del tubo y la bolsa de agua?",
    a: "Usa preferiblemente agua pura en el reservorio, sopla aire por la boquilla al terminar la ruta para vaciar la manguera, cuelga la bolsa boca abajo con una percha separadora en un sitio ventilado y, si entrenas cada semana, guarda la bolsa vacía en el congelador.",
  },
];

export default function HomePage() {
  const categories = getCategories();
  const stats = getSiteStats();
  const featuredVisual = getFeaturedVisualArticles(20);
  const maintenanceGuides = getPublishedByCategory("usos").slice(0, 6);
  const sportGuides = getPublishedByCategory("actividades").slice(0, 6);

  return (
    <>
      <ReadingProgress />
      <ClientEffects />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: HOME_FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />

      <main className="pt-[68px]">
        {/* Hero Section (prunex1.com dark alpine contrast + kinetic accents) */}
        <section className="relative overflow-hidden bg-[#08131c] py-16 text-white sm:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#0084c7]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-24 h-[380px] w-[380px] rounded-full bg-[#7ac92b]/18 blur-3xl" />

          <div className="wrap relative grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#a6e35c]">
                Guía Técnica Independiente · Outdoor &amp; Resistencia
              </span>
              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl">
                Hidratación sin límites para{" "}
                <span className="bg-gradient-to-r from-[#38bdf8] via-[#7dd3fc] to-[#a6e35c] bg-clip-text text-transparent">
                  trail, MTB y montaña
                </span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
                Comparamos mochilas de hidratación, chalecos de trail running, depósitos TPU libres de BPA,
                soft flasks, riñoneras MTB y filtros potabilizadores con criterios de ingeniería real:
                litros útiles, peso en gramos, caudal de válvula y mantenimiento sin moho.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#galeria-destacada" className="btn btn-lime" data-magnetic>
                  Ver comparativas top →
                </a>
                <a href="#calculadora" className="btn btn-ghost" data-magnetic>
                  Calcular tus litros (L/h)
                </a>
                <OpenChatButton label="Consultar al Asesor IA" className="btn btn-hydro" />
              </div>

              <div className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#a6e35c] sm:text-3xl">
                    {stats.publishedCount}+
                  </p>
                  <p className="text-xs text-white/65">Guías técnicas activas</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    {stats.categoriesCount}
                  </p>
                  <p className="text-xs text-white/65">Silos especializados</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-extrabold text-[#38bdf8] sm:text-3xl">
                    100%
                  </p>
                  <p className="text-xs text-white/65">Enfoque TPU sin BPA</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-white/15 bg-white/6 p-6 backdrop-blur-xl">
              <p className="font-display text-xs font-bold uppercase tracking-wider text-[#a6e35c]">
                Accesos rápidos más buscados
              </p>
              <div className="mt-4 space-y-2.5">
                {[
                  { t: "Cómo reparar una mochila de hidratación", h: "/usos/como-reparar-una-mochila-de-hidratacion/", tag: "Reparación" },
                  { t: "Quitar el sabor a plástico del CamelBak y bolsa", h: "/usos/como-eliminar-el-sabor-plastico-de-la-bolsa-de-hidratacion/", tag: "Limpieza" },
                  { t: "Mejores mochilas de hidratación para trekking", h: "/actividades/mochilas-de-hidratacion-para-trekking/", tag: "Top Trekking" },
                  { t: "Mejores mochilas para campamentos y acampada", h: "/actividades/mochilas-de-hidratacion-para-campamentos/", tag: "Acampada 3L" },
                  { t: "Qué llevar en una mochila de hidratación", h: "/guias/que-llevar-en-una-mochila-de-hidratacion/", tag: "Checklist" },
                  { t: "Cómo secar y colgar la mochila sin moho", h: "/usos/como-secar-una-mochila-de-hidratacion/", tag: "Higiene" },
                ].map((item) => (
                  <Link
                    key={item.h}
                    href={item.h}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-[#7ac92b]/60 hover:bg-white/10"
                  >
                    <span>{item.t}</span>
                    <span className="shrink-0 rounded-full bg-[#0084c7]/35 px-2.5 py-0.5 text-[11px] font-bold text-[#bae6fd]">
                      {item.tag}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Mandatory Home Featured Gallery: Strictly Fed by Verified Real Photos (<100 KB .webp) */}
        {featuredVisual.length > 0 && (
          <section id="galeria-destacada" className="border-b border-[var(--line)] bg-[#f7fbfd] py-16">
            <div className="wrap">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="eyebrow">Selección visual destacada · {featuredVisual.length} comparativas</span>
                  <SplitHeading className="mt-2 font-display text-3xl font-extrabold text-[var(--slate-ink)] sm:text-4xl">
                    Comparativas clave de equipamiento outdoor
                  </SplitHeading>
                </div>
                <Link href="/resenas/" className="text-sm font-bold text-[#005f94] hover:underline">
                  Ver todas las reseñas →
                </Link>
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
                {featuredVisual.map((art) => (
                  <Link
                    key={art.path}
                    href={art.path}
                    className="spot group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm transition hover:-translate-y-1 hover:border-[#0084c7]/60 hover:shadow-xl"
                  >
                    {art.image && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={art.image.src}
                          alt={art.image.alt || art.title}
                          width={1200}
                          height={675}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0084c7]">
                        {art.category.replace(/-/g, " ")}
                      </span>
                      <h3 className="mt-1.5 font-display text-base font-extrabold leading-snug text-[var(--slate-ink)] group-hover:text-[#0084c7]">
                        {art.title}
                      </h3>
                      <span className="mt-auto pt-3 text-xs font-bold text-[#005f94]">
                        Ver análisis completo →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Interactive Hydration Calculator */}
        <section id="calculadora" className="wrap py-16" data-reveal>
          <HydrationCalculator />
        </section>

        {/* Flagship Insulated Bottles & Filters Showcase (Amazon Creators API ES) */}
        <section className="wrap pb-8">
          <AmazonAffiliateBox
            variant="showcase"
            products={HOME_STAR_PRODUCTS}
            heading="Botellas térmicas y filtros estrella en Amazon"
          />
        </section>

        {/* 12 Indexable Silo Hubs Grid */}
        <section className="border-y border-[var(--line)] bg-[#f7fbfd] py-16">
          <div className="wrap">
            <span className="eyebrow">Arquitectura de 12 hubs especializados</span>
            <SplitHeading className="mt-2 font-display text-3xl font-extrabold text-[var(--slate-ink)] sm:text-4xl">
              Explora todo el ecosistema de hidratación deportiva
            </SplitHeading>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
              {categories.map((cat) => {
                const count = getPublishedByCategory(cat.slug).length;
                return (
                  <Link
                    key={cat.slug}
                    href={`/${cat.slug}/`}
                    className="spot group flex flex-col rounded-2xl border border-[var(--line)] bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0084c7]/55 hover:shadow-lg"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#edf7fc] px-3 py-1 text-xs font-extrabold text-[#005f94]">
                        {count} guías activas
                      </span>
                      <span className="text-xs font-bold text-[#7ac92b] transition group-hover:translate-x-1">
                        Explorar →
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-extrabold text-[var(--slate-ink)] group-hover:text-[#0084c7]">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{cat.short}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Top Sport & Maintenance Pillar Guides */}
        <section className="wrap py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Mantenimiento &amp; Higiene</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[var(--slate-ink)]">
                Guías esenciales de limpieza, secado y reparación
              </h2>
            </div>
            <Link href="/usos/" className="text-sm font-bold text-[#005f94] hover:underline">
              Ver todas las guías de limpieza →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
            {maintenanceGuides.map((a) => (
              <ArticleCard key={a.path} article={a} categoryName="Limpieza y Mantenimiento" />
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="eyebrow">Mochilas por actividad</span>
              <h2 className="mt-2 font-display text-3xl font-extrabold text-[var(--slate-ink)]">
                Comparativas por deporte y entorno
              </h2>
            </div>
            <Link href="/actividades/" className="text-sm font-bold text-[#005f94] hover:underline">
              Ver todos los deportes →
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
            {sportGuides.map((a) => (
              <ArticleCard key={a.path} article={a} categoryName="Mochilas por Deporte" />
            ))}
          </div>

          {/* Direct 1-click internal links to Top GSC Striking-Distance Pillar Guides */}
          <div className="mt-14 rounded-3xl border border-[var(--line)] bg-[#f7fbfd] p-6 sm:p-8" data-reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow">Guías más consultadas</span>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                  Manuales y comparativas imprescindibles
                </h2>
              </div>
              <Link href="/guias/" className="text-sm font-bold text-[#005f94] hover:underline">
                Explorar todas las guías →
              </Link>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { title: "Mochilas de hidratación para deportes extremos", href: "/actividades/mochilas-de-hidratacion-para-deportes-extremos/", badge: "Deportes extremos" },
                { title: "Mochilas y chalecos para trail running", href: "/actividades/mochilas-de-hidratacion-para-trail-running/", badge: "Trail Running" },
                { title: "Cómo limpiar y lavar una bolsa de hidratación", href: "/usos/como-limpiar-la-bolsa-de-hidratacion/", badge: "Limpieza" },
                { title: "Mochila de hidratación KUYOU 2L: análisis", href: "/resenas/mochila-hidratacion-kuyou/", badge: "Reseña" },
                { title: "Mubasel Gear Hydration Backpack 2L: test térmico", href: "/resenas/mochila-hidratacion-mubasel-gear/", badge: "Reseña" },
                { title: "Mochilas de hidratación para caza (2L y 3L)", href: "/actividades/mochilas-de-hidratacion-para-caza/", badge: "Caza y campo" },
                { title: "Mochilas de hidratación para emergencias 72h", href: "/actividades/mochilas-de-hidratacion-para-emergencias/", badge: "Emergencias" },
                { title: "Mochila vs. riñonera de hidratación", href: "/rinoneras-y-cinturones/mochila-vs-rinonera-de-hidratacion/", badge: "Comparativa" },
                { title: "Evitar fugas y derrames en tu mochila", href: "/usos/tips-para-evitar-derrames-en-la-mochila-de-hidratacion/", badge: "Fugas" },
                { title: "Historia y evolución de las mochilas de hidratación", href: "/guias/historia-mochilas-de-hidratacion/", badge: "Historia" },
                { title: "Mejores mochilas de hidratación MTB sin rebote", href: "/ciclismo-mtb/mochilas-de-hidratacion-mtb/", badge: "MTB" },
                { title: "Calculadora de hidratación y litros por hora", href: "/calculadora-hidratacion/", badge: "Herramienta" },
              ].map((g) => (
                <Link
                  key={g.href}
                  href={g.href}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-white px-4 py-3 text-sm font-bold text-[var(--slate-ink)] transition hover:border-[#0084c7] hover:text-[#0084c7]"
                >
                  <span>{g.title}</span>
                  <span className="shrink-0 rounded-full bg-[#edf7fc] px-2.5 py-0.5 text-[11px] font-extrabold text-[#005f94]">
                    {g.badge}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Home FAQ */}
        <section className="border-t border-[var(--line)] bg-[#f7fbfd] py-16">
          <div className="wrap max-w-4xl">
            <span className="eyebrow">Preguntas frecuentes</span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[var(--slate-ink)]">
              Dudas habituales sobre mochilas y sistemas de hidratación
            </h2>
            <div className="mt-6 space-y-3">
              {HOME_FAQS.map((f, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group rounded-2xl border border-[var(--line)] bg-white p-5 shadow-2xs"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-extrabold text-[var(--slate-ink)]">
                    <span>{f.q}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#edf7fc] text-[#005f94] transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-[#294052]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
