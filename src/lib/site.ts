export const SITE_URL = "https://hidrata.org";
export const SITE_NAME = "Hidrata.org";
export const SITE_TAGLINE =
  "Guías técnicas, comparativas reales y mantenimiento de mochilas de hidratación, chalecos de trail running, bolsas TPU, soft flasks y filtros portátiles outdoor.";
export const SITE_LANG = "es";

export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ADSENSE_SLOT_IN_ARTICLE = "5970091293";
export const ADSENSE_SLOT_DISPLAY = "5366266691";
export const OG_DEFAULT_IMAGE = "/img/articulos/camelbak-vs-osprey-mochilas-hidratacion.webp";

export const LEGAL_OWNER = "CARLOS EDEN LINGAN BORJA";
export const LEGAL_CITY = "Lima, Perú";
export const LEGAL_EMAIL = "info@charlielingan.com";

export const PER_PAGE = 30;
export const LAUNCH_DATE = "2026-12-12";

export function formatPageTitle(raw: string): string {
  const clean = String(raw || "")
    .replace(/\s*(\.\.\.|…)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return SITE_NAME;
  if (clean.toLowerCase().includes("hidrata.org")) return clean;
  if (clean.length <= 47) return `${clean} | ${SITE_NAME}`;
  return clean;
}
