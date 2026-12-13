import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import ClientEffects from "@/components/ClientEffects";
import { getCategory, getCategoryPageSlice } from "@/lib/content";
import { formatPageTitle, OG_DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}): Promise<Metadata> {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const num = parseInt(page, 10);
  if (!cat || !Number.isFinite(num) || num < 2) return {};
  const url = `${SITE_URL}/${cat.slug}/page/${num}/`;
  const pageTitle = formatPageTitle(`${cat.name} — Página ${num}`);
  const ogImageUrl = `${SITE_URL}${OG_DEFAULT_IMAGE}`;
  return {
    title: pageTitle,
    description: `${cat.intro} (Página ${num})`,
    alternates: { canonical: url },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: "es_ES",
      url,
      siteName: SITE_NAME,
      title: pageTitle,
      description: `${cat.intro} (Página ${num})`,
      images: [{ url: ogImageUrl, width: 1200, height: 675, alt: cat.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: `${cat.intro} (Página ${num})`,
      images: [ogImageUrl],
    },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}) {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const num = parseInt(page, 10);
  if (!cat || !Number.isFinite(num) || num < 1) notFound();
  if (num === 1) redirect(`/${cat.slug}/`);

  const { items, total, totalPages, currentPage } = getCategoryPageSlice(cat.slug, num);
  if (num > totalPages) notFound();

  return (
    <>
      <ClientEffects />
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#edf7fc] to-white py-12">
          <div className="wrap">
            <Breadcrumbs
              items={[
                { name: cat.name, href: `/${cat.slug}/` },
                { name: `Página ${currentPage}`, href: `/${cat.slug}/page/${currentPage}/` },
              ]}
            />
            <span className="eyebrow mt-5">
              Página {currentPage} de {totalPages} · {total} guías activas
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[var(--slate-ink)] sm:text-5xl">
              {cat.name} (Página {currentPage})
            </h1>
          </div>
        </section>

        <section className="wrap py-12">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((art) => (
              <ArticleCard key={art.path} article={art} categoryName={cat.name} />
            ))}
          </div>
          <Pagination
            basePath={`/${cat.slug}/`}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
