import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleDoc,
  getCategory,
  getPublishedArticles,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/content";
import { formatPageTitle, OG_DEFAULT_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateStaticParams() {
  return getPublishedArticles().map((a) => ({
    categoria: a.category,
    slug: a.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const article = getArticleDoc(categoria, slug);
  if (!article) return {};

  const published = isArticlePublished(article);
  const canonical = `${SITE_URL}${article.path}`;
  const pageTitle = formatPageTitle(article.seoTitle || article.title);
  const ogImageUrl = `${SITE_URL}${article.image?.src || OG_DEFAULT_IMAGE}`;
  const ogImageAlt = article.image?.alt || article.title;

  return {
    title: pageTitle,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonical,
      title: pageTitle,
      description: article.metaDescription,
      siteName: SITE_NAME,
      publishedTime: article.seoStatus === "vault" ? article.releaseAt : article.datePublished,
      modifiedTime: article.seoStatus === "vault" ? article.releaseAt : article.dateModified,
      images: [
        {
          url: ogImageUrl,
          width: article.image?.width || 1200,
          height: article.image?.height || 675,
          alt: ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: article.metaDescription,
      images: [ogImageUrl],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const cat = getCategory(categoria);
  const article = getArticleDoc(categoria, slug);
  if (!cat || !article) notFound();

  const published = isArticlePublished(article);
  const related = getRelatedArticles(article.path, cat.slug, 6);

  return (
    <ArticleLayout
      article={article}
      category={cat}
      related={related}
      published={published}
    />
  );
}
