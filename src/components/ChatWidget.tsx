"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import { CHAT_ENDPOINT, CHAT_SUGGESTIONS, CHAT_WELCOME } from "@/lib/chat-constants";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime?: string;
}

interface RecommendedProduct {
  id?: string;
  asin?: string | null;
  badge?: string;
  title: string;
  subtitle?: string;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  fetched_at?: string | null;
  cta_label?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
  products?: RecommendedProduct[];
  options?: string[];
}

function getVisitorId(): string {
  try {
    const key = "hidrata_visitor_id";
    let id = localStorage.getItem(key);
    if (!id) {
      id = `hid_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
      localStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "hid_anon";
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: CHAT_WELCOME, options: CHAT_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("hidrata:open-chat", handler);
    return () => window.removeEventListener("hidrata:open-chat", handler);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    const nextHistory = [...messages, { role: "user" as const, content: clean }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const detectedRegion = detectUserAmazonRegion();
      setRegion(detectedRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          message: clean,
          region: detectedRegion,
          session_id: sessionId,
          visitor_id: getVisitorId(),
          page_url: window.location.href,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "No pude procesar tu consulta ahora. Intenta de nuevo en unos segundos.",
          articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Hubo un error de conexión. Puedes intentar de nuevo o explorar nuestras guías arriba.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const trackClick = (art: RecommendedArticle) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "click",
        session_id: sessionId,
        visitor_id: getVisitorId(),
        article_slug: art.slug,
        article_title: art.title,
        category: art.category,
        target_url: art.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  };

  const trackProductClick = (prod: RecommendedProduct) => {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "click",
        session_id: sessionId,
        visitor_id: getVisitorId(),
        article_slug: prod.asin || prod.id || "chat-product",
        article_title: prod.title,
        category: "amazon-product",
        target_url: prod.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div
          role="dialog"
          aria-label="Asesor IA de Hidrata.org"
          className="flex h-[540px] w-[min(92vw,390px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#0e1e2a] to-[#005f94] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7ac92b] text-sm font-black text-[#0f2404]">
                💧
              </span>
              <div className="leading-tight">
                <p className="font-display text-sm font-extrabold">Asesor Hidrata.org</p>
                <p className="text-[11px] text-white/75">Especialista outdoor IA · {region}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold hover:bg-white/20"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f7fbfd] p-4">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px] ${
                    m.role === "user"
                      ? "bg-[#0084c7] text-white"
                      : "border border-[var(--line)] bg-white text-[var(--slate-ink)] shadow-2xs"
                  }`}
                >
                  {m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-2">
                    <p className="px-1 text-[10px] font-extrabold uppercase tracking-wider text-[#005f94]">
                      Equipamiento recomendado en Amazon.{region === "ES" ? "es" : "com"}
                    </p>
                    {m.products.map((prod, pIdx) => {
                      const imgUrl =
                        prod.image_url && !failedImages[prod.image_url]
                          ? prod.image_url
                          : null;
                      const showLiveEsPrice =
                        prod.region === "ES" &&
                        prod.live === true &&
                        Boolean(prod.price_display);
                      const storeLabel =
                        (prod.region || region) === "ES" ? "Amazon.es" : "Amazon.com";

                      return (
                        <div
                          key={`${prod.asin || prod.id || prod.title}-${pIdx}`}
                          className="rounded-xl border border-[#0084c7]/30 bg-white p-2.5 shadow-2xs transition hover:border-[#0084c7]"
                        >
                          <div className="flex items-start gap-2.5">
                            {imgUrl && (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-white p-1">
                                <img
                                  src={imgUrl}
                                  alt={prod.title}
                                  loading="lazy"
                                  decoding="async"
                                  onError={() =>
                                    setFailedImages((prev) => ({
                                      ...prev,
                                      [imgUrl]: true,
                                    }))
                                  }
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              {prod.badge && (
                                <span className="inline-block rounded-full bg-[#edf7fc] px-2 py-0.5 text-[10px] font-extrabold text-[#005f94]">
                                  {prod.badge}
                                </span>
                              )}
                              <p className="mt-1 line-clamp-2 font-display text-xs font-extrabold leading-snug text-[var(--slate-ink)]">
                                {prod.title}
                              </p>

                              {showLiveEsPrice && (
                                <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                                  <span className="font-display text-sm font-extrabold text-[var(--slate-ink)]">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="text-[11px] text-[var(--muted)] line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  {prod.savings_percentage && prod.savings_percentage > 0 && (
                                    <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                      -{prod.savings_percentage}%
                                    </span>
                                  )}
                                  {prod.is_out_of_stock ? (
                                    <span className="text-[10px] font-extrabold text-amber-800">
                                      Sin stock
                                    </span>
                                  ) : prod.in_stock ? (
                                    <span className="text-[10px] font-extrabold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  ) : null}
                                </div>
                              )}

                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod)}
                                className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#0084c7] px-3 py-1 text-[11px] font-extrabold text-white transition hover:bg-[#005f94]"
                              >
                                {prod.cta_label || `Ver en ${storeLabel}`} →
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[90%] space-y-1.5">
                    {m.articles.map((a) => (
                      <a
                        key={a.slug}
                        href={a.url}
                        onClick={() => trackClick(a)}
                        className="block rounded-xl border border-[#0084c7]/30 bg-white p-2.5 text-xs transition hover:border-[#0084c7]"
                      >
                        <p className="font-bold text-[#005f94]">{a.title}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                          {a.categoryName} · {a.readTime || "6 min"} →
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && idx === messages.length - 1 && !loading && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="cursor-pointer rounded-full border border-[#0084c7]/35 bg-white px-3 py-1 text-[11px] font-bold text-[#005f94] transition hover:bg-[#edf7fc]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-block rounded-2xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs text-[var(--muted)]">
                Analizando tu consulta…
              </div>
            )}
          </div>

          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-[var(--line)] bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre mochilas, botellas, filtros…"
              className="flex-1 rounded-full border border-[var(--line)] bg-[#f7fbfd] px-3.5 py-2 text-xs text-[var(--slate-ink)] focus:border-[#0084c7] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="cursor-pointer rounded-full bg-[#0084c7] px-4 py-2 font-display text-xs font-bold text-white transition hover:bg-[#005f94] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir Asesor de Hidratación IA"
          className="flex cursor-pointer items-center gap-2.5 rounded-full bg-[#0e1e2a] px-4 py-3 font-display text-sm font-extrabold text-white shadow-xl ring-2 ring-[#7ac92b]/70 transition hover:-translate-y-0.5 hover:bg-[#005f94]"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7ac92b] text-xs text-[#0f2404]">
            💧
          </span>
          <span>Asesor Hidratación IA</span>
        </button>
      )}
    </div>
  );
}
