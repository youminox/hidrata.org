"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, CHAT_SUGGESTIONS, CHAT_WELCOME } from "@/lib/chat-constants";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime?: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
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
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: CHAT_WELCOME, options: CHAT_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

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
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "chat",
          message: clean,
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
          className="flex h-[520px] w-[min(92vw,375px)] flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-[#0e1e2a] to-[#005f94] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7ac92b] text-sm font-black text-[#0f2404]">
                💧
              </span>
              <div className="leading-tight">
                <p className="font-display text-sm font-extrabold">Asesor Hidrata.org</p>
                <p className="text-[11px] text-white/75">Especialista outdoor IA · ES</p>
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
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap sm:text-[13px] ${
                    m.role === "user"
                      ? "bg-[#0084c7] text-white"
                      : "border border-[var(--line)] bg-white text-[var(--slate-ink)] shadow-2xs"
                  }`}
                >
                  {m.content}
                </div>

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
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
              placeholder="Pregunta sobre mochilas, litros, limpieza…"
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
