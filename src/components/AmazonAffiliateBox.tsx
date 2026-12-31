"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonTimestampEs,
  normalizeAsin,
  type AmazonBundleResponse,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/content";

type BoxVariant = "inline" | "showcase" | "verdict" | "vs";
type ViewMode = "cards" | "table";

interface ResolvedProductState {
  liveItem: AmazonLiveItem | null;
  searchResults: AmazonLiveItem[];
  resolvedAsin: string;
  queryKey: string;
}

function getQueryForES(p: ArticleProduct): string {
  return String(p.queryES || p.query || p.name || "").trim();
}

export default function AmazonAffiliateBox({
  products,
  variant = "showcase",
  heading = "Equipamiento recomendado en Amazon",
}: {
  products: ArticleProduct[];
  variant?: BoxVariant;
  heading?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [variationsByAsin, setVariationsByAsin] = useState<
    Record<string, { dimensions: string[]; variations: AmazonVariation[] }>
  >({});
  const [selectedVariationByIndex, setSelectedVariationByIndex] = useState<
    Record<number, string>
  >({});
  const [extraAlternatives, setExtraAlternatives] = useState<
    Record<string, AmazonLiveItem[]>
  >({});
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const productsKey = useMemo(
    () =>
      (products || [])
        .map((p) => `${p.asinES || ""}|${getQueryForES(p)}`)
        .join("||"),
    [products]
  );

  // Fetch live ES bundle (GetItems + up to 6 SearchItems + GetVariations)
  useEffect(() => {
    if (region !== "ES" || !products || products.length === 0) return;

    let cancelled = false;
    const asins: string[] = [];
    const searchQueries: string[] = [];

    for (const p of products) {
      const asin = normalizeAsin(p.asinES);
      if (asin) {
        asins.push(asin);
      } else {
        const q = getQueryForES(p);
        if (q && !searchQueries.includes(q) && searchQueries.length < 6) {
          searchQueries.push(q);
        }
      }
    }

    const firstAsin = asins[0] || "";

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: firstAsin || undefined,
      country: "ES",
      partnerTag: AMAZON_TAG_ES,
    }).then((res) => {
      if (cancelled) return;
      setBundle(res);
      if (firstAsin && res.variations.length > 1) {
        setVariationsByAsin((prev) => ({
          ...prev,
          [firstAsin]: {
            dimensions: res.dimensions,
            variations: res.variations,
          },
        }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, productsKey, products]);

  // Resolve each product against the ES bundle
  const resolvedList: ResolvedProductState[] = useMemo(() => {
    return (products || []).map((p) => {
      const asin = normalizeAsin(p.asinES);
      const queryKey = getQueryForES(p);
      if (region !== "ES" || !bundle || !bundle.live) {
        return { liveItem: null, searchResults: [], resolvedAsin: asin, queryKey };
      }
      if (asin && bundle.items[asin]) {
        return {
          liveItem: bundle.items[asin],
          searchResults: bundle.searches[queryKey] || [],
          resolvedAsin: asin,
          queryKey,
        };
      }
      const searchHits = bundle.searches[queryKey] || [];
      const best =
        searchHits.find((item) => item.in_stock && !item.is_out_of_stock) ||
        searchHits[0] ||
        null;
      return {
        liveItem: best,
        searchResults: searchHits,
        resolvedAsin: best?.asin || asin,
        queryKey,
      };
    });
  }, [products, bundle, region]);

  // Auto-load GetVariations for resolved ASINs (up to first 3 products) in ES live mode
  useEffect(() => {
    if (region !== "ES" || !bundle?.live) return;
    let cancelled = false;

    const targetAsins = Array.from(
      new Set(
        resolvedList
          .slice(0, 3)
          .map((r) => r.resolvedAsin)
          .filter((a) => Boolean(a) && !variationsByAsin[a])
      )
    );

    if (targetAsins.length === 0) return;

    Promise.all(targetAsins.map((asin) => fetchAmazonVariations(asin, AMAZON_TAG_ES))).then(
      (results) => {
        if (cancelled) return;
        setVariationsByAsin((prev) => {
          const next = { ...prev };
          for (const vRes of results) {
            if (vRes.asin && vRes.variations.length > 0) {
              next[vRes.asin] = {
                dimensions: vRes.dimensions,
                variations: vRes.variations,
              };
            }
          }
          return next;
        });
      }
    );

    return () => {
      cancelled = true;
    };
  }, [region, bundle?.live, resolvedList, variationsByAsin]);

  // Auto-load SearchItems alternatives when a resolved ES item is out of stock
  useEffect(() => {
    if (region !== "ES" || !bundle?.live) return;
    let cancelled = false;

    const queriesNeedingAlts: string[] = [];
    for (const r of resolvedList) {
      if (r.liveItem?.is_out_of_stock) {
        const alreadyInBundle = r.searchResults.some(
          (item) => item.in_stock && !item.is_out_of_stock && item.asin !== r.liveItem?.asin
        );
        if (!alreadyInBundle && r.queryKey && !extraAlternatives[r.queryKey]) {
          queriesNeedingAlts.push(r.queryKey);
        }
      }
    }

    if (queriesNeedingAlts.length === 0) return;

    Promise.all(
      queriesNeedingAlts.slice(0, 3).map(async (q) => ({
        q,
        res: await fetchAmazonSearch(q, 4, AMAZON_TAG_ES),
      }))
    ).then((entries) => {
      if (cancelled) return;
      setExtraAlternatives((prev) => {
        const next = { ...prev };
        for (const { q, res } of entries) {
          next[q] = res.results.filter((it) => it.in_stock && !it.is_out_of_stock);
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [region, bundle?.live, resolvedList, extraAlternatives]);

  if (!products || products.length === 0) return null;

  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";
  const canToggleTable =
    variant === "showcase" || variant === "verdict" || variant === "vs" || products.length > 1;

  const markImageFailed = (url: string) => {
    setFailedImages((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  };

  // Compute latest legal timestamp across live ES items
  const latestFetchedAt = useMemo(() => {
    if (region !== "ES" || !bundle?.live) return "";
    let latest = "";
    for (const r of resolvedList) {
      if (r.liveItem?.fetched_at && r.liveItem.fetched_at > latest) {
        latest = r.liveItem.fetched_at;
      }
    }
    return formatAmazonTimestampEs(latest);
  }, [region, bundle?.live, resolvedList]);

  // Helper to resolve effective display data for card i (respecting active variation & strict ES-only live pricing)
  const getEffectiveDisplay = (p: ArticleProduct, idx: number) => {
    const resolved = resolvedList[idx];
    const baseItem = region === "ES" && bundle?.live ? resolved?.liveItem : null;
    const varBundle =
      region === "ES" && resolved?.resolvedAsin
        ? variationsByAsin[resolved.resolvedAsin]
        : undefined;
    const variations =
      varBundle && varBundle.variations.length > 1 ? varBundle.variations : [];
    const dimensions = varBundle?.dimensions || [];
    const selectedVarAsin = selectedVariationByIndex[idx];
    const activeVariation = selectedVarAsin
      ? variations.find((v) => v.asin === selectedVarAsin) || null
      : null;

    const isLiveES = region === "ES" && Boolean(bundle?.live) && Boolean(activeVariation || baseItem);

    const priceDisplay = isLiveES
      ? activeVariation?.price_display || baseItem?.price_display || null
      : null;
    const listPriceDisplay = isLiveES
      ? activeVariation?.list_price_display || baseItem?.list_price_display || null
      : null;
    const savingsPercentage = isLiveES
      ? activeVariation?.savings_percentage ?? baseItem?.savings_percentage ?? null
      : null;
    const isOutOfStock = isLiveES
      ? Boolean(activeVariation ? activeVariation.is_out_of_stock : baseItem?.is_out_of_stock)
      : false;
    const inStock = isLiveES
      ? Boolean(activeVariation ? activeVariation.in_stock : baseItem?.in_stock)
      : false;

    const rawImage = isLiveES
      ? activeVariation?.image_url ||
        baseItem?.image_large_url ||
        baseItem?.image_medium_url ||
        null
      : null;
    const imageUrl = rawImage && !failedImages[rawImage] ? rawImage : null;

    const url =
      isLiveES && (activeVariation?.detail_page_url || baseItem?.detail_page_url)
        ? (activeVariation?.detail_page_url || baseItem?.detail_page_url)!
        : buildAmazonUrl(p, region);

    const currentAsin = activeVariation?.asin || baseItem?.asin || resolved?.resolvedAsin || "";
    const inStockAlternatives =
      isLiveES && isOutOfStock
        ? [
            ...(resolved?.searchResults || []),
            ...(resolved?.queryKey ? extraAlternatives[resolved.queryKey] || [] : []),
          ]
            .filter((it) => it.in_stock && !it.is_out_of_stock && it.asin !== currentAsin)
            .filter((it, i, arr) => arr.findIndex((x) => x.asin === it.asin) === i)
            .slice(0, 3)
        : [];

    const fetchedAtLabel = isLiveES && baseItem?.fetched_at ? formatAmazonTimestampEs(baseItem.fetched_at) : "";

    return {
      isLiveES,
      priceDisplay,
      listPriceDisplay,
      savingsPercentage,
      isOutOfStock,
      inStock,
      imageUrl,
      url,
      variations,
      dimensions,
      activeVariation,
      inStockAlternatives,
      fetchedAtLabel,
    };
  };

  // Collect up to 4 shared spec columns for table mode
  const tableSpecKeys = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      if (!p.specs) continue;
      for (const k of Object.keys(p.specs)) {
        counts.set(k, (counts.get(k) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([k]) => k);
  }, [products]);

  const renderStoreSwitcher = (compact = false) => (
    <div
      className={`inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white font-bold text-[var(--muted)] ${
        compact ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs shadow-2xs"
      }`}
    >
      <span>{compact ? "Tienda:" : "Tienda Amazon:"}</span>
      <button
        type="button"
        onClick={() => setRegion("ES")}
        title={`Amazon España (${AMAZON_TAG_ES})`}
        className={`cursor-pointer rounded-full transition ${
          compact ? "px-2 py-0.5" : "px-2.5 py-1"
        } ${
          region === "ES"
            ? "bg-[#0084c7] font-extrabold text-white"
            : "hover:text-[var(--slate-ink)]"
        }`}
      >
        {compact ? "🇪🇸 ES" : "🇪🇸 España"}
      </button>
      <button
        type="button"
        onClick={() => setRegion("US")}
        title={`Amazon USA / LatAm (${AMAZON_TAG_US})`}
        className={`cursor-pointer rounded-full transition ${
          compact ? "px-2 py-0.5" : "px-2.5 py-1"
        } ${
          region === "US"
            ? "bg-[#0084c7] font-extrabold text-white"
            : "hover:text-[var(--slate-ink)]"
        }`}
      >
        {compact ? "🇺🇸 US" : "🇺🇸 USA / LatAm"}
      </button>
    </div>
  );

  const renderLivePricingBlock = (d: ReturnType<typeof getEffectiveDisplay>) => {
    if (!d.isLiveES) return null;

    if (d.isOutOfStock) {
      return (
        <div className="mt-2.5 inline-flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
            ⚠ Temporalmente sin stock
          </span>
        </div>
      );
    }

    if (!d.priceDisplay) return null;

    return (
      <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
        <span className="font-display text-2xl font-extrabold text-[var(--slate-ink)]">
          {d.priceDisplay}
        </span>
        {d.listPriceDisplay && d.listPriceDisplay !== d.priceDisplay && (
          <span className="text-sm font-medium text-[var(--muted)] line-through">
            {d.listPriceDisplay}
          </span>
        )}
        {d.savingsPercentage && d.savingsPercentage > 0 && (
          <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
            -{d.savingsPercentage}%
          </span>
        )}
        {d.inStock && (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
            ✓ En stock
          </span>
        )}
      </div>
    );
  };

  const renderVariationsSelector = (
    idx: number,
    d: ReturnType<typeof getEffectiveDisplay>
  ) => {
    if (!d.isLiveES || d.variations.length <= 1) return null;
    const dimLabel =
      d.dimensions.length > 0 ? d.dimensions.join(" / ") : "Capacidad / Color";
    return (
      <div className="mt-3.5 rounded-xl border border-[var(--line)] bg-[#f8fbfd] p-3">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#005f94]">
          Opciones disponibles ({dimLabel}):
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {d.variations.slice(0, 8).map((v) => {
            const isSelected =
              (selectedVariationByIndex[idx] && selectedVariationByIndex[idx] === v.asin) ||
              (!selectedVariationByIndex[idx] && d.activeVariation?.asin === v.asin);
            return (
              <button
                key={v.asin}
                type="button"
                onClick={() =>
                  setSelectedVariationByIndex((prev) => ({ ...prev, [idx]: v.asin }))
                }
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  isSelected
                    ? "border-[#0084c7] bg-[#0084c7] text-white shadow-2xs"
                    : "border-[var(--line)] bg-white text-[var(--slate-ink)] hover:border-[#0084c7]/60"
                }`}
              >
                <span>{v.label}</span>
                {v.price_display && (
                  <span className={`ml-1.5 text-[11px] ${isSelected ? "text-white/90" : "text-[#005f94]"}`}>
                    {v.price_display}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderOutOfStockAlternatives = (d: ReturnType<typeof getEffectiveDisplay>) => {
    if (!d.isLiveES || !d.isOutOfStock) return null;
    return (
      <div className="mt-3.5 rounded-xl border border-amber-300/80 bg-amber-50/70 p-3.5">
        <p className="text-xs font-extrabold text-amber-950">
          ⚠ Temporalmente sin stock en Amazon.es
        </p>
        {d.inStockAlternatives.length > 0 ? (
          <>
            <p className="mt-1 text-[11px] font-semibold text-amber-900">
              Alternativas similares disponibles ahora en stock:
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {d.inStockAlternatives.map((alt) => {
                const altImg =
                  alt.image_medium_url || alt.image_large_url || null;
                const showAltImg = altImg && !failedImages[altImg];
                const altHref =
                  alt.detail_page_url ||
                  `https://www.amazon.es/dp/${alt.asin}?tag=${AMAZON_TAG_ES}`;
                return (
                  <a
                    key={alt.asin}
                    href={altHref}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-white p-2.5 text-left transition hover:border-[#0084c7]"
                  >
                    {showAltImg && (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-white p-1">
                        <img
                          src={altImg}
                          alt={alt.title || "Alternativa en stock"}
                          loading="lazy"
                          decoding="async"
                          onError={() => markImageFailed(altImg)}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[11px] font-bold leading-snug text-[var(--slate-ink)]">
                        {alt.title || "Alternativa disponible"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5">
                        {alt.price_display && (
                          <span className="text-xs font-extrabold text-[#005f94]">
                            {alt.price_display}
                          </span>
                        )}
                        <span className="text-[10px] font-extrabold text-emerald-700">
                          ✓ En stock
                        </span>
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </>
        ) : (
          <p className="mt-1 text-[11px] text-amber-900">
            Consulta disponibilidad actualizada o modelos equivalentes directamente en Amazon.es.
          </p>
        )}
      </div>
    );
  };

  if (variant === "inline") {
    const p = products[0];
    const d = getEffectiveDisplay(p, 0);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-[#0084c7]/35 bg-gradient-to-br from-[#edf7fc] via-white to-[#f2fbe8] p-5 shadow-md sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1e2a] px-3 py-1 text-xs font-extrabold text-[#a6e35c]">
            {p.badge || "Selección Hidrata.org"}
          </span>
          {renderStoreSwitcher(true)}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          {d.imageUrl && (
            <div className="flex h-32 w-32 shrink-0 items-center justify-center self-center rounded-2xl border border-[var(--line)] bg-white p-2.5 shadow-2xs sm:self-start">
              <img
                src={d.imageUrl}
                alt={p.name}
                loading="lazy"
                decoding="async"
                onError={() => markImageFailed(d.imageUrl!)}
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-xl font-extrabold text-[var(--slate-ink)]">
              {p.name}
            </h3>
            {renderLivePricingBlock(d)}
            {p.summary && (
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                {p.summary}
              </p>
            )}

            {p.specs && Object.keys(p.specs).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(p.specs)
                  .slice(0, 4)
                  .map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded-lg border border-[var(--line)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--slate-ink)]"
                    >
                      <strong className="text-[#005f94]">{k}:</strong> {v}
                    </span>
                  ))}
              </div>
            )}

            {renderVariationsSelector(0, d)}
            {renderOutOfStockAlternatives(d)}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <a
            href={d.url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-hydro !px-5 !py-2.5 text-sm"
            data-magnetic
          >
            {d.isLiveES && d.priceDisplay
              ? `Comprar en ${storeName} (${d.priceDisplay}) →`
              : `Ver precio en ${storeName} →`}
          </a>
          <span className="text-[11px] text-[var(--muted)]">
            {d.fetchedAtLabel
              ? `Actualizado el ${d.fetchedAtLabel} vía Amazon.es · Enlace afiliado`
              : "Enlace afiliado verificado · Sin coste extra"}
          </span>
        </div>
      </aside>
    );
  }

  const eyebrowLabel =
    variant === "verdict"
      ? "Veredicto del equipo técnico"
      : variant === "vs"
        ? "Comparativa cara a cara"
        : "Análisis de modelos";

  return (
    <section aria-label={heading} className="my-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">{eyebrowLabel}</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
            {heading}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canToggleTable && (
            <div
              role="group"
              aria-label="Modo de visualización"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white p-1 text-xs font-bold text-[var(--muted)] shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  viewMode === "cards"
                    ? "bg-[#0e1e2a] font-extrabold text-[#a6e35c]"
                    : "hover:text-[var(--slate-ink)]"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`cursor-pointer rounded-full px-3 py-1 transition ${
                  viewMode === "table"
                    ? "bg-[#0e1e2a] font-extrabold text-[#a6e35c]"
                    : "hover:text-[var(--slate-ink)]"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}
          {renderStoreSwitcher(false)}
        </div>
      </div>

      {viewMode === "table" && canToggleTable ? (
        <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-white shadow-sm">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#0e1e2a] text-white">
              <tr>
                <th className="px-4 py-3 font-display font-bold">Modelo</th>
                {tableSpecKeys.map((k) => (
                  <th
                    key={k}
                    className="whitespace-nowrap px-4 py-3 font-display font-bold"
                  >
                    {k}
                  </th>
                ))}
                <th className="whitespace-nowrap px-4 py-3 font-display font-bold">
                  {region === "ES" ? "Precio / Stock" : "Tienda"}
                </th>
                <th className="whitespace-nowrap px-4 py-3 text-right font-display font-bold">
                  Enlace
                </th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, idx) => {
                const d = getEffectiveDisplay(p, idx);
                return (
                  <tr
                    key={`${p.name}-${idx}`}
                    className={idx % 2 === 1 ? "bg-[#f8fbfd]" : "bg-white"}
                  >
                    <td className="border-t border-[var(--line)] px-4 py-3.5 align-middle">
                      <div className="flex items-center gap-3">
                        {d.imageUrl && (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-white p-1">
                            <img
                              src={d.imageUrl}
                              alt={p.name}
                              loading="lazy"
                              decoding="async"
                              onError={() => markImageFailed(d.imageUrl!)}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-[180px]">
                          <span className="inline-block rounded-full bg-[#edf7fc] px-2 py-0.5 text-[10px] font-extrabold text-[#005f94]">
                            #{idx + 1} · {p.badge || "Evaluado"}
                          </span>
                          <p className="mt-1 font-display text-sm font-extrabold text-[var(--slate-ink)]">
                            {p.name}
                          </p>
                          {p.idealFor && (
                            <p className="mt-0.5 text-[11px] font-semibold text-[#3f6212]">
                              {p.idealFor}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {tableSpecKeys.map((k) => (
                      <td
                        key={k}
                        className="border-t border-[var(--line)] px-4 py-3.5 align-middle text-xs font-medium text-[#294052]"
                      >
                        {p.specs?.[k] || "—"}
                      </td>
                    ))}

                    <td className="border-t border-[var(--line)] px-4 py-3.5 align-middle whitespace-nowrap">
                      {d.isLiveES && d.isOutOfStock ? (
                        <span className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                          Temporalmente sin stock
                        </span>
                      ) : d.isLiveES && d.priceDisplay ? (
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display text-base font-extrabold text-[var(--slate-ink)]">
                              {d.priceDisplay}
                            </span>
                            {d.listPriceDisplay && d.listPriceDisplay !== d.priceDisplay && (
                              <span className="text-xs text-[var(--muted)] line-through">
                                {d.listPriceDisplay}
                              </span>
                            )}
                            {d.savingsPercentage && d.savingsPercentage > 0 && (
                              <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                -{d.savingsPercentage}%
                              </span>
                            )}
                          </div>
                          {d.inStock && (
                            <span className="text-[11px] font-extrabold text-emerald-700">
                              ✓ En stock
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[var(--muted)]">
                          Consultar en {storeName}
                        </span>
                      )}
                    </td>

                    <td className="border-t border-[var(--line)] px-4 py-3.5 text-right align-middle whitespace-nowrap">
                      <a
                        href={d.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn btn-hydro !px-4 !py-2 text-xs"
                      >
                        Ver en {storeName} →
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className={`grid gap-5 ${
            variant === "vs" && products.length === 2 ? "lg:grid-cols-2" : ""
          }`}
        >
          {products.map((p, idx) => {
            const d = getEffectiveDisplay(p, idx);
            return (
              <article
                key={`${p.name}-${idx}`}
                className="spot rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[#0084c7]/45 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  {d.imageUrl && (
                    <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-2xl border border-[var(--line)] bg-white p-3 shadow-2xs sm:self-start">
                      <img
                        src={d.imageUrl}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                        onError={() => markImageFailed(d.imageUrl!)}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span className="inline-flex items-center rounded-full bg-[#edf7fc] px-3 py-1 text-xs font-extrabold text-[#005f94]">
                          #{idx + 1} · {p.badge || "Modelo Evaluado"}
                        </span>
                        <h3 className="mt-2 font-display text-xl font-extrabold text-[var(--slate-ink)]">
                          {p.name}
                        </h3>
                        {p.idealFor && (
                          <p className="mt-1 text-xs font-semibold text-[#3f6212]">
                            Ideal para: {p.idealFor}
                          </p>
                        )}
                        {renderLivePricingBlock(d)}
                      </div>

                      <a
                        href={d.url}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn btn-hydro !px-5 !py-2.5 text-sm"
                        data-magnetic
                      >
                        {d.isLiveES && d.priceDisplay
                          ? `Ver en ${storeName} (${d.priceDisplay}) →`
                          : `Ver en ${storeName} →`}
                      </a>
                    </div>

                    {p.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-[#294052]">
                        {p.summary}
                      </p>
                    )}

                    {renderVariationsSelector(idx, d)}
                    {renderOutOfStockAlternatives(d)}
                  </div>
                </div>

                {p.specs && Object.keys(p.specs).length > 0 && (
                  <dl className="mt-4 grid gap-2 rounded-xl bg-[#f7fbfd] p-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {Object.entries(p.specs).map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                          {k}
                        </dt>
                        <dd className="text-xs font-bold text-[var(--slate-ink)]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {(p.pros?.length || p.cons?.length) && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {p.pros && p.pros.length > 0 && (
                      <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/45 p-3.5">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                          Puntos fuertes
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-emerald-950">
                          {p.pros.map((pro, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className="font-bold text-emerald-600">✓</span>
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {p.cons && p.cons.length > 0 && (
                      <div className="rounded-xl border border-amber-200/70 bg-amber-50/45 p-3.5">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900">
                          Aspectos a considerar
                        </p>
                        <ul className="mt-2 space-y-1 text-xs text-amber-950">
                          {p.cons.map((con, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span className="font-bold text-amber-600">•</span>
                              <span>{con}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {latestFetchedAt && (
        <p className="mt-3 text-right text-[11px] text-[var(--muted)]">
          Precios y disponibilidad actualizados el {latestFetchedAt} vía Amazon.es. Los precios y
          la disponibilidad pueden variar en el momento de la compra.
        </p>
      )}
    </section>
  );
}
