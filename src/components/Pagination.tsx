import Link from "next/link";

export default function Pagination({
  basePath,
  currentPage,
  totalPages,
}: {
  basePath: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (p: number) => (p === 1 ? basePath : `${basePath}page/${p}/`);
  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) {
      pages.push(p);
    }
  }

  return (
    <nav aria-label="Paginación de artículos" className="mt-12 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--slate-ink)] hover:border-[#0084c7]"
        >
          ← Anterior
        </Link>
      )}
      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const showEllipsis = prev && p - prev > 1;
        return (
          <span key={p} className="inline-flex items-center gap-2">
            {showEllipsis && <span className="px-1 text-slate-400">…</span>}
            <Link
              href={pageHref(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={`inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-bold transition ${
                p === currentPage
                  ? "border-[#0084c7] bg-[#0084c7] text-white"
                  : "border-[var(--line)] bg-white text-[var(--slate-ink)] hover:border-[#0084c7]"
              }`}
            >
              {p}
            </Link>
          </span>
        );
      })}
      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-sm font-bold text-[var(--slate-ink)] hover:border-[#0084c7]"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
