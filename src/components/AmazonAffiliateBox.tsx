"use client";

import { useEffect, useState } from "react";
import {
  AMAZON_TAG_ES,
  AMAZON_TAG_US,
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import type { ArticleProduct } from "@/lib/content";

export default function AmazonAffiliateBox({
  products,
  variant = "showcase",
  heading = "Equipamiento recomendado en Amazon",
}: {
  products: ArticleProduct[];
  variant?: "inline" | "showcase";
  heading?: string;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;
  const storeName = region === "ES" ? "Amazon.es" : "Amazon.com";

  if (variant === "inline") {
    const p = products[0];
    const url = buildAmazonUrl(p, region);
    return (
      <aside
        aria-label="Recomendación destacada en Amazon"
        className="my-8 rounded-2xl border-2 border-[#0084c7]/35 bg-gradient-to-br from-[#edf7fc] via-white to-[#f2fbe8] p-5 shadow-md sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1e2a] px-3 py-1 text-xs font-extrabold text-[#a6e35c]">
            {p.badge || "Selección Hidrata.org"}
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[var(--muted)]">
            <span>Tienda:</span>
            <button
              type="button"
              onClick={() => setRegion("ES")}
              title={`Amazon España (${AMAZON_TAG_ES})`}
              className={`cursor-pointer rounded-full px-2 py-0.5 transition ${
                region === "ES" ? "bg-[#0084c7] font-extrabold text-white" : "hover:text-[var(--slate-ink)]"
              }`}
            >
              🇪🇸 ES
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              title={`Amazon USA / LatAm (${AMAZON_TAG_US})`}
              className={`cursor-pointer rounded-full px-2 py-0.5 transition ${
                region === "US" ? "bg-[#0084c7] font-extrabold text-white" : "hover:text-[var(--slate-ink)]"
              }`}
            >
              🇺🇸 US
            </button>
          </div>
        </div>

        <h3 className="font-display text-xl font-extrabold text-[var(--slate-ink)]">{p.name}</h3>
        {p.summary && <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{p.summary}</p>}

        {p.specs && Object.keys(p.specs).length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(p.specs).slice(0, 4).map(([k, v]) => (
              <span
                key={k}
                className="rounded-lg border border-[var(--line)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--slate-ink)]"
              >
                <strong className="text-[#005f94]">{k}:</strong> {v}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <a
            href={url}
            target="_blank"
            rel="nofollow sponsored noopener noreferrer"
            className="btn btn-hydro !px-5 !py-2.5 text-sm"
            data-magnetic
          >
            Ver precio en {storeName} →
          </a>
          <span className="text-[11px] text-[var(--muted)]">
            Enlace afiliado verificado · Sin coste extra
          </span>
        </div>
      </aside>
    );
  }

  return (
    <section aria-label={heading} className="my-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="eyebrow">Análisis de modelos</span>
          <h2 className="mt-2 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
            {heading}
          </h2>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-white px-3 py-1 text-xs font-bold text-[var(--muted)] shadow-2xs">
          <span>Tienda Amazon:</span>
          <button
            type="button"
            onClick={() => setRegion("ES")}
            title={`Amazon España (${AMAZON_TAG_ES})`}
            className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
              region === "ES" ? "bg-[#0084c7] font-extrabold text-white" : "hover:text-[var(--slate-ink)]"
            }`}
          >
            🇪🇸 España
          </button>
          <button
            type="button"
            onClick={() => setRegion("US")}
            title={`Amazon USA / LatAm (${AMAZON_TAG_US})`}
            className={`cursor-pointer rounded-full px-2.5 py-1 transition ${
              region === "US" ? "bg-[#0084c7] font-extrabold text-white" : "hover:text-[var(--slate-ink)]"
            }`}
          >
            🇺🇸 USA / LatAm
          </button>
        </div>
      </div>

      <div className="grid gap-5">
        {products.map((p, idx) => {
          const url = buildAmazonUrl(p, region);
          return (
            <article
              key={`${p.name}-${idx}`}
              className="spot rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm transition hover:border-[#0084c7]/45 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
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
                </div>
                <a
                  href={url}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="btn btn-hydro !px-5 !py-2.5 text-sm"
                  data-magnetic
                >
                  Ver en {storeName} →
                </a>
              </div>

              {p.summary && (
                <p className="mt-3 text-sm leading-relaxed text-[#294052]">{p.summary}</p>
              )}

              {p.specs && Object.keys(p.specs).length > 0 && (
                <dl className="mt-4 grid gap-2 rounded-xl bg-[#f7fbfd] p-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {Object.entries(p.specs).map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">{k}</dt>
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
    </section>
  );
}
