import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import HydrationCalculator from "@/components/home/HydrationCalculator";
import ClientEffects from "@/components/ClientEffects";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Calculadora de Hidratación Deportiva y Capacidad de Mochila (L/h)",
  description:
    "Calcula cuánta agua (ml/h), sodio (mg/h) y qué capacidad de mochila o chaleco de hidratación (1.5L, 2L o 3L) necesitas según deporte, duración, peso y temperatura.",
  alternates: { canonical: `${SITE_URL}/calculadora-hidratacion/` },
};

export default function CalculadoraHidratacionPage() {
  return (
    <>
      <ClientEffects />
      <Header />
      <main className="pt-[68px]">
        <section className="border-b border-[var(--line)] bg-gradient-to-b from-[#edf7fc] to-white py-12">
          <div className="wrap max-w-4xl">
            <Breadcrumbs items={[{ name: "Calculadora de Hidratación", href: "/calculadora-hidratacion/" }]} />
            <span className="eyebrow mt-5">Herramienta gratuita</span>
            <h1 className="mt-3 font-display text-3xl font-extrabold text-[var(--slate-ink)] sm:text-5xl">
              Calculadora de hidratación deportiva y litros de mochila
            </h1>
            <p className="mt-4 text-base text-[var(--muted)] sm:text-lg">
              Ajusta tu disciplina, horas sin puntos de recarga, peso corporal y temperatura exterior para
              estimar tu demanda hídrica y acertar entre 1.5L, 2L, 3L o chaleco trail.
            </p>
          </div>
        </section>

        <section className="wrap max-w-5xl py-12">
          <HydrationCalculator />
        </section>
      </main>
      <Footer />
    </>
  );
}
