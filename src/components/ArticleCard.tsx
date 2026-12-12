import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/content";

export default function ArticleCard({
  article,
  categoryName,
}: {
  article: ArticleIndexEntry;
  categoryName?: string;
}) {
  const isTrans = article.type === "transactional";
  return (
    <Link
      href={article.path}
      className="spot group flex flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#0084c7]/50 hover:shadow-lg"
    >
      {article.image ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            width={1200}
            height={675}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-[#0e1e2a]/85 px-2.5 py-1 text-[11px] font-bold text-[#a6e35c] backdrop-blur">
            {isTrans ? "Comparativa" : "Guía técnica"}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-gradient-to-r from-[#edf7fc] via-[#f4fbff] to-[#f2fbe8] px-5 py-3">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#005f94]">
            {categoryName || article.category}
          </span>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#3f5565] shadow-2xs">
            {isTrans ? "Comparativa" : "Guía"} · {article.readingMinutes} min
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-extrabold leading-snug text-[var(--slate-ink)] transition group-hover:text-[#0084c7]">
          {article.title}
        </h3>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[var(--muted)]">
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs font-bold text-[#005f94]">
          <span>{article.readingMinutes} min lectura</span>
          <span className="transition group-hover:translate-x-1">Leer guía →</span>
        </div>
      </div>
    </Link>
  );
}
