import { AMAZON_TAG_ES } from "@/lib/amazon";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 10 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 6500;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: "ES" | "US";
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  reason?: string;
  results: AmazonLiveItem[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  asin: string;
  reason?: string;
  dimensions: string[];
  variations: AmazonVariation[];
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const inflightBundles = new Map<string, Promise<AmazonBundleResponse>>();

const searchCache = new Map<string, CacheEntry<AmazonSearchResponse>>();
const inflightSearches = new Map<string, Promise<AmazonSearchResponse>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const inflightVariations = new Map<string, Promise<AmazonVariationsResponse>>();

export function normalizeAsin(raw?: string | null): string {
  const clean = String(raw || "").trim().toUpperCase();
  return ASIN_RE.test(clean) ? clean : "";
}

async function postJsonWithTimeout<T>(payload: Record<string, unknown>): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Deduplicated, in-memory cached bundle client for Amazon Creators API ES:
 * supports GetItems (asins), up to 6 automatic SearchItems (search_queries),
 * and GetVariations (variation_asin) in a single round-trip.
 */
export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: "ES" | "US" = req.country === "US" ? "US" : "ES";
  const partnerTag = req.partnerTag || AMAZON_TAG_ES;

  const asins = Array.from(
    new Set((req.asins || []).map((a) => normalizeAsin(a)).filter(Boolean))
  )
    .sort()
    .slice(0, 10);

  const searchQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const variationAsin = normalizeAsin(req.variationAsin);

  const empty: AmazonBundleResponse = {
    ok: false,
    live: false,
    country,
    partner_tag: partnerTag,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  if (country !== "ES") return empty;
  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return empty;
  }

  const cacheKey = JSON.stringify({ country, partnerTag, asins, searchQueries, variationAsin });
  const now = Date.now();
  const cached = bundleCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = inflightBundles.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResponse> => {
    const raw = await postJsonWithTimeout<Partial<AmazonBundleResponse>>({
      action: "bundle",
      country,
      partner_tag: partnerTag,
      asins,
      search_queries: searchQueries,
      variation_asin: variationAsin || undefined,
    });

    const normalized: AmazonBundleResponse = {
      ok: Boolean(raw?.ok),
      live: Boolean(raw?.live),
      country,
      partner_tag: raw?.partner_tag || partnerTag,
      reason: raw?.reason,
      items: raw?.items && typeof raw.items === "object" ? raw.items : {},
      searches: raw?.searches && typeof raw.searches === "object" ? raw.searches : {},
      dimensions: Array.isArray(raw?.dimensions) ? raw.dimensions : [],
      variations: Array.isArray(raw?.variations) ? raw.variations : [],
    };

    bundleCache.set(cacheKey, {
      expiresAt: Date.now() + (normalized.live ? CACHE_TTL_MS : 2 * 60 * 1000),
      data: normalized,
    });

    // Seed variations cache if returned inside the bundle
    if (variationAsin && normalized.variations.length > 0) {
      const vKey = `${country}:${partnerTag}:${variationAsin}`;
      variationsCache.set(vKey, {
        expiresAt: Date.now() + CACHE_TTL_MS,
        data: {
          ok: true,
          live: true,
          country,
          partner_tag: normalized.partner_tag,
          asin: variationAsin,
          dimensions: normalized.dimensions,
          variations: normalized.variations,
        },
      });
    }

    return normalized;
  })().finally(() => {
    inflightBundles.delete(cacheKey);
  });

  inflightBundles.set(cacheKey, promise);
  return promise;
}

/**
 * Deduplicated SearchItems call (e.g., to fetch in-stock alternatives when an item is out of stock).
 */
export async function fetchAmazonSearch(
  keywords: string,
  limit = 4,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonSearchResponse> {
  const clean = String(keywords || "").trim().slice(0, 140);
  const clampedLimit = Math.min(Math.max(limit, 1), 6);
  const empty: AmazonSearchResponse = {
    ok: false,
    live: false,
    country: "ES",
    partner_tag: partnerTag,
    results: [],
  };
  if (!clean) return empty;

  const cacheKey = `ES:${partnerTag}:${clampedLimit}:${clean.toLowerCase()}`;
  const now = Date.now();
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = inflightSearches.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonSearchResponse> => {
    const raw = await postJsonWithTimeout<Partial<AmazonSearchResponse>>({
      action: "search",
      country: "ES",
      partner_tag: partnerTag,
      keywords: clean,
      limit: clampedLimit,
    });

    const normalized: AmazonSearchResponse = {
      ok: Boolean(raw?.ok),
      live: Boolean(raw?.live),
      country: "ES",
      partner_tag: raw?.partner_tag || partnerTag,
      reason: raw?.reason,
      results: Array.isArray(raw?.results) ? raw.results : [],
    };

    searchCache.set(cacheKey, {
      expiresAt: Date.now() + (normalized.live ? CACHE_TTL_MS : 2 * 60 * 1000),
      data: normalized,
    });

    return normalized;
  })().finally(() => {
    inflightSearches.delete(cacheKey);
  });

  inflightSearches.set(cacheKey, promise);
  return promise;
}

/**
 * Deduplicated GetVariations call for bottle capacities (ml/oz) and color options
 * (e.g., Stanley Quencher, Owala FreeSip, Hydro Flask, CamelBak).
 */
export async function fetchAmazonVariations(
  rawAsin: string,
  partnerTag = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const asin = normalizeAsin(rawAsin);
  const empty: AmazonVariationsResponse = {
    ok: false,
    live: false,
    country: "ES",
    partner_tag: partnerTag,
    asin,
    dimensions: [],
    variations: [],
  };
  if (!asin) return empty;

  const cacheKey = `ES:${partnerTag}:${asin}`;
  const now = Date.now();
  const cached = variationsCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const existing = inflightVariations.get(cacheKey);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    const raw = await postJsonWithTimeout<Partial<AmazonVariationsResponse>>({
      action: "variations",
      country: "ES",
      partner_tag: partnerTag,
      asin,
    });

    const normalized: AmazonVariationsResponse = {
      ok: Boolean(raw?.ok),
      live: Boolean(raw?.live),
      country: "ES",
      partner_tag: raw?.partner_tag || partnerTag,
      asin,
      reason: raw?.reason,
      dimensions: Array.isArray(raw?.dimensions) ? raw.dimensions : [],
      variations: Array.isArray(raw?.variations) ? raw.variations : [],
    };

    variationsCache.set(cacheKey, {
      expiresAt: Date.now() + (normalized.live ? CACHE_TTL_MS : 2 * 60 * 1000),
      data: normalized,
    });

    return normalized;
  })().finally(() => {
    inflightVariations.delete(cacheKey);
  });

  inflightVariations.set(cacheKey, promise);
  return promise;
}

export function formatAmazonTimestampEs(iso?: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}
