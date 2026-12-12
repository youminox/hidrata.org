import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function Header({ variant = "light" }: { variant?: "light" | "dark" }) {
  const dark = variant === "dark";
  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 h-[68px] border-b backdrop-blur-xl transition-colors ${
        dark
          ? "border-white/10 bg-[#08131c]/85 text-white"
          : "border-[var(--line)] bg-white/90 text-[var(--slate-ink)]"
      }`}
    >
      <div className="wrap flex h-full items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0084c7] to-[#0e1e2a] text-[#7ac92b] shadow-sm">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2.5C12 2.5 5.5 10.2 5.5 14.8a6.5 6.5 0 0 0 13 0C18.5 10.2 12 2.5 12 2.5z" />
            </svg>
          </span>
          <span>
            Hidrata<span className="text-[#0084c7]">.org</span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-5 text-sm font-semibold lg:flex">
          <Link href="/actividades/" className="transition hover:text-[#0084c7]">
            Por Deporte
          </Link>
          <Link href="/chalecos-trail/" className="transition hover:text-[#0084c7]">
            Chalecos Trail
          </Link>
          <Link href="/ciclismo-mtb/" className="transition hover:text-[#0084c7]">
            MTB &amp; Enduro
          </Link>
          <Link href="/bolsas-y-reservorios/" className="transition hover:text-[#0084c7]">
            Reservorios
          </Link>
          <Link href="/filtrado-y-potabilizacion/" className="transition hover:text-[#0084c7]">
            Filtros
          </Link>
          <Link href="/usos/" className="transition hover:text-[#0084c7]">
            Limpieza
          </Link>
          <Link href="/resenas/" className="transition hover:text-[#0084c7]">
            Reseñas
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/calculadora-hidratacion/"
            className="rounded-full bg-[#7ac92b] px-4 py-2 font-display text-xs font-extrabold text-[#0f2404] shadow-sm transition hover:bg-[#8cd83f] sm:text-sm"
            aria-label={`Calculadora de hidratación en ${SITE_NAME}`}
          >
            Calculadora L/h
          </Link>
        </div>
      </div>
    </header>
  );
}
