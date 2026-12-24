import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getCategories, getPublishedByCategory } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: `Mapa del Sitio Completo | ${SITE_NAME}`,
  description:
    "Índice completo de categorías, guías técnicas, comparativas de mochilas de hidratación, chalecos de trail, filtros portátiles y herramientas de Hidrata.org.",
  alternates: {
    canonical: `${SITE_URL}/mapa-del-sitio/`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const CORE_PAGES = [
  { href: "/", label: "Inicio — Hidrata.org" },
  { href: "/calculadora-hidratacion/", label: "Calculadora de Hidratación Deportiva (L/h)" },
  { href: "/carlos-eden-lingan-borja/", label: "Propietario y Dirección Editorial — Carlos Eden Lingan Borja" },
  { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
  { href: "/contacto/", label: "Contacto" },
  { href: "/aviso-de-afiliados/", label: "Aviso de Afiliados de Amazon" },
  { href: "/aviso-legal/", label: "Aviso Legal" },
  { href: "/politica-de-privacidad/", label: "Política de Privacidad" },
  { href: "/politica-de-cookies/", label: "Política de Cookies" },
  { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
];

export default function MapaDelSitioPage() {
  const categories = getCategories();
  const sections = categories.map((cat) => ({
    cat,
    articles: getPublishedByCategory(cat.slug),
  }));
  const totalArticles = sections.reduce((acc, s) => acc + s.articles.length, 0);

  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#edf7fc] to-white py-12">
          <div className="wrap max-w-5xl">
            <Breadcrumbs items={[{ name: "Mapa del Sitio", href: "/mapa-del-sitio/" }]} />
            <span className="eyebrow mt-5">Índice Completo de Contenidos</span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[var(--slate-ink)] sm:text-5xl">
              Mapa del Sitio de {SITE_NAME}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)]">
              Acceso directo a nuestras páginas principales, herramientas y las {totalArticles} guías y comparativas
              publicadas en {categories.length} categorías especializadas de hidratación deportiva y outdoor.
            </p>
            <nav aria-label="Saltar a categoría" className="mt-6 flex flex-wrap gap-2">
              {sections.map(({ cat, articles }) => (
                <a
                  key={cat.slug}
                  href={`#cat-${cat.slug}`}
                  className="rounded-full border border-[var(--line)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--slate-ink)] transition-colors hover:border-[#0099cc] hover:text-[#0077a8]"
                >
                  {cat.name} ({articles.length})
                </a>
              ))}
            </nav>
          </div>
        </section>

        <section className="wrap max-w-5xl space-y-10 py-12">
          <div className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-[var(--slate-ink)]">
              Páginas Principales, Herramientas y Legal
            </h2>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {CORE_PAGES.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="text-sm font-medium text-[#0077a8] underline-offset-4 hover:underline"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            {sections.map(({ cat, articles }) => (
              <div
                key={cat.slug}
                id={`cat-${cat.slug}`}
                className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--line)] pb-3">
                  <h2 className="font-display text-xl font-bold text-[var(--slate-ink)]">
                    <Link href={`/${cat.slug}/`} className="hover:text-[#0077a8]">
                      {cat.name}
                    </Link>
                  </h2>
                  <Link
                    href={`/${cat.slug}/`}
                    className="text-xs font-semibold uppercase tracking-wide text-[#0077a8] hover:underline"
                  >
                    Ver categoría ({articles.length} guías) →
                  </Link>
                </div>
                <ul className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                  {articles.map((article) => (
                    <li key={article.path} className="text-sm leading-snug">
                      <Link
                        href={article.path}
                        className="text-[var(--slate-ink)] transition-colors hover:text-[#0077a8] hover:underline"
                      >
                        {article.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
