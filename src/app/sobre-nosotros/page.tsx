import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial",
  description: `Conoce el equipo técnico, los criterios de evaluación de mochilas de hidratación y la transparencia editorial de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <SimplePage title="Sobre Nosotros y Metodología Editorial" eyebrow="E-E-A-T · Transparencia" path="/sobre-nosotros/">
      <h2>Nuestra misión en {SITE_NAME}</h2>
      <p>
        <strong>{SITE_NAME}</strong> es una publicación independiente en español dedicada al análisis técnico,
        selección y mantenimiento de sistemas de hidratación deportiva y equipamiento outdoor: mochilas de
        hidratación (1.5L, 2L y 3L), chalecos de trail running, mochilas MTB y enduro, depósitos TPU libres
        de BPA, soft flasks, riñoneras lumbares, filtros potabilizadores portátiles y estrategia de electrolitos.
      </p>

      <h2>Titularidad responsable</h2>
      <p>
        Este sitio web pertenece a <strong>{LEGAL_OWNER}</strong>, domiciliado en <strong>{LEGAL_CITY}</strong>,
        con correo electrónico oficial de contacto{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>Cómo evaluamos cada producto y guía técnica</h2>
      <ul>
        <li>
          <strong>Especificaciones verificables:</strong> Contrastamos volumen real del depósito frente al volumen
          de carga total, peso en vacío (g), densidad del tejido (Ripstop/Cordura Denier) y certificaciones
          libres de BPA, BPS y PVC.
        </li>
        <li>
          <strong>Ergonomía y estabilidad en movimiento:</strong> Evaluamos arquitectura del arnés pectoral,
          prevención de rebote en bajadas MTB y trail, ventilación de espaldera y accesibilidad de la válvula.
        </li>
        <li>
          <strong>Higiene y mantenimiento a largo plazo:</strong> Priorizamos sistemas desmontables (cierre deslizante,
          conectores Quick Link y válvulas reemplazables) que facilitan el secado sin moho ni sabor a plástico.
        </li>
      </ul>

      <h2>Transparencia de afiliados y nota informativa de salud</h2>
      <p>
        Algunas guías incluyen enlaces de afiliado a Amazon España y Amazon Estados Unidos marcados con{" "}
        <code>rel=&quot;nofollow sponsored&quot;</code>. Si decides comprar mediante estos enlaces, podemos recibir
        una pequeña comisión sin coste adicional para ti. Esto nunca condiciona nuestras recomendaciones ni altera
        los criterios técnicos (consulta el detalle en nuestro{" "}
        <Link href="/aviso-de-afiliados/">Aviso de Afiliados</Link>).
      </p>
      <p>
        Las orientaciones sobre tasas de sudoración, ingesta hídrica por hora y electrolitos publicadas en{" "}
        {SITE_NAME} y en nuestra <Link href="/calculadora-hidratacion/">Calculadora de Hidratación</Link> tienen
        carácter estrictamente informativo y divulgativo; no sustituyen la evaluación de un médico o nutricionista deportivo.
      </p>
    </SimplePage>
  );
}
