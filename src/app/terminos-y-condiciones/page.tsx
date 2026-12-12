import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Uso",
  description: `Términos y condiciones que regulan el acceso y uso de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <SimplePage title="Términos y Condiciones de Uso" eyebrow="Condiciones de Servicio" path="/terminos-y-condiciones/">
      <h2>1. Aceptación de los términos</h2>
      <p>
        El uso de <strong>{SITE_NAME}</strong> ({SITE_URL}), propiedad de <strong>{LEGAL_OWNER}</strong>{" "}
        ({LEGAL_CITY}, contacto: <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>), supone la aceptación de
        los presentes Términos y Condiciones.
      </p>

      <h2>2. Uso permitido del contenido y herramientas</h2>
      <p>
        El usuario se compromete a hacer un uso lícito de las guías, comparativas, calculadora de hidratación y
        chat en línea. Queda prohibida la reproducción sistemática, raspado automatizado masivo o redistribución
        comercial no autorizada del contenido editorial.
      </p>

      <h2>3. Enlaces externos y transacciones</h2>
      <p>
        {SITE_NAME} no vende productos directamente ni procesa pagos. Las compras que decidas realizar a través
        de enlaces hacia Amazon.es o Amazon.com se rigen exclusivamente por las condiciones de venta, envío y
        garantía de Amazon y sus vendedores.
      </p>
    </SimplePage>
  );
}
