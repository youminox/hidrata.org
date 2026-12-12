import "server-only";
import fs from "node:fs";
import path from "node:path";
import { PER_PAGE } from "@/lib/site";

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro: string;
  order: number;
  color: "cyan" | "blue" | "lime";
  icon: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  path: string;
  slug: string;
  category: string;
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  title: string;
  seoTitle: string;
  excerpt: string;
  image: ArticleImage | null;
  datePublished: string;
  dateModified: string;
  words: number;
  readingMinutes: number;
  primaryKeyword: string;
  file: string;
}

export interface ComparisonData {
  columns: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  query: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleDoc {
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  slug: string;
  category: string;
  path: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  datePublished: string;
  dateModified: string;
  image: ArticleImage | null;
  quickAnswer: string;
  keyPoints?: string[];
  comparison?: ComparisonData;
  products?: ArticleProduct[];
  html: string;
  toc?: { id: string; text: string }[];
  faqs?: ArticleFaq[];
  words: number;
  readingMinutes: number;
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");

let categoriesCache: Category[] | null = null;
let indexCache: ArticleIndexEntry[] | null = null;
let relatedCache: Record<string, string[]> | null = null;
const docCache = new Map<string, ArticleDoc>();

function readJsonFile<T>(absPath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(absPath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Core ISR Vault gate (server-only, $0 USD on Vercel with revalidate = 86400).
 * - Day-1 "indexed" articles (65 WP + 320 initial wave new) are always published.
 * - "vault" articles unlock automatically once todayIso >= releaseAt
 *   unless VAULT_DRIP_DISABLED === "true" or todayIso < VAULT_PAUSE_UNTIL.
 */
export function isArticlePublished(
  article: { seoStatus?: string; releaseAt?: string },
  now: Date = new Date()
): boolean {
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const todayIso = getTodayIso(now);
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

export function verifyImage(img: ArticleImage | null | undefined): ArticleImage | null {
  if (!img || !img.src) return null;
  const rel = img.src.startsWith("/") ? img.src.slice(1) : img.src;
  const abs = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(abs)) return null;
  return {
    src: img.src.startsWith("/") ? img.src : `/${img.src}`,
    alt: img.alt || "",
    width: img.width || 1200,
    height: img.height || 675,
  };
}

export function getCategories(): Category[] {
  if (categoriesCache) return categoriesCache;
  const raw = readJsonFile<Category[]>(path.join(DATA_DIR, "categories.json"), []);
  categoriesCache = raw.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  return categoriesCache;
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllIndexEntries(): ArticleIndexEntry[] {
  if (indexCache) return indexCache;
  indexCache = readJsonFile<ArticleIndexEntry[]>(path.join(DATA_DIR, "articles-index.json"), []);
  return indexCache;
}

export function getPublishedArticles(now: Date = new Date()): ArticleIndexEntry[] {
  return getAllIndexEntries().filter((a) => isArticlePublished(a, now));
}

export function getPublishedByCategory(categorySlug: string, now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter((a) => a.category === categorySlug);
}

export function getCategoryPageSlice(
  categorySlug: string,
  pageNumber: number,
  now: Date = new Date()
) {
  const all = getPublishedByCategory(categorySlug, now);
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const currentPage = Math.max(1, Math.min(pageNumber, totalPages));
  const start = (currentPage - 1) * PER_PAGE;
  return {
    items: all.slice(start, start + PER_PAGE),
    total,
    totalPages,
    currentPage,
  };
}

export function getFeaturedVisualArticles(limit = 20, now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now)
    .filter((a) => a.type === "transactional" && a.requiresImage && verifyImage(a.image))
    .slice(0, limit);
}

export function getArticleDoc(category: string, slug: string): ArticleDoc | null {
  const key = `${category}/${slug}`;
  if (docCache.has(key)) return docCache.get(key)!;
  const entry = getAllIndexEntries().find((a) => a.category === category && a.slug === slug);
  if (!entry) return null;
  const abs = path.join(ROOT, entry.file);
  if (!fs.existsSync(abs)) return null;
  const raw = readJsonFile<ArticleDoc | null>(abs, null);
  if (!raw) return null;
  raw.image = verifyImage(raw.image);
  docCache.set(key, raw);
  return raw;
}

export function getRelatedArticles(
  articlePath: string,
  categorySlug: string,
  limit = 6,
  now: Date = new Date()
): ArticleIndexEntry[] {
  if (!relatedCache) {
    relatedCache = readJsonFile<Record<string, string[]>>(path.join(DATA_DIR, "related.json"), {});
  }
  const publishedMap = new Map(getPublishedArticles(now).map((a) => [a.path, a]));
  const planned = (relatedCache[articlePath] || [])
    .map((p) => publishedMap.get(p))
    .filter((a): a is ArticleIndexEntry => Boolean(a) && a!.path !== articlePath);

  if (planned.length >= limit) return planned.slice(0, limit);

  const seen = new Set([articlePath, ...planned.map((a) => a.path)]);
  const fallback = getPublishedByCategory(categorySlug, now).filter((a) => !seen.has(a.path));
  return [...planned, ...fallback].slice(0, limit);
}

export function getSiteStats(now: Date = new Date()) {
  const all = getAllIndexEntries();
  const published = all.filter((a) => isArticlePublished(a, now));
  const wpActive = published.filter((a) => a.source === "wp").length;
  const withImage = published.filter((a) => Boolean(verifyImage(a.image))).length;
  return {
    totalInRepo: all.length,
    publishedCount: published.length,
    vaultCount: all.length - published.length,
    wpActive,
    withImage,
    categoriesCount: getCategories().length,
  };
}
