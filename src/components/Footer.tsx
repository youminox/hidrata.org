import Link from "next/link";
import { LEGAL_CITY, LEGAL_EMAIL, LEGAL_OWNER, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#08131c] text-white/80">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="font-display text-2xl font-extrabold text-white">
              Hidrata<span className="text-[#7ac92b]">.org</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Guías técnicas independientes, comparativas de mochilas y chalecos de hidratación,
              limpieza sin moho, filtros portátiles y estrategia de electrolitos para trail, MTB y montaña.
            </p>
            <p className="mt-4 text-xs text-white/55">
              {LEGAL_CITY} · Contacto:{" "}
              <a href={`mailto:${LEGAL_EMAIL}`} className="underline hover:text-[#7ac92b]">
                {LEGAL_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Silos de Equipamiento
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/actividades/" className="hover:text-[#7ac92b]">Mochilas por Deporte</Link></li>
              <li><Link href="/chalecos-trail/" className="hover:text-[#7ac92b]">Chalecos Trail Running</Link></li>
              <li><Link href="/ciclismo-mtb/" className="hover:text-[#7ac92b]">Mochilas MTB y Enduro</Link></li>
              <li><Link href="/bolsas-y-reservorios/" className="hover:text-[#7ac92b]">Bolsas TPU y Repuestos</Link></li>
              <li><Link href="/soft-flasks-y-botellas/" className="hover:text-[#7ac92b]">Soft Flasks y Térmicas</Link></li>
              <li><Link href="/rinoneras-y-cinturones/" className="hover:text-[#7ac92b]">Riñoneras y Cinturones</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Guías Técnicas y Herramientas
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/calculadora-hidratacion/" className="hover:text-[#7ac92b]">Calculadora de Hidratación (L/h)</Link></li>
              <li><Link href="/filtrado-y-potabilizacion/" className="hover:text-[#7ac92b]">Filtros y Potabilización</Link></li>
              <li><Link href="/electrolitos-y-hidratacion/" className="hover:text-[#7ac92b]">Electrolitos y Sales</Link></li>
              <li><Link href="/usos/" className="hover:text-[#7ac92b]">Limpieza y Reparación</Link></li>
              <li><Link href="/guias/" className="hover:text-[#7ac92b]">Guías de Compra</Link></li>
              <li><Link href="/tecnologia/" className="hover:text-[#7ac92b]">Tecnología y Materiales</Link></li>
              <li><Link href="/resenas/" className="hover:text-[#7ac92b]">Reseñas y Marcas</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Transparencia y Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/sobre-nosotros/" className="hover:text-[#7ac92b]">Sobre Nosotros y Metodología</Link></li>
              <li><Link href="/mapa-del-sitio/" className="hover:text-[#7ac92b]">Mapa del Sitio</Link></li>
              <li><Link href="/contacto/" className="hover:text-[#7ac92b]">Contacto</Link></li>
              <li><Link href="/aviso-de-afiliados/" className="hover:text-[#7ac92b]">Aviso de Afiliados de Amazon</Link></li>
              <li><Link href="/aviso-legal/" className="hover:text-[#7ac92b]">Aviso Legal</Link></li>
              <li><Link href="/politica-de-privacidad/" className="hover:text-[#7ac92b]">Política de Privacidad</Link></li>
              <li><Link href="/politica-de-cookies/" className="hover:text-[#7ac92b]">Política de Cookies</Link></li>
              <li><Link href="/terminos-y-condiciones/" className="hover:text-[#7ac92b]">Términos y Condiciones</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 space-y-2 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/55">
          <p className="text-white/85">
            Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-[#7ac92b]/80 underline-offset-4 transition-colors hover:text-[#7ac92b]"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>
            © {new Date().getFullYear()} {SITE_NAME} ({LEGAL_CITY}). En calidad de Afiliado de Amazon,
            obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables sin coste adicional para ti.
            Los contenidos sobre hidratación deportiva y electrolitos tienen carácter informativo y no sustituyen el consejo médico profesional.
          </p>
        </div>
      </div>
    </footer>
  );
}
