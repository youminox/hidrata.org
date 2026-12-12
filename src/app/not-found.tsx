import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCategories } from "@/lib/content";

export default function NotFound() {
  const cats = getCategories().slice(0, 6);
  return (
    <>
      <Header />
      <main className="pt-[68px]">
        <section className="wrap py-20 text-center">
          <span className="eyebrow">Error 404</span>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-[var(--slate-ink)]">
            Esta ruta no está disponible
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
            Es posible que el contenido antiguo se haya consolidado o retirado durante nuestra auditoría técnica.
            Explora nuestras categorías activas o vuelve al inicio.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-hydro">
              Volver al inicio
            </Link>
            <Link href="/calculadora-hidratacion/" className="btn btn-lime">
              Calculadora de Hidratación
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {cats.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/`}
                className="rounded-full border border-[var(--line)] bg-white px-4 py-1.5 text-xs font-bold text-[var(--slate-ink)] hover:border-[var(--hydro-blue)]"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
