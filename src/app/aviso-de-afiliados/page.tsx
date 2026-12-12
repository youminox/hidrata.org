import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Divulgación transparente de participación en el Programa de Afiliados de Amazon ES y Amazon US en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage title="Aviso de Afiliados de Amazon" eyebrow="Divulgación Comercial" path="/aviso-de-afiliados/">
      <p>
        <strong>{SITE_NAME}</strong> (titular: <strong>{LEGAL_OWNER}</strong>, domiciliado en{" "}
        <strong>{LEGAL_CITY}</strong>, email <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>) participa en el{" "}
        <strong>Programa de Afiliados de Amazon</strong> (Amazon España con identificador{" "}
        <code>charlielingan-21</code> y Amazon Estados Unidos con identificador <code>charlielingan-20</code>), un
        programa de publicidad para afiliados diseñado para ofrecer a sitios web un modo de obtener comisiones por
        publicidad incluyendo enlaces hacia Amazon.es y Amazon.com.
      </p>

      <h2>Qué implica para ti como lector</h2>
      <ul>
        <li>
          <strong>Sin coste adicional:</strong> El precio del producto en Amazon es exactamente el mismo que si
          accedieras por tu cuenta.
        </li>
        <li>
          <strong>Identificación clara:</strong> Todos los enlaces de afiliado llevan los atributos HTML{" "}
          <code>rel=&quot;nofollow sponsored&quot;</code> y abren en una nueva pestaña.
        </li>
        <li>
          <strong>Independencia editorial:</strong> Seleccionamos mochilas, chalecos, depósitos TPU, filtros y
          accesorios por sus prestaciones técnicas reales y disponibilidad, señalando tanto puntos fuertes como
          limitaciones de cada modelo.
        </li>
      </ul>
    </SimplePage>
  );
}
