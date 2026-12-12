import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: `Información sobre el uso de cookies técnicas, de preferencia y publicitarias en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage title="Política de Cookies" eyebrow="Cookies & Consentimiento" path="/politica-de-cookies/">
      <h2>1. Qué son las cookies</h2>
      <p>
        Las cookies son pequeños archivos de texto que tu navegador almacena al visitar{" "}
        <strong>{SITE_NAME}</strong> (titular: <strong>{LEGAL_OWNER}</strong>, {LEGAL_CITY}, email{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>) para recordar preferencias técnicas o gestionar
        servicios de terceros.
      </p>

      <h2>2. Tipos de cookies utilizadas en este sitio</h2>
      <ul>
        <li>
          <strong>Cookies técnicas y de almacenamiento local:</strong> Necesarias para el funcionamiento de la
          sesión anónima del Asesor IA y la selección manual de tienda Amazon (España / EE. UU.).
        </li>
        <li>
          <strong>Cookies publicitarias de Google AdSense:</strong> Utilizadas por Google (editor{" "}
          <code>ca-pub-1070738569472471</code>) para medir impresiones, prevenir fraude y mostrar anuncios acordes
          a las preferencias de consentimiento del usuario.
        </li>
        <li>
          <strong>Cookies de afiliación de Amazon:</strong> Al hacer clic en un enlace hacia Amazon.es o Amazon.com,
          Amazon puede establecer cookies propias para atribuir la referencia comercial.
        </li>
      </ul>

      <h2>3. Cómo desactivar o eliminar cookies</h2>
      <p>
        Puedes restringir, bloquear o borrar las cookies en cualquier momento desde la configuración de tu navegador
        (Chrome, Safari, Firefox, Edge) o gestionar tus preferencias de anuncios de Google en{" "}
        <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">
          adssettings.google.com
        </a>
        .
      </p>
    </SimplePage>
  );
}
