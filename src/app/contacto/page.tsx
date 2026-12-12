import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import OpenChatButton from "@/components/OpenChatButton";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Contacta con el equipo editorial y titular de ${SITE_NAME} para consultas, correcciones técnicas o temas legales.`,
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <SimplePage title="Contacto" eyebrow="Atención Editorial" path="/contacto/">
      <p>
        Si deseas proponer la revisión de un modelo de mochila de hidratación, reportar una actualización de
        especificaciones o realizar una consulta legal o comercial relacionada con <strong>{SITE_NAME}</strong>,
        puedes escribirnos directamente al correo oficial:
      </p>
      <ul>
        <li>
          <strong>Correo electrónico:</strong>{" "}
          <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>
        </li>
        <li>
          <strong>Titular responsable:</strong> {LEGAL_OWNER}
        </li>
        <li>
          <strong>Domicilio:</strong> {LEGAL_CITY}
        </li>
      </ul>
      <p>
        Para dudas rápidas sobre capacidades (1.5L, 2L, 3L), compatibilidad de válvulas o limpieza de reservorios,
        también puedes usar nuestro asistente especializado en línea:
      </p>
      <div className="mt-4">
        <OpenChatButton label="Abrir Asesor de Hidratación IA" className="btn btn-hydro" />
      </div>
    </SimplePage>
  );
}
