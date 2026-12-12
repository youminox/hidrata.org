import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: `Información legal, titularidad y condiciones de uso de ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage title="Aviso Legal" eyebrow="Información Legal" path="/aviso-legal/">
      <h2>1. Datos identificativos del titular</h2>
      <p>
        El sitio web <strong>{SITE_URL}</strong> ({SITE_NAME}) pertenece a{" "}
        <strong>{LEGAL_OWNER}</strong>, domiciliado en <strong>{LEGAL_CITY}</strong>, con correo electrónico de
        contacto <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>.
      </p>

      <h2>2. Objeto y ámbito de aplicación</h2>
      <p>
        El presente Aviso Legal regula el acceso, navegación y uso de los contenidos informativos, comparativas
        técnicas, calculadora interactiva y herramientas publicadas en {SITE_NAME}. El acceso a este portal es
        gratuito e implica la aceptación plena de estas condiciones.
      </p>

      <h2>3. Propiedad intelectual e industrial</h2>
      <p>
        Todos los textos, tablas técnicas, código fuente, diseño visual y fotografías generadas o adaptadas para{" "}
        {SITE_NAME} están protegidos por la normativa de propiedad intelectual. Las marcas comerciales citadas
        (CamelBak, Osprey, Salomon, USWE, Deuter, Evoc, HydraPak, Sawyer, Katadyn, Amazon, entre otras) pertenecen
        exclusivamente a sus respectivos propietarios y se mencionan únicamente con fines informativos y comparativos.
      </p>

      <h2>4. Exclusión de responsabilidad</h2>
      <p>
        Los precios y disponibilidad mostrados en tiendas de terceros pueden variar en tiempo real. Asimismo,
        las pautas de hidratación y electrolitos tienen carácter orientativo y no constituyen asesoramiento médico.
      </p>
    </SimplePage>
  );
}
