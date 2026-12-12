import Link from "next/link";
import { SITE_URL } from "@/lib/site";

export interface CrumbItem {
  name: string;
  href: string;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export default function Breadcrumbs({ items }: { items: CrumbItem[] }) {
  const full = [{ name: "Inicio", href: "/" }, ...items];
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: full.map((c, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: c.name,
      item: `${SITE_URL}${c.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Migas de pan" className="text-xs font-semibold text-[var(--muted)]">
        <ol className="flex flex-wrap items-center gap-1.5">
          {full.map((c, i) => {
            const isLast = i === full.length - 1;
            return (
              <li key={c.href} className="inline-flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true" className="text-slate-400">/</span>}
                {isLast ? (
                  <span className="text-[var(--slate-ink)] line-clamp-1">{c.name}</span>
                ) : (
                  <Link href={c.href} className="hover:text-[#0084c7]">
                    {c.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
