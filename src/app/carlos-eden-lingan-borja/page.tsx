import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { LEGAL_CITY, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_PATH = "/carlos-eden-lingan-borja/";
const CANONICAL_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Hidrata.org",
  description:
    "Conoce a Carlos Eden Lingan Borja (Charlie Lingan), propietario y director editorial de Hidrata.org: propósito técnico en hidratación deportiva, trayectoria empresarial y contacto oficial.",
  alternates: {
    canonical: CANONICAL_URL,
  },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL_URL,
    siteName: SITE_NAME,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de Hidrata.org",
    description:
      "Transparencia editorial y titularidad legal de Hidrata.org, publicación especializada en mochilas de hidratación, chalecos de trail, depósitos TPU y filtros portátiles.",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${CANONICAL_URL}#profilepage`,
    url: CANONICAL_URL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular y Fundador de Hidrata.org",
    inLanguage: "es",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${CANONICAL_URL}#person`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      worksFor: {
        "@type": "Organization",
        name: SITE_NAME,
        url: `${SITE_URL}/`,
      },
      knowsAbout: [
        "Mochilas de hidratación deportiva",
        "Chalecos de trail running",
        "Depósitos TPU y soft flasks",
        "Filtros portátiles de potabilización outdoor",
        "Publicación digital independiente y comercio electrónico",
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
      />
      <Header />
      <main className="pt-[68px]">
        {/* Hero Band — Variant 2 Alpine Two-Column Summary */}
        <section className="border-b border-[var(--line)] bg-gradient-to-br from-[#08131c] via-[#0e1e2a] to-[#00456c] py-14 text-white">
          <div className="wrap">
            <div className="[&_nav]:text-white/70 [&_span]:text-white [&_a:hover]:text-[#7ac92b]">
              <Breadcrumbs items={[{ name: "Carlos Eden Lingan Borja", href: PAGE_PATH }]} />
            </div>

            <div className="mt-7 grid items-start gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#7ac92b]/40 bg-[#7ac92b]/15 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#b7f27a]">
                  Titularidad Oficial · E-E-A-T · {SITE_NAME}
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                  {LEGAL_OWNER}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">
                  Más conocido profesionalmente como <strong className="text-white">Charlie Lingan</strong>,
                  es el fundador, propietario legal y director editorial responsable de{" "}
                  <strong className="text-white">Hidrata.org</strong>, proyecto técnico dedicado a la hidratación
                  deportiva, sistemas portátiles y equipamiento outdoor.
                </p>
              </div>

              <aside className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-md lg:col-span-4">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-[#7ac92b]">
                  Ficha de Responsable Editorial
                </p>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-3 border-b border-white/10 pb-2.5">
                    <dt className="text-white/65">Titular</dt>
                    <dd className="text-right font-semibold text-white">{LEGAL_OWNER}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-white/10 pb-2.5">
                    <dt className="text-white/65">Nombre profesional</dt>
                    <dd className="text-right font-semibold text-white">Charlie Lingan</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-white/10 pb-2.5">
                    <dt className="text-white/65">Sede operativa</dt>
                    <dd className="text-right font-semibold text-white">{LEGAL_CITY}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-white/65">Correo directo</dt>
                    <dd className="text-right font-semibold">
                      <a
                        href="mailto:info@charlielingan.com"
                        className="text-[#9ee357] underline underline-offset-4 hover:text-white"
                      >
                        info@charlielingan.com
                      </a>
                    </dd>
                  </div>
                </dl>
              </aside>
            </div>
          </div>
        </section>

        {/* Main Content — Variant 2 Split Editorial + Sticky Credentials */}
        <section className="wrap py-14">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Primary Editorial Column */}
            <div className="space-y-10 lg:col-span-7">
              <article className="rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-8">
                <span className="eyebrow">Propósito Técnico Outdoor</span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                  Por qué impulsamos las guías técnicas de Hidrata.org para trail, MTB y montaña
                </h2>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-[#1f3444]">
                  Elegir una mochila de hidratación de 2 litros, un chaleco de trail running sin rebote o un filtro
                  portátil de fibra hueca suele convertirse en una compra a ciegas cuando las fichas comerciales
                  omiten detalles críticos como el peso real en vacío, el tipo de TPU libre de BPA o la facilidad
                  para secar el depósito sin generar moho. Hidrata.org nació precisamente para cubrir ese vacío con
                  análisis claros, tablas comparativas honestas y criterios medibles.
                </p>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-[#1f3444]">
                  Cada guía de equipamiento, protocolo de desinfección de bolsas y cálculo de reposición de líquidos
                  en Hidrata.org busca ayudar a corredores de montaña, ciclistas de enduro y senderistas a invertir
                  su presupuesto en soluciones duraderas, evitar repuestos incompatibles y tomar decisiones prácticas
                  que ahorren tiempo y dinero desde la primera salida.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/calculadora-hidratacion/" className="btn btn-hydro text-sm">
                    Calculadora de Hidratación
                  </Link>
                  <Link
                    href="/sobre-nosotros/"
                    className="inline-flex items-center rounded-full border border-[var(--line)] bg-[#edf7fc] px-5 py-2.5 font-display text-sm font-bold text-[#005f94] transition-colors hover:bg-[#dceff9]"
                  >
                    Metodología Editorial
                  </Link>
                </div>
              </article>

              <article className="rounded-2xl border border-[var(--line)] bg-[#f8fbfd] p-7 sm:p-8">
                <span className="eyebrow">Transparencia y Cumplimiento</span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                  Dirección legal y responsabilidad editorial detrás de Hidrata.org
                </h2>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-[#1f3444]">
                  Este dominio (<strong>hidrata.org</strong>) pertenece de forma íntegra a{" "}
                  <strong>CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan</strong>, quien asume la
                  titularidad jurídica, la dirección editorial y la supervisión de calidad sobre todos los artículos,
                  reseñas de soft flasks, pruebas comparativas de chalecos y herramientas interactivas del portal.
                </p>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-[#1f3444]">
                  La estructura informativa de Hidrata.org sigue los principios de experiencia, conocimiento,
                  autoridad y confiabilidad (<strong>Google E-E-A-T</strong>), además de cumplir de manera
                  transparente con las políticas de <strong>Google AdSense</strong> y el{" "}
                  <strong>Acuerdo Operativo de Amazon Afiliados</strong>. La monetización publicitaria o mediante
                  enlaces de afiliación jamás altera el criterio técnico con el que señalamos fortalezas o puntos
                  débiles de cada marca.
                </p>
                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#005f94]">
                  <Link
                    href="/aviso-legal/"
                    className="rounded-full border border-[#c5e2f3] bg-white px-3.5 py-1.5 hover:border-[#0084c7]"
                  >
                    Aviso Legal
                  </Link>
                  <Link
                    href="/aviso-de-afiliados/"
                    className="rounded-full border border-[#c5e2f3] bg-white px-3.5 py-1.5 hover:border-[#0084c7]"
                  >
                    Divulgación de Afiliados
                  </Link>
                  <Link
                    href="/politica-de-privacidad/"
                    className="rounded-full border border-[#c5e2f3] bg-white px-3.5 py-1.5 hover:border-[#0084c7]"
                  >
                    Política de Privacidad
                  </Link>
                </div>
              </article>

              <article className="rounded-2xl border border-[#c5e2f3] bg-gradient-to-br from-[#edf7fc] to-white p-7 sm:p-8">
                <span className="eyebrow">Perfil del Fundador</span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-[var(--slate-ink)] sm:text-3xl">
                  Más información sobre el fundador de Hidrata.org
                </h2>
                <p className="mt-4 text-[1.02rem] leading-relaxed text-[#1f3444]">
                  Para conocer en detalle la visión empresarial, el portafolio de proyectos digitales y las
                  iniciativas editoriales independientes que dirige Carlos Eden Lingan Borja fuera del ámbito de la
                  hidratación deportiva, puedes visitar la{" "}
                  <a
                    href="https://charlielingan.com"
                    target="_blank"
                    rel="noopener"
                    className="font-semibold text-[#005f94] underline decoration-[#0084c7]/60 underline-offset-4 hover:text-[#0084c7]"
                  >
                    web oficial de Charlie Lingan
                  </a>
                  , donde se centraliza su identidad profesional y su trayectoria como creador de medios
                  especializados.
                </p>
              </article>
            </div>

            {/* Sidebar Column — Credentials Card + Direct Contact */}
            <div className="space-y-8 lg:col-span-5">
              {/* Business Trajectory Credential Card */}
              <section className="rounded-2xl border border-[var(--line)] bg-[#0e1e2a] p-7 text-white shadow-md sm:p-8">
                <span className="inline-flex items-center rounded-full border border-[#7ac92b]/40 bg-[#7ac92b]/15 px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#b7f27a]">
                  Credenciales Empresariales
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-white">
                  Trayectoria empresarial que respalda la independencia de Hidrata.org
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  Como emprendedor digital y constructor de marcas consolidadas, Charlie Lingan aporta a
                  Hidrata.org disciplina operativa, análisis de catálogo y enfoque real en el usuario final,
                  respaldado por su recorrido construyendo e impulsando firmas reconocidas en distintos sectores:
                </p>

                <ul className="mt-6 space-y-3.5">
                  <li className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-base font-bold text-[#7ac92b]">You Minox</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      Marca comercial consolidada con experiencia directa en desarrollo de producto, operación
                      digital y atención orientada a resultados verificables.
                    </p>
                  </li>
                  <li className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-base font-bold text-[#7ac92b]">Venzzio</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      Referencia empresarial centrada en posicionamiento de marca, diseño de propuesta de valor y
                      relación transparente con clientes exigentes.
                    </p>
                  </li>
                  <li className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <p className="font-display text-base font-bold text-[#7ac92b]">Proflimsa</p>
                    <p className="mt-1 text-xs leading-relaxed text-white/75">
                      Trayectoria en soluciones profesionales e higiene técnica que refuerza nuestro rigor al
                      evaluar limpieza, desinfección y mantenimiento de depósitos y válvulas.
                    </p>
                  </li>
                </ul>
              </section>

              {/* Direct Contact Card */}
              <section className="rounded-2xl border border-[#b9e28e] bg-[#f2fbe8] p-7 sm:p-8">
                <span className="inline-flex items-center rounded-full border border-[#7ac92b]/40 bg-white px-3 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#3d6f0c]">
                  Contacto Oficial
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold text-[var(--slate-ink)]">
                  Canal directo para consultas técnicas y comerciales en Hidrata.org
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#1f3444]">
                  Si detectas un cambio de especificaciones en una mochila o chaleco analizado, deseas sugerir una
                  nueva comparativa de bolsas TPU o filtros portátiles, o necesitas enviar una consulta legal o
                  comercial, escribe directamente al correo oficial del titular:
                </p>
                <div className="mt-5 rounded-xl border border-[#c7e7a5] bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#546978]">
                    Correo electrónico verificado
                  </p>
                  <a
                    href="mailto:info@charlielingan.com"
                    className="mt-1 inline-block font-display text-lg font-extrabold text-[#005f94] underline decoration-[#7ac92b] underline-offset-4 hover:text-[#0084c7]"
                  >
                    info@charlielingan.com
                  </a>
                </div>
                <p className="mt-4 text-xs leading-relaxed text-[#546978]">
                  También puedes consultar nuestra{" "}
                  <Link href="/contacto/" className="font-semibold text-[#005f94] underline">
                    página de contacto de Hidrata.org
                  </Link>{" "}
                  para acceder al asistente técnico de hidratación.
                </p>
              </section>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
