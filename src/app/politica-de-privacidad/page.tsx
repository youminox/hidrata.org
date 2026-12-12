import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Política de privacidad y tratamiento de datos personales de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <SimplePage title="Política de Privacidad" eyebrow="Protección de Datos" path="/politica-de-privacidad/">
      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del tratamiento de los datos recabados a través de <strong>{SITE_NAME}</strong> ({SITE_URL})
        es <strong>{LEGAL_OWNER}</strong>, domiciliado en <strong>{LEGAL_CITY}</strong>, correo electrónico{" "}
        <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>2. Qué datos recopilamos y con qué finalidad</h2>
      <ul>
        <li>
          <strong>Navegación técnica:</strong> Datos técnicos mínimos necesarios para el funcionamiento seguro del sitio
          en Vercel y la entrega de contenidos.
        </li>
        <li>
          <strong>Asesor IA de chat:</strong> Cuando interactúas voluntariamente con el chat en línea, se registra un
          identificador anónimo de sesión y el texto de tu consulta para ofrecerte respuestas precisas sobre equipamiento
          de hidratación. No introduzcas datos personales sensibles ni médicos confidenciales en el chat.
        </li>
        <li>
          <strong>Publicidad (Google AdSense):</strong> Google y sus socios pueden utilizar cookies para mostrar anuncios
          relevantes o no personalizados según tu configuración de consentimiento.
        </li>
      </ul>

      <h2>3. Derechos del usuario</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición y limitación enviando una solicitud
        por correo electrónico a <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a> indicando el asunto
        &quot;Protección de Datos — Hidrata.org&quot;.
      </p>
    </SimplePage>
  );
}
