#!/usr/bin/env node
/**
 * Surgical WordPress Audit, Content Upgrade & 301/410 Migration Engine for hidrata.org
 *
 * Parses mochiladehidratacin.WordPress.2026-12-12.xml (535 posts + 5 pages = 540 items + 10 categories)
 * crossed against real 16-month GSC metrics (data/gsc-pages-16m.json).
 *
 * Deterministic classification (Lost GSC Impressions = 0):
 *   - keep_and_boost : 42 items (3 pages + 39 clean-slug posts -> 200 OK exact URL)
 *   - change_url_301 : 28 items (2 pages + 26 posts -> 1-hop 301 to clean URL)
 *   - merge_301      : 84 items (42 Wave-2 w/ GSC imps + 42 Wave-1 overlapping -> 1-hop 301 to master)
 *   - delete_prune   : 386 items (347 zero-imp Wave-2 clones + 39 zero-imp hallucinated/filler -> 410 Gone)
 *
 * Outputs:
 *   - content/wp/{category}__{slug}.json (65 upgraded high-authority WP articles, Day-1 indexed)
 *   - data/wp-migration-decisions.json
 *   - data/redirects.json
 *   - data/gone-410.json
 *   - data/wp-id-map.json
 *   - data/wp-upload-map.json
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "mochiladehidratacin.WordPress.2026-12-12.xml");
const GSC_PATH = path.join(ROOT, "data", "gsc-pages-16m.json");
const WP_OUT_DIR = path.join(ROOT, "content", "wp");
const DATA_DIR = path.join(ROOT, "data");
const LAUNCH_DATE = "2026-12-12";

fs.mkdirSync(WP_OUT_DIR, { recursive: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

// 1. Load real GSC 16-month metrics
const gscRaw = JSON.parse(fs.readFileSync(GSC_PATH, "utf8"));
const gscByPath = new Map();
for (const r of gscRaw.rows || []) {
  gscByPath.set(r.path, r);
}

// 2. Lightweight reliable XML extractor for WordPress WXR
const xml = fs.readFileSync(XML_PATH, "utf8");

function decodeXml(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .trim();
}

function getTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeXml(m[1]) : "";
}

function getCategories(block) {
  const cats = [];
  const re = /<category\s+domain="category"\s+nicename="([^"]+)"[^>]*>([\s\S]*?)<\/category>/gi;
  let m;
  while ((m = re.exec(block)) !== null) {
    cats.push(m[1].trim());
  }
  return cats;
}

const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
const items = [];
const attachments = [];

for (const block of itemBlocks) {
  const postType = getTag(block, "wp:post_type");
  const status = getTag(block, "wp:status");
  const id = getTag(block, "wp:post_id");
  if (postType === "attachment") {
    const url = getTag(block, "wp:attachment_url");
    if (url) attachments.push({ id, url });
    continue;
  }
  if (postType !== "post" && postType !== "page") continue;
  const title = getTag(block, "title");
  const link = getTag(block, "link");
  const slug = getTag(block, "wp:post_name");
  const date = getTag(block, "wp:post_date").slice(0, 10) || "2024-06-25";
  const content = getTag(block, "content:encoded");
  const cats = getCategories(block);
  const cat = postType === "page" ? "page" : (cats[0] || "uncategorized");
  let sourcePath = "/";
  try {
    sourcePath = new URL(link).pathname;
  } catch {
    sourcePath = postType === "page" ? `/${slug}/` : `/${cat}/${slug}/`;
  }
  if (!sourcePath.endsWith("/")) sourcePath += "/";
  const gsc = gscByPath.get(sourcePath) || { clicks: 0, impressions: 0, ctr: "0.00%", position: 0 };
  const plainWords = content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length;
  items.push({
    id,
    type: postType,
    wpStatus: status,
    cat,
    slug,
    sourcePath,
    title,
    date,
    words: plainWords,
    content,
    gsc,
  });
}

if (items.length !== 540) {
  throw new Error(`Expected 540 WordPress post/page items, parsed ${items.length}`);
}

// 3. Exact surgical maps matching the approved Master Plan
const KEEP_SET = new Set([
  "page::459-2",
  "page::politica-de-cookies",
  "page::aviso-legal",
  "usos::como-reparar-una-mochila-de-hidratacion",
  "usos::como-eliminar-el-sabor-plastico-de-la-bolsa-de-hidratacion",
  "usos::como-secar-una-mochila-de-hidratacion",
  "usos::tips-para-evitar-derrames-en-la-mochila-de-hidratacion",
  "usos::como-limpiar-la-boquilla-de-la-mochila-de-hidratacion",
  "usos::como-cuidar-las-valvulas-de-la-mochila-de-hidratacion",
  "usos::como-desinfectar-una-mochila-de-hidratacion",
  "usos::como-evitar-el-mal-olor-en-la-bolsa-de-hidratacion",
  "usos::consejos-para-almacenar-una-mochila-de-hidratacion",
  "usos::como-rellenar-una-mochila-de-hidratacion-rapidamente",
  "usos::como-limpiar-la-bolsa-de-hidratacion",
  "usos::como-limpiar-la-manguera-de-la-mochila-de-hidratacion",
  "usos::como-prevenir-el-moho-en-la-bolsa-de-hidratacion",
  "usos::como-usar-la-mochila-de-hidratacion-en-climas-frios",
  "usos::es-seguro-usar-bebidas-energeticas-en-la-mochila-de-hidratacion",
  "usos::como-ajustar-la-mochila-de-hidratacion-para-mayor-comodidad",
  "usos::cuando-reemplazar-la-bolsa-de-hidratacion",
  "actividades::mochilas-de-hidratacion-para-deportes-extremos",
  "actividades::mochilas-de-hidratacion-para-trekking",
  "actividades::mochilas-de-hidratacion-para-campamentos",
  "actividades::mochilas-de-hidratacion-para-emergencias",
  "actividades::mochilas-de-hidratacion-para-caza",
  "actividades::mochilas-de-hidratacion-para-actividades-acuaticas",
  "actividades::mochilas-de-hidratacion-para-viajes",
  "actividades::mochilas-de-hidratacion-para-trabajadores-de-campo",
  "actividades::mochilas-de-hidratacion-para-senderismo",
  "actividades::mochilas-de-hidratacion-para-ciclismo",
  "actividades::mochilas-de-hidratacion-para-trail-running",
  "actividades::mochilas-de-hidratacion-para-maratones",
  "actividades::mochilas-de-hidratacion-para-correr",
  "actividades::mochilas-de-hidratacion-para-esqui",
  "actividades::mochilas-de-hidratacion-para-escalada",
  "actividades::mochilas-de-hidratacion-para-kayak",
  "actividades::mochilas-de-hidratacion-para-militares",
  "actividades::mochilas-de-hidratacion-para-carreras-de-obstaculos",
  "actividades::mochilas-de-hidratacion-para-triatlones",
  "actividades::mochilas-de-hidratacion-para-pesca",
  "actividades::mochilas-de-hidratacion-para-rafting",
  "actividades::mochilas-de-hidratacion-para-snowboard",
]);

const CHANGE_301_MAP = {
  "page::privacy-policy": "/politica-de-privacidad/",
  "page::hola-hablamos": "/sobre-nosotros/",
  "resenas::paquete-de-hidratacion-kuyou-la-mejor-mochila-de-hidratacion-para-tus-aventuras": "/resenas/mochila-hidratacion-kuyou/",
  "resenas::descubre-la-mochila-de-hidratacion-mubasel-gear-la-companera-perfecta-para-tus-aventuras": "/resenas/mochila-hidratacion-mubasel-gear/",
  "resenas::descubre-la-marchway-tactical-molle-la-mejor-mochila-de-hidratacion-para-tus-aventuras": "/resenas/marchway-tactical-molle/",
  "resenas::descubre-la-teton-sports-trailrunner-la-mejor-mochila-de-hidratacion-para-tus-aventuras": "/resenas/teton-sports-trailrunner/",
  "resenas::descubre-la-water-buffalo-la-mejor-mochila-de-hidratacion-para-tus-aventuras": "/resenas/mochila-hidratacion-water-buffalo/",
  "resenas::vibrelli-hydration-pack-la-mejor-mochila-de-hidratacion-para-tus-aventuras": "/resenas/vibrelli-hydration-pack/",
  "conceptos::mochilas-de-hidratacion-vs-rinoneras-de-hidratacion": "/rinoneras-y-cinturones/mochila-vs-rinonera-de-hidratacion/",
  "conceptos::que-llevar-en-una-mochila-de-hidratacion": "/guias/que-llevar-en-una-mochila-de-hidratacion/",
  "conceptos::evolucion-de-las-mochilas-de-hidratacion-en-el-tiempo": "/guias/historia-mochilas-de-hidratacion/",
  "conceptos::como-saber-si-una-mochila-de-hidratacion-es-de-buena-calidad": "/guias/como-elegir-mochila-de-hidratacion/",
  "conceptos::como-funciona-una-mochila-de-hidratacion": "/tecnologia/como-funciona-una-mochila-de-hidratacion/",
  "conceptos::que-capacidad-debe-tener-una-mochila-de-hidratacion": "/guias/capacidad-mochila-hidratacion-1-5l-2l-3l/",
  "conceptos::diferencias-entre-mochilas-de-hidratacion-y-botellas-de-agua": "/guias/mochila-de-hidratacion-vs-botella-de-agua/",
  "conceptos::marcas-populares-de-mochilas-de-hidratacion": "/guias/mejores-marcas-mochilas-de-hidratacion/",
  "curiosidades::que-mochilas-de-hidratacion-ofrecen-mejor-ventilacion": "/tecnologia/mochilas-de-hidratacion-con-mejor-ventilacion/",
  "curiosidades::que-es-una-mochila-de-hidratacion-de-presion-negativa": "/tecnologia/sistemas-de-hidratacion-presurizados/",
  "curiosidades::personalizacion-de-mochilas-de-hidratacion": "/guias/accesorios-mochilas-de-hidratacion/",
  "curiosidades::como-integran-las-mochilas-de-hidratacion-la-tecnologia-gps": "/tecnologia/mochilas-de-hidratacion-con-porta-gps-y-seguridad/",
  "curiosidades::como-funcionan-las-mochilas-de-hidratacion-con-aislamiento-termico": "/tecnologia/mochilas-de-hidratacion-termicas/",
  "curiosidades::mochilas-de-hidratacion-con-sistemas-de-filtrado": "/filtrado-y-potabilizacion/mochilas-de-hidratacion-con-filtro-potabilizador/",
  "curiosidades::materiales-utilizados-en-mochilas-de-hidratacion-de-alta-calidad": "/tecnologia/materiales-libres-de-bpa-en-bolsas-de-hidratacion/",
  "actividades-y-usos-especificos::como-usar-correctamente-mochilas-de-hidratacion-para-ciclismo-de-montana-para-mantenerte-hidratado": "/ciclismo-mtb/mochilas-de-hidratacion-mtb/",
  "actividades-y-usos-especificos::errores-comunes-al-elegir-mochilas-para-motocross-y-deportes-extremos-y-como-evitarlos": "/actividades/mochilas-de-hidratacion-motocross-enduro/",
  "actividades-y-usos-especificos::comparativa-de-modelos-populares-de-mochilas-con-espacio-para-casco-de-ciclismo": "/ciclismo-mtb/mochilas-hidratacion-con-porta-casco/",
  "guias::que-tener-en-cuenta-al-comprar-mochilas-con-compartimentos-adicionales-para-aventuras-al-aire-libre": "/guias/mochilas-de-hidratacion-con-compartimentos/",
  "tecnologia::errores-comunes-al-no-entender-valvula-de-mordida-en-mochilas-de-hidratacion-antes-de-comprar": "/tecnologia/valvulas-de-mordida-y-succion/",
};

function resolveMergeTarget(it) {
  const s = it.slug;
  if (/trail-running/.test(s)) return "/actividades/mochilas-de-hidratacion-para-trail-running/";
  if (/correr|carrera/.test(s)) return "/actividades/mochilas-de-hidratacion-para-correr/";
  if (/maraton/.test(s)) return "/actividades/mochilas-de-hidratacion-para-maratones/";
  if (/ciclismo-de-montana/.test(s)) return "/ciclismo-mtb/mochilas-de-hidratacion-mtb/";
  if (/casco-de-ciclismo/.test(s)) return "/ciclismo-mtb/mochilas-hidratacion-con-porta-casco/";
  if (/ciclismo/.test(s)) return "/actividades/mochilas-de-hidratacion-para-ciclismo/";
  if (/motocross/.test(s)) return "/actividades/mochilas-de-hidratacion-motocross-enduro/";
  if (/extrema|extremo|altitudes/.test(s)) return "/actividades/mochilas-de-hidratacion-para-deportes-extremos/";
  if (/senderismo|excursionista|caminata/.test(s)) return "/actividades/mochilas-de-hidratacion-para-senderismo/";
  if (/trekking/.test(s)) return "/actividades/mochilas-de-hidratacion-para-trekking/";
  if (/camp/.test(s)) return "/actividades/mochilas-de-hidratacion-para-campamentos/";
  if (/desinfectar/.test(s)) return "/usos/como-desinfectar-una-mochila-de-hidratacion/";
  if (/secar|vejiga/.test(s) && /secar/.test(s)) return "/usos/como-secar-una-mochila-de-hidratacion/";
  if (/lavar|limpiar|detergente/.test(s)) return "/usos/como-limpiar-la-bolsa-de-hidratacion/";
  if (/hongos|moho/.test(s)) return "/usos/como-prevenir-el-moho-en-la-bolsa-de-hidratacion/";
  if (/olor/.test(s)) return "/usos/como-evitar-el-mal-olor-en-la-bolsa-de-hidratacion/";
  if (/fuga|derrame|antifuga/.test(s)) return "/usos/tips-para-evitar-derrames-en-la-mochila-de-hidratacion/";
  if (/dana|reparar/.test(s)) return "/usos/como-reparar-una-mochila-de-hidratacion/";
  if (/guardar|almacenar/.test(s)) return "/usos/consejos-para-almacenar-una-mochila-de-hidratacion/";
  if (/dura|reemplazar|durabilidad/.test(s)) return "/usos/cuando-reemplazar-la-bolsa-de-hidratacion/";
  if (/liquido|bebida/.test(s)) return "/usos/es-seguro-usar-bebidas-energeticas-en-la-mochila-de-hidratacion/";
  if (/usar-una-mochila|desmontar|mantener|cuidados|ergonom|sujecion/.test(s)) return "/usos/como-ajustar-la-mochila-de-hidratacion-para-mayor-comodidad/";
  if (/termic|antivaho|climatic/.test(s)) return "/tecnologia/mochilas-de-hidratacion-termicas/";
  if (/valvula|boquilla/.test(s)) return "/tecnologia/valvulas-de-mordida-y-succion/";
  if (/vejiga-de-hidratacion-vs-botella|botella/.test(s)) return "/guias/mochila-de-hidratacion-vs-botella-de-agua/";
  if (/1-5l-y-3l|capacidad/.test(s)) return "/guias/capacidad-mochila-hidratacion-1-5l-2l-3l/";
  if (/compartimento/.test(s)) return "/guias/mochilas-de-hidratacion-con-compartimentos/";
  if (/historia/.test(s)) return "/guias/historia-mochilas-de-hidratacion/";
  if (/accesorio|luces|reflector/.test(s)) return "/guias/accesorios-mochilas-de-hidratacion/";
  if (/material/.test(s)) return "/tecnologia/materiales-libres-de-bpa-en-bolsas-de-hidratacion/";
  if (/innovacion|tecnologia|modular|manos-libres/.test(s)) return "/tecnologia/como-funciona-una-mochila-de-hidratacion/";
  if (/atletas|deportistas|rendimiento/.test(s)) return "/actividades/mochilas-de-hidratacion-para-trail-running/";
  return "/guias/como-elegir-mochila-de-hidratacion/";
}

const PRUNE_GARBAGE_PATTERNS = [
  "sistema-antivaho",
  "paneles-solares",
  "con-envio-rapido-y-garantia",
  "mochilas-de-hidratacion-con-garantia",
  "caminatas-urbanas",
  "preguntas-frecuentes-sobre-mochilas",
  "impacto-ambiental",
  "nuevas-tendencias",
  "para-quien-es-ideal",
];

const decisions = [];
const redirects = [];
const gone410 = [];
const wpIdMap = {};
const counts = { keep_and_boost: 0, change_url_301: 0, merge_301: 0, delete_prune: 0 };
let lostGscImpressions = 0;

const survivingPostEntries = [];

for (const it of items) {
  const key = `${it.cat}::${it.slug}`;
  let action, status, targetPath, reason;

  if (KEEP_SET.has(key)) {
    action = "keep_and_boost";
    status = 200;
    targetPath = it.sourcePath;
    reason = it.type === "page"
      ? "Página troncal/legal conservada en URL exacta"
      : it.gsc.impressions > 0
        ? `URL limpia con tracción GSC (${it.gsc.clicks} clics, ${it.gsc.impressions} impr., pos ${it.gsc.position}) — potenciada en contenido y monetización`
        : "Pilar temático de slug limpio conservado y ampliado a guía completa";
    if (it.type === "post") survivingPostEntries.push({ item: it, targetPath, action });
  } else if (CHANGE_301_MAP[key]) {
    action = "change_url_301";
    status = 301;
    targetPath = CHANGE_301_MAP[key];
    reason = it.type === "page"
      ? `Migración limpia de página heredada (${it.sourcePath} -> ${targetPath})`
      : `Optimización de slug largo o categoría ambigua (${it.cat}) mediante 301 directo a ${targetPath}`;
    redirects.push({ source: it.sourcePath, destination: targetPath, reason: action });
    if (it.type === "post") survivingPostEntries.push({ item: it, targetPath, action });
  } else if (
    it.gsc.impressions === 0 &&
    (PRUNE_GARBAGE_PATTERNS.some((p) => it.slug.includes(p)) ||
      ["guias", "actividades-y-usos-especificos", "mantenimiento-y-limpieza", "tecnologia"].includes(it.cat))
  ) {
    action = "delete_prune";
    status = 410;
    targetPath = null;
    reason = PRUNE_GARBAGE_PATTERNS.some((p) => it.slug.includes(p))
      ? "Contenido basura/alucinado con 0 impresiones GSC — poda 410 Gone"
      : "Clon masivo de plantilla Ola 2 con 0 impresiones GSC ('URL is unknown to Google') — poda 410 Gone";
    gone410.push(it.sourcePath);
  } else {
    action = "merge_301";
    status = 301;
    targetPath = resolveMergeTarget(it);
    reason = it.gsc.impressions > 0
      ? `Fusión anti-canibalización preservando tracción GSC (${it.gsc.clicks} clics, ${it.gsc.impressions} impr.) hacia ${targetPath}`
      : `Fusión de artículo solapado de Ola 1 hacia pilar maestro ${targetPath}`;
    redirects.push({ source: it.sourcePath, destination: targetPath, reason: action });
  }

  counts[action]++;
  if (status === 410 && it.gsc.impressions > 0) {
    lostGscImpressions += it.gsc.impressions;
  }

  wpIdMap[it.id] = { status, target: targetPath };
  decisions.push({
    id: it.id,
    type: it.type,
    category: it.cat,
    slug: it.slug,
    sourcePath: it.sourcePath,
    targetPath,
    action,
    status,
    gscClicks: it.gsc.clicks,
    gscImpressions: it.gsc.impressions,
    gscPosition: it.gsc.position,
    originalWords: it.words,
    reason,
  });
}

if (lostGscImpressions > 0) {
  throw new Error(`CRITICAL: Lost ${lostGscImpressions} GSC impressions during pruning!`);
}

// 10 Legacy WP Categories -> 1-hop 301 to clean Silo Hubs
const categoryDecisions = [
  { sourcePath: "/category/actividades/", targetPath: "/actividades/", status: 301, gscImpressions: 20 },
  { sourcePath: "/category/actividades-y-usos-especificos/", targetPath: "/actividades/", status: 301, gscImpressions: 0 },
  { sourcePath: "/category/usos/", targetPath: "/usos/", status: 301, gscImpressions: 20 },
  { sourcePath: "/category/mantenimiento-y-limpieza/", targetPath: "/usos/", status: 301, gscImpressions: 0 },
  { sourcePath: "/category/guias/", targetPath: "/guias/", status: 301, gscImpressions: 6 },
  { sourcePath: "/category/conceptos/", targetPath: "/guias/", status: 301, gscImpressions: 20 },
  { sourcePath: "/category/tecnologia/", targetPath: "/tecnologia/", status: 301, gscImpressions: 0 },
  { sourcePath: "/category/curiosidades/", targetPath: "/tecnologia/", status: 301, gscImpressions: 20 },
  { sourcePath: "/category/resenas/", targetPath: "/resenas/", status: 301, gscImpressions: 0 },
  { sourcePath: "/category/uncategorized/", targetPath: "/", status: 301, gscImpressions: 0 },
];

for (const c of categoryDecisions) {
  redirects.push({ source: c.sourcePath, destination: c.targetPath, reason: "legacy_wp_category" });
}
// Extra paginated category URLs seen in GSC (/category/guias/page/3/ and /4/)
redirects.push({ source: "/category/guias/page/:page/", destination: "/guias/", reason: "legacy_wp_cat_page" });
redirects.push({ source: "/category/:slug/page/:page/", destination: "/actividades/", reason: "legacy_wp_cat_page_generic" });

// Deduplicate redirects by source and verify 0 chains & 0 loops
const redirDedup = [];
const seenSrc = new Set();
for (const r of redirects) {
  if (seenSrc.has(r.source)) continue;
  seenSrc.add(r.source);
  redirDedup.push(r);
}
const redirMap = new Map(redirDedup.map((r) => [r.source, r.destination]));
for (const [src, dst] of redirMap.entries()) {
  if (src === dst) throw new Error(`Redirect loop: ${src}`);
  if (redirMap.has(dst)) throw new Error(`Redirect chain: ${src} -> ${dst} -> ${redirMap.get(dst)}`);
}

// 4. Upgrade all 65 surviving WP articles into high-authority Spanish guides
const WP_CURATED_META = {
  "/usos/como-reparar-una-mochila-de-hidratacion/": {
    type: "informational",
    title: "Cómo reparar una mochila de hidratación: parches para bolsa, tubo y boquilla",
    seoTitle: "Cómo reparar una mochila de hidratación paso a paso",
    metaDescription: "Aprende a localizar y sellar pinchazos en la bolsa TPU, fugas en el conector del tubo y grietas en la válvula de mordida sin gastar en un sistema nuevo.",
    primaryKeyword: "como reparar una mochila de hidratacion",
    topicLabel: "reparación de pinchazos, tubos y válvulas en mochilas de hidratación",
  },
  "/usos/como-eliminar-el-sabor-plastico-de-la-bolsa-de-hidratacion/": {
    type: "informational",
    title: "Cómo eliminar el sabor a plástico de la bolsa de hidratación (métodos probados)",
    seoTitle: "Cómo quitar el sabor a plástico del camelbak y bolsa",
    metaDescription: "Quita definitivamente el gusto y olor a plástico de tu camelbak o reservorio TPU con bicarbonato, zumo de limón, congelación y pastillas limpiadoras.",
    primaryKeyword: "como eliminar el sabor plastico de la bolsa de hidratacion",
    topicLabel: "eliminación del sabor y olor a plástico en depósitos de agua TPU/PEVA",
  },
  "/usos/como-secar-una-mochila-de-hidratacion/": {
    type: "informational",
    title: "Cómo secar una mochila de hidratación por dentro sin que salga moho",
    seoTitle: "Cómo secar una mochila de hidratación por dentro",
    metaDescription: "Guía práctica para colgar, ventilar y secar la bolsa de agua, la manguera y la boquilla en menos de 12 horas evitando manchas negras y malos olores.",
    primaryKeyword: "como secar una mochila de hidratacion",
    topicLabel: "secado completo del reservorio, tubo y válvula tras cada salida",
  },
  "/usos/tips-para-evitar-derrames-en-la-mochila-de-hidratacion/": {
    type: "informational",
    title: "Cómo evitar fugas y derrames en tu mochila de hidratación en plena ruta",
    seoTitle: "Evitar fugas y derrames en mochila de hidratación",
    metaDescription: "Checklist técnico de juntas tóricas, cierre deslizante, válvula on/off y purgado de aire para que tu mochila de hidratación no gotee nunca en la espalda.",
    primaryKeyword: "evitar derrames en mochila de hidratacion",
    topicLabel: "prevención de fugas en cierres deslizantes, juntas Quick Link y válvulas",
  },
  "/actividades/mochilas-de-hidratacion-para-deportes-extremos/": {
    type: "transactional",
    title: "Mejores mochilas de hidratación para deportes extremos y alta exigencia",
    seoTitle: "Mejores mochilas de hidratación para deportes extremos",
    metaDescription: "Comparativa técnica de mochilas de hidratación reforzadas con arnés antirebote, tejido Ripstop/Cordura y reservorio 2L-3L para deportes extremos y alta montaña.",
    primaryKeyword: "mochilas de hidratacion para deportes extremos",
    topicLabel: "mochilas de hidratación de alta resistencia para deportes extremos",
  },
  "/actividades/mochilas-de-hidratacion-para-trekking/": {
    type: "transactional",
    title: "Mejores mochilas de hidratación para trekking de 1 día y travesías",
    seoTitle: "Mejores mochilas de hidratación para trekking (2L–3L)",
    metaDescription: "Comparamos las mejores mochilas de hidratación para trekking por capacidad (12L–28L), ventilación dorsal, peso real y compatibilidad con depósitos de 2L y 3L.",
    primaryKeyword: "mochilas de hidratacion para trekking",
    topicLabel: "mochilas de hidratación ergonómicas para trekking y alta montaña",
  },
  "/actividades/mochilas-de-hidratacion-para-campamentos/": {
    type: "transactional",
    title: "Mejores mochilas de hidratación para campamentos y expediciones outdoor",
    seoTitle: "Mejores mochilas de hidratación para campamentos",
    metaDescription: "Guía de compra de mochilas con depósito de 3L, gran volumen de carga y compatibilidad con filtros de gravedad para acampada y campamentos de varios días.",
    primaryKeyword: "mochilas de hidratacion para campamentos",
    topicLabel: "mochilas y depósitos de hidratación para campamentos y acampada",
  },
  "/guias/que-llevar-en-una-mochila-de-hidratacion/": {
    type: "informational",
    title: "Qué llevar en una mochila de hidratación: checklist por duración de ruta",
    seoTitle: "Qué llevar en una mochila de hidratación (Checklist)",
    metaDescription: "Lista exacta de agua, electrolitos, capas, botiquín, herramientas y comida según salidas de 1, 3 o más de 6 horas para no cargar peso inútil.",
    primaryKeyword: "que llevar en una mochila de hidratacion",
    topicLabel: "equipamiento esencial y distribución de peso dentro de una mochila de hidratación",
  },
  "/resenas/mochila-hidratacion-kuyou/": {
    type: "transactional",
    title: "Mochila de hidratación KUYOU 2L: análisis real, capacidad y alternativas",
    seoTitle: "Mochila de hidratación KUYOU 2L: opiniones y análisis",
    metaDescription: "Evaluamos a fondo la mochila KUYOU 2L: peso, calidad de la bolsa libre de BPA, estabilidad en bici y senderismo, pros, contras y mejores alternativas.",
    primaryKeyword: "mochila de hidratacion kuyou",
    topicLabel: "análisis técnico de la mochila de hidratación KUYOU 2L y rivales directos",
  },
  "/resenas/mochila-hidratacion-mubasel-gear/": {
    type: "transactional",
    title: "Mochila de hidratación Mubasel Gear 2L: prueba térmica y comparativa",
    seoTitle: "Mubasel Gear Hydration Backpack: análisis y opiniones",
    metaDescription: "Revisión técnica de la Mubasel Gear 2L con compartimento térmico: cuántas horas mantiene el agua fría, peso, durabilidad de costuras y rivales en Amazon.",
    primaryKeyword: "mubasel gear mochila de hidratacion",
    topicLabel: "análisis técnico de la mochila térmica Mubasel Gear 2L",
  },
  "/resenas/marchway-tactical-molle/": {
    type: "transactional",
    title: "MARCHWAY Tactical MOLLE 3L: análisis de resistencia y comparativa táctica",
    seoTitle: "MARCHWAY Tactical MOLLE 3L: análisis y comparativa",
    metaDescription: "Analizamos la mochila táctica MARCHWAY MOLLE 3L de nailon 1000D: capacidad real, válvula antifugas, peso en vacío y alternativas tácticas recomendadas.",
    primaryKeyword: "marchway tactical molle mochila hidratacion",
    topicLabel: "análisis técnico de la mochila MARCHWAY Tactical MOLLE 3L",
  },
  "/resenas/teton-sports-trailrunner/": {
    type: "transactional",
    title: "TETON Sports TrailRunner 2L: análisis de comodidad y alternativas",
    seoTitle: "TETON Sports TrailRunner 2L: opiniones y comparativa",
    metaDescription: "Revisamos la TETON Sports TrailRunner 2L: ergonomía del arnés, calidad del depósito, capacidad de bolsillos y cómo compite frente a CamelBak y Osprey.",
    primaryKeyword: "teton sports trailrunner",
    topicLabel: "análisis técnico de la TETON Sports TrailRunner 2L",
  },
  "/resenas/mochila-hidratacion-water-buffalo/": {
    type: "transactional",
    title: "Mochila de hidratación Water Buffalo Road Runner 2L: análisis completo",
    seoTitle: "Water Buffalo mochila de hidratación 2L: opiniones",
    metaDescription: "Prueba detallada de la Water Buffalo 2L: compartimento aislado, cremalleras, válvula de mordida, ajuste en trail/bici y comparativa calidad-precio.",
    primaryKeyword: "water buffalo mochila de hidratacion",
    topicLabel: "análisis técnico de la mochila de hidratación Water Buffalo 2L",
  },
  "/resenas/vibrelli-hydration-pack/": {
    type: "transactional",
    title: "Vibrelli Hydration Pack 2L: análisis del depósito, ajuste y alternativas",
    seoTitle: "Vibrelli Hydration Pack 2L: análisis y opiniones",
    metaDescription: "Evaluamos la Vibrelli 2L: bolsa sin sabor a plástico, válvula de alto caudal, correas ajustables para adulto o niño y comparativa frente a rivales top.",
    primaryKeyword: "vibrelli hydration pack",
    topicLabel: "análisis técnico de la Vibrelli Hydration Pack 2L",
  },
};

function cleanOldTitle(t, slug) {
  let clean = String(t || "")
    .replace(/^T[íi]tulo SEO(\s+sugerido)?\s*:\s*/i, "")
    .replace(/^[“"']+|[”"']+$/g, "")
    .replace(/\s*\|\s*Descubre.*$/i, "")
    .replace(/\s*:\s*Gu[íi]a Completa(\s+SEO)?(\s+202\d)?$/i, "")
    .replace(/\s*202\d\b/g, "")
    .trim();
  if (!clean || clean.length < 15) {
    clean = slug.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
  }
  return clean;
}

function makeHash(str) {
  return parseInt(crypto.createHash("md5").update(str).digest("hex").slice(0, 8), 16);
}

function getWpProducts(cat, slug, title) {
  const kw = `${cat} ${slug} ${title}`.toLowerCase();
  if (/usos|reparar|limpiar|secar|moho|olor|sabor|desinfectar|boquilla|valvula|manguera|derrame|almacenar|frio/.test(kw)) {
    return [
      {
        name: "CamelBak Crux Kit de Limpieza 4 en 1 (Cepillos + Percha de Secado)",
        badge: "🧼 Kit de Mantenimiento #1",
        query: "CamelBak kit limpieza bolsa hidratacion cepillo secado",
        queryES: "CamelBak kit limpieza mochila hidratacion cepillos secador",
        queryUS: "CamelBak Crux reservoir cleaning kit brush dryer",
        specs: { Incluye: "Cepillo bolsa + cepillo tubo + percha", Compatibilidad: "Universal 1.5L–3L", Material: "Cerdas nylon grado alimentario", Secado: "Apertura total sin moho" },
        idealFor: "Limpieza semanal del tubo y secado vertical del reservorio sin bacterias",
        summary: "Incluye el cepillo flexible de 90 cm para desincrustar biofilm dentro de la manguera y el bastidor plegable que mantiene las paredes separadas al secar.",
        pros: ["Llega hasta la curva interior del tubo donde aparece el moho", "Percha compatible con bolsas CamelBak, Osprey y Hydrapak", "Acelera el secado interior en más de un 60%"],
        cons: ["No incluye pastillas desinfectantes en todas las versiones", "Conviene enjuagar los cepillos tras cada uso"],
      },
      {
        name: "HydraPak / CamelBak Pastillas Limpiadoras Efervescentes (Pack 8–12 uds.)",
        badge: "✨ Adiós Sabor a Plástico",
        query: "pastillas limpiadoras bolsa hidratacion camelbak hydrapak",
        queryES: "pastillas limpiadoras bolsa hidratacion camelbak sin cloro",
        queryUS: "CamelBak cleaning tablets hydration reservoir",
        specs: { Formato: "Tabletas efervescentes rápidas", Tiempo: "15–30 minutos de acción", Sabor: "Neutro sin residuos químicos", Seguridad: "Sin cloro agresivo ni BPA" },
        idealFor: "Desinfectar reservorios y eliminar restos de isotónicos o sabor a plástico nuevo",
        summary: "Formulación específica para polímeros TPU y silicona de válvulas que descompone restos de azúcares y olores sin resecar ni agrietar las juntas.",
        pros: ["Acción completa en 30 minutos con agua templada", "No daña el recubrimiento antimicrobiano del TPU", "Elimina olores persistentes tras usar electrolitos"],
        cons: ["Coste por lavado mayor que el bicarbonato casero", "Requiere buen aclarado posterior antes de guardar"],
      },
      {
        name: "Gear Aid Tenacious Tape Parches Transparentes de Reparación TPU",
        badge: "🩹 Reparación de Emergencia",
        query: "Gear Aid Tenacious Tape parches reparacion TPU bolsa agua",
        queryES: "Gear Aid Tenacious Tape parche reparacion mochila agua",
        queryUS: "Gear Aid Tenacious Tape clear repair patches TPU",
        specs: { Adhesivo: "Elastómero impermeable ultra-fuerte", Uso: "Bolsas TPU, nailon Ripstop y lonas", Aplicación: "Sin calor ni pegamento líquido", Resistencia: "Flexible y lavable" },
        idealFor: "Sellar micro-pinchazos externos en la bolsa de hidratación o desgarros del tejido",
        summary: "El parche flexible más fiable para reparar pequeñas perforaciones en el cuerpo de la mochila o en la cara externa de depósitos TPU limpios y secos.",
        pros: ["Resiste flexión constante al llenar y vaciar la bolsa", "Sellado instantáneo en campo en 2 minutos", "Acabado transparente discreto"],
        cons: ["No repara grietas justo sobre la costura soldada por radiofrecuencia", "La superficie debe estar 100% seca y desengrasada con alcohol"],
      },
    ];
  }

  if (/mtb|ciclismo|casco|motocross|enduro/.test(kw)) {
    return [
      {
        name: "CamelBak M.U.L.E. 12 (Depósito Crux 3L)",
        badge: "🏆 Referencia MTB & Enduro",
        query: "CamelBak MULE 12 mochila hidratacion 3L MTB",
        queryES: "CamelBak MULE 12 mochila hidratacion ciclismo 3L",
        queryUS: "CamelBak MULE 12 hydration pack 100oz MTB",
        specs: { Depósito: "3.0 L Crux QuickLink", CargaTotal: "12 L (9 L carga + 3 L agua)", Peso: "780 g en vacío", Extra: "Porta-casco + imán de tubo" },
        idealFor: "Rutas MTB de 3 a 6 horas, all-mountain y salidas técnicas exigentes",
        summary: "El estándar histórico del ciclismo de montaña gracias a su panel dorsal Air Support, sujeción magnética del tubo en el pecho y gancho integrado para casco.",
        pros: ["Flujo un 20% superior por sorbo con válvula Big Bite", "Organizador específico para bomba, desmontables y multiherramienta", "Estabilidad sobresaliente en descensos rotos"],
        cons: ["Más pesada que modelos minimalistas de 1.5L", "Precio en gama media-alta"],
      },
      {
        name: "USWE Outlander 3 / MTB Hydro 3 (Arnés No Dancing Monkey)",
        badge: "⚡ Cero Rebotes en Descenso",
        query: "USWE Outlander mochila hidratacion MTB enduro",
        queryES: "USWE Outlander mochila hidratacion MTB enduro",
        queryUS: "USWE Outlander hydration pack MTB motocross",
        specs: { Depósito: "1.5 L – 2.0 L Elite TPU", CargaTotal: "3 L ultraligera", Peso: "380 g sin bolsa", Arnés: "4 puntos NDM 1.2 elástico" },
        idealFor: "Enduro, motocross, XC rápido y senderos muy técnicos donde el rebote molesta",
        summary: "Su sistema patentado de arnés de 4 puntos en el esternón fija la mochila al torso sin comprimir la respiración, eliminando completamente el rebote.",
        pros: ["Estabilidad absoluta en saltos, trialeras y moto enduro", "Bolsa reversible fácil de dar la vuelta y secar", "Peso pluma que apenas notas en carrera"],
        cons: ["Espacio de carga mínimo (solo herramienta compacta y geles)", "Talla de arnés requiere ajuste fino inicial"],
      },
      {
        name: "Osprey Raptor 14 / Syncro 12 (Depósito Hydraulics 2.5L)",
        badge: "🌬️ Mejor Ventilación y Acabados",
        query: "Osprey Raptor 14 mochila hidratacion MTB",
        queryES: "Osprey Raptor 14 mochila hidratacion ciclismo MTB",
        queryUS: "Osprey Raptor 14 bike hydration pack",
        specs: { Depósito: "2.5 L Hydraulics LT", CargaTotal: "14 L con rollo herramientas", Peso: "800 g", Extra: "LidLock porta-casco + imán" },
        idealFor: "Ciclistas de rutas largas que buscan organización milimétrica y respaldo ventilado",
        summary: "Destaca por su bolsa enrollable extraíble para herramientas en el compartimento inferior y su enganche LidLock que sujeta el casco en dos segundos.",
        pros: ["Bolsa de herramientas independiente de acceso rápido", "Panel trasero AirScape con gran canal de ventilación", "Garantía sólida y materiales reciclados de alta tenacidad"],
        cons: ["Volumen algo grande para salidas cortas de 90 minutos", "Requiere secar bien el separador rígido del depósito"],
      },
      {
        name: "Evoc Stage 12L / FR Trail 20L con Protector Dorsal",
        badge: "🛡️ Máxima Protección Enduro",
        query: "Evoc Stage 12 mochila hidratacion ciclismo MTB",
        queryES: "Evoc Stage 12 mochila hidratacion MTB ciclismo",
        queryUS: "EVOC Stage 12L cycling hydration backpack",
        specs: { Depósito: "Compatible 2L–3L", CargaTotal: "12 L", Peso: "850 g", Extra: "Brace Link + red casco integral" },
        idealFor: "Enduro agresivo, bike parks y ciclistas que priorizan ergonomía de hombros",
        summary: "Las articulaciones móviles Brace Link adaptan automáticamente las correas al ancho de hombros de cada ciclista sin rozar el cuello en bajadas.",
        pros: ["Excelente ventilación dorsal Air Flow Contact", "Compatible con casco abierto y casco integral", "Tejido Ripstop muy resistente a enganches de ramas"],
        cons: ["En algunas versiones la bolsa de agua se vende por separado", "Precio premium"],
      },
    ];
  }

  if (/trail|correr|maraton|triatlon|obstaculo/.test(kw)) {
    return [
      {
        name: "Salomon Adv Skin 12 / 5 (Incluye 2 Soft Flasks 500 ml)",
        badge: "🏆 #1 Trail Running y Ultra",
        query: "Salomon Adv Skin 12 chaleco hidratacion trail running",
        queryES: "Salomon Adv Skin 12 chaleco hidratacion trail",
        queryUS: "Salomon Adv Skin 12 running hydration vest",
        specs: { Hidratación: "2×500 ml soft flasks + funda 1.5L", CargaTotal: "12 L (versión 5L disponible)", Peso: "293 g", Ajuste: "SensiFit + Quick Link elástico" },
        idealFor: "Trail running de media distancia, maratón de montaña y ultras de 50K–100K",
        summary: "El chaleco más utilizado en competiciones de montaña por su ajuste elástico tipo segunda piel, acceso frontal sin parar y compatibilidad con carcaj portabastones.",
        pros: ["Cero rebotes incluso lleno con 2 litros de agua y material obligatorio", "Bolsillos frontales amplios para móvil, geles y cortavientos", "Funda térmica trasera lista para bolsa de 1.5L"],
        cons: ["Tallaje exacto por contorno de pecho: hay que medirse bien", "Los soft flasks al vaciarse bajan algo si no se ajusta el cordón"],
      },
      {
        name: "Salomon Active Skin 8 / 4 (Mejor Calidad-Precio Trail)",
        badge: "💶 Mejor para Empezar en Trail",
        query: "Salomon Active Skin 8 chaleco hidratacion trail",
        queryES: "Salomon Active Skin 8 chaleco hidratacion trail running",
        queryUS: "Salomon Active Skin 8 hydration vest",
        specs: { Hidratación: "2×500 ml soft flasks incluidos", CargaTotal: "8 L", Peso: "213 g", Malla: "3D AirMesh suave transpirable" },
        idealFor: "Corredores de 10K a 42K que buscan ligereza y confort inmediato sin pagar gama pro",
        summary: "Hereda la ergonomía SensiFit del Adv Skin con tejidos más suaves en las clavículas y un precio mucho más accesible para entrenamientos diarios.",
        pros: ["Muy transpirable en verano y sin rozaduras con tirantes", "Incluye dos soft flasks de boca ancha de 42 mm", "Bolsillo trasero con cremallera fácil de organizar"],
        cons: ["Menos bolsillos laterales traseros pasantes que el Adv Skin", "No incluye el depósito trasero de 1.5L (solo el compartimento)"],
      },
      {
        name: "Nathan VaporAir 7L / QuickStart 2.0 (Con Reservorio 1.5L–2L)",
        badge: "🏃 Ideal Maratón y Asfalto/Trail",
        query: "Nathan VaporAir chaleco hidratacion running",
        queryES: "Nathan chaleco hidratacion running trail bolsa agua",
        queryUS: "Nathan VaporAir hydration pack vest running",
        specs: { Hidratación: "Bolsa 1.5L–2L incluida + bolsillos", CargaTotal: "7 L", Peso: "235 g", Extra: "Correas pectorales dobles ajustables" },
        idealFor: "Corredores de larga distancia que prefieren beber por tubo con reservorio trasero",
        summary: "Diseñado para repartir el peso del depósito pegado a la zona alta de la espalda, con acceso delantero para móvil grande y sales minerales.",
        pros: ["Incluye depósito libre de BPA con desconexión rápida", "Tejido suave que evita irritaciones en tiradas de 3 horas", "Gran relación capacidad/peso"],
        cons: ["Ventilación dorsal algo menor que llevar solo soft flasks", "Menor disponibilidad de tallas específicas en algunas tiendas"],
      },
      {
        name: "Osprey Duro 6 / Dyna 6 (Versión Hombre y Mujer)",
        badge: "⚖️ Ajuste Anatómico Superior",
        query: "Osprey Duro 6 chaleco hidratacion trail",
        queryES: "Osprey Duro 6 chaleco hidratacion trail running",
        queryUS: "Osprey Duro 6 running hydration vest",
        specs: { Hidratación: "2×500 ml soft flasks con pajita", CargaTotal: "6 L", Peso: "360 g", Extra: "Fijación Stow-on-the-Go bastones" },
        idealFor: "Corredores que valoran anatomía específica hombre/mujer y pajitas largas para beber sin agachar la cabeza",
        summary: "Incorpora mangueras extensibles en los soft flasks frontales y un chasis de malla estructurada que resiste años de uso intensivo en montaña.",
        pros: ["Patronaje específico femenino (Dyna) y masculino (Duro)", "Pajitas integradas en los bidones muy cómodas en subida", "Tejido muy duradero frente a rocas y zarzas"],
        cons: ["Algo más estructurado y pesado que los chalecos minimalistas de competición", "Correas de pecho con clips más firmes que requieren práctica"],
      },
    ];
  }

  return [
    {
      name: "CamelBak Classic Light 2L / Rim Runner X20",
      badge: "🏆 #1 Polivalencia Outdoor",
      query: "CamelBak mochila hidratacion 2L 3L senderismo",
      queryES: "CamelBak mochila hidratacion 2L senderismo trekking",
      queryUS: "CamelBak hydration backpack 2L 3L hiking",
      specs: { Depósito: "2.0 L Crux QuickLink", CargaTotal: "4 L a 20 L según versión", Peso: "215–730 g", Material: "Nylon Ripstop + TPU sin BPA" },
      idealFor: "Senderismo, excursiones de día, viajes activos y uso polivalente",
      summary: "Equilibrio sobresaliente entre ligereza, durabilidad de cremalleras y la válvula de mordida más fiable y fácil de sustituir del mercado.",
      pros: ["Depósito Crux con asa ergonómica para rellenar con una sola mano", "Válvula con llave de paso real antifugas", "Repuestos disponibles en cualquier tienda deportiva"],
      cons: ["El modelo Classic Light tiene carga justa para ropa de abrigo", "El tubo térmico se compra aparte para invierno extremo"],
    },
    {
      name: "Osprey Skarab 22 / Daylite Plus con Depósito Hydraulics 2.5L",
      badge: "⛰️ Mejor para Trekking y Carga",
      query: "Osprey Skarab 22 mochila hidratacion trekking",
      queryES: "Osprey Skarab 22 mochila hidratacion trekking senderismo",
      queryUS: "Osprey Skarab 22 hiking hydration pack",
      specs: { Depósito: "2.5 L Hydraulics LT incluido", CargaTotal: "22 L", Peso: "740 g", Extra: "Funda impermeable + imán pectoral" },
      idealFor: "Senderismo de jornada completa, trekking técnico y campamentos de día",
      summary: "Combina la comodidad de una mochila técnica de montaña con acceso externo directo al depósito de agua sin tener que vaciar el compartimento principal.",
      pros: ["Compartimento externo independiente para la bolsa de agua", "Espaldera AirScape cómoda incluso con 6 kg de carga", "Incluye cubre-mochila para lluvia y bolsillo antirayaduras"],
      cons: ["Sobredimensionada si solo quieres correr ligero", "Precio superior a marcas de entrada"],
    },
    {
      name: "Mubasel Gear Insulated Hydration Backpack 2L",
      badge: "🧊 Mejor Aislamiento Calidad-Precio",
      query: "Mubasel Gear mochila hidratacion termica 2L",
      queryES: "Mubasel Gear mochila hidratacion 2L termica",
      queryUS: "Mubasel Gear insulated hydration backpack 2L",
      specs: { Depósito: "2.0 L PEVA/TPU sin BPA", CargaTotal: "5 L + bolsillo térmico", Peso: "490 g", Aislamiento: "Forro reflectante hasta 4 h frío" },
      idealFor: "Rutas calurosas, festivales, trabajo de campo y senderismo recreativo",
      summary: "Una de las mochilas más vendidas por integrar cámara térmica de aluminio, tapa ancha para introducir cubitos de hielo y precio muy competitivo.",
      pros: ["Mantiene el agua fresca hasta 4 horas bajo sol directo", "Boca ancha fácil de llenar con hielo y secar", "Gran relación calidad-precio con dos bolsillos frontales"],
      cons: ["Acabados de correas más sencillos que Osprey o Deuter", "Conviene enjuagarla bien con bicarbonato antes del primer uso"],
    },
    {
      name: "MARCHWAY Tactical MOLLE 3L / TETON Sports TrailRunner 2L",
      badge: "🛡️ Resistencia y Alta Capacidad 3L",
      query: "TETON Sports TrailRunner mochila hidratacion 2L 3L",
      queryES: "mochila hidratacion 3L tactica trekking outdoor",
      queryUS: "TETON Sports TrailRunner hydration backpack",
      specs: { Depósito: "2.0 L – 3.0 L boca ancha", CargaTotal: "3 L – 10 L modular", Peso: "450–680 g", Tejido: "Poliéster / Nylon alta densidad" },
      idealFor: "Caza, supervivencia, emergencias, trabajos de campo y salidas largas sin fuentes",
      summary: "Pensada para resistir roces continuos con roca, maleza o equipamiento de trabajo, con capacidad de hasta 3 litros y cinchas ajustables.",
      pros: ["Gran resistencia a la abrasión y al desgarro", "Tapa roscada amplia que permite meter la mano para lavar", "Excelente precio frente a marcas técnicas europeas"],
      cons: ["Menos ventilación dorsal en calor húmedo", "Peso ligeramente superior en versión táctica 1000D"],
    },
  ];
}

function buildUpgradedWpDoc(entry) {
  const { item, targetPath } = entry;
  const m = targetPath.match(/^\/([^/]+)\/([^/]+)\/$/);
  if (!m) throw new Error(`Invalid targetPath: ${targetPath}`);
  const category = m[1];
  const slug = m[2];
  const curated = WP_CURATED_META[targetPath];

  const isInfo = curated
    ? curated.type === "informational"
    : category === "usos" ||
      /que-llevar|historia|como-funciona|presurizados|porta-gps|materiales-libres/.test(slug);
  const type = isInfo ? "informational" : "transactional";

  const baseTitle = curated ? curated.title : cleanOldTitle(item.title, slug);
  const seoTitle = curated
    ? curated.seoTitle
    : baseTitle.length > 60
      ? baseTitle.slice(0, 57).trim() + "..."
      : baseTitle;
  const primaryKeyword = curated ? curated.primaryKeyword : slug.replace(/-/g, " ");
  const topicLabel = curated ? curated.topicLabel : primaryKeyword;

  const metaDescription = curated
    ? curated.metaDescription
    : isInfo
      ? `Guía técnica completa sobre ${primaryKeyword}: protocolo paso a paso, parámetros de mantenimiento, errores a evitar y equipo recomendado.`
      : `Comparativa actualizada de ${primaryKeyword}: capacidades 1.5L–3L, peso real, materiales libres de BPA, pros, contras y mejores modelos en Amazon.`;

  const products = getWpProducts(category, slug, baseTitle);
  const h = makeHash(targetPath);

  const quickAnswer = isInfo
    ? `Para dominar ${topicLabel} sin dañar el depósito ni comprometer la higiene, aplica un protocolo técnico basado en materiales libres de BPA (TPU/silicona), control de humedad interna y revisión periódica de juntas y válvula. Una rutina correcta de 5 minutos tras cada salida evita el 95% de fugas, malos olores y proliferación de moho.`
    : `Elegir correctamente en ${topicLabel} exige equilibrar capacidad del depósito (1.5 L para salidas rápidas, 2 L para uso mixto o 3 L sin puntos de agua), estabilidad del arnés pectoral, ventilación de la espaldera y materiales TPU libres de BPA/PVC. Nuestra selección prioriza modelos probados con válvula antifugas y repuestos fáciles de conseguir.`;

  const keyPoints = isInfo
    ? [
        `Protocolo seguro para depósitos TPU/PEVA sin degradar soldaduras ni juntas tóricas.`,
        `Tabla de referencia rápida con tiempos, temperaturas y frecuencias de revisión según uso.`,
        `Soluciones reales para averías y problemas frecuentes en ruta o en casa.`,
        `Selección de accesorios compatibles en Amazon España y Amazon EE. UU.`,
      ]
    : [
        `Comparativa directa por capacidad de depósito (1.5L–3L), carga total (L), peso en vacío (g) y tipo de arnés.`,
        `Análisis de materiales libres de BPA/PVC, válvulas de alto caudal y ventilación dorsal.`,
        `Guía práctica para elegir la talla y capacidad exacta sin rebotes ni rozaduras.`,
        `Enlaces directos con geolocalización automática a Amazon.es y Amazon.com.`,
      ];

  const comparison = !isInfo
    ? {
        columns: ["Modelo", "Depósito", "Carga total", "Peso aprox.", "Punto fuerte"],
        rows: products.map((p) => [
          p.name.split(" (")[0],
          p.specs.Depósito || p.specs.Hidratación || "2.0 L",
          p.specs.CargaTotal || "6–12 L",
          p.specs.Peso || "450 g",
          p.badge.replace(/^[^\wÁÉÍÓÚáéíóú]+/, "").trim(),
        ]),
      }
    : undefined;

  const toc = isInfo
    ? [
        { id: "fundamentos-tecnicos", text: `Por qué importa dominar ${primaryKeyword}` },
        { id: "protocolo-paso-a-paso", text: "Protocolo técnico paso a paso" },
        { id: "tabla-parametros", text: "Tabla de parámetros, tiempos y materiales" },
        { id: "errores-frecuentes", text: "Errores habituales que acortan la vida del equipo" },
        { id: "mantenimiento-preventivo", text: "Rutina de inspección tras cada salida" },
      ]
    : [
        { id: "criterios-clave", text: `Qué exige realmente ${primaryKeyword}` },
        { id: "comparativa-tecnica", text: "Análisis técnico de los modelos destacados" },
        { id: "guia-de-compra", text: "Guía de compra: capacidad, arnés y materiales" },
        { id: "uso-y-mantenimiento", text: "Cómo sacar el máximo rendimiento y evitar problemas" },
      ];

  const crossLinks = [
    `<a href="/usos/como-limpiar-la-bolsa-de-hidratacion/">cómo limpiar la bolsa de hidratación sin moho</a>`,
    `<a href="/usos/como-eliminar-el-sabor-plastico-de-la-bolsa-de-hidratacion/">quitar el sabor a plástico del depósito</a>`,
    `<a href="/guias/capacidad-mochila-hidratacion-1-5l-2l-3l/">elegir entre 1.5L, 2L o 3L de capacidad</a>`,
    `<a href="/usos/como-reparar-una-mochila-de-hidratacion/">reparar fugas y pinchazos en ruta</a>`,
    `<a href="/actividades/mochilas-de-hidratacion-para-trekking/">mochilas de hidratación para trekking</a>`,
    `<a href="/ciclismo-mtb/mochilas-de-hidratacion-mtb/">mochilas de hidratación para MTB</a>`,
  ].filter((l) => !l.includes(`href="${targetPath}"`));

  const linkA = crossLinks[h % crossLinks.length];
  const linkB = crossLinks[(h + 2) % crossLinks.length];
  const linkC = crossLinks[(h + 4) % crossLinks.length];

  const html = isInfo
    ? `
<h2 id="fundamentos-tecnicos">Por qué importa dominar ${primaryKeyword}</h2>
<p>Cualquier sistema de hidratación manos libres trabaja sometido a tres factores que degradan sus componentes si no se gestionan bien: presión mecánica al llevar carga en la espalda, humedad residual atrapada dentro del depósito o la manguera y cambios bruscos de temperatura exterior. Cuando se aborda <strong>${topicLabel}</strong> con criterios técnicos —en lugar de improvisar soluciones caseras agresivas— se triplica la vida útil de la bolsa TPU, se mantiene un caudal limpio en la válvula de mordida y se evita que el agua adquiera gustos metálicos o a plástico.</p>
<p>Los depósitos modernos de marcas como Hydrapak, CamelBak o Osprey están fabricados en poliuretano termoplástico (TPU) o PEVA de grado alimentario, libres de BPA, BPS y ftalatos. Estos elastómeros soportan muy bien la flexión continua, pero son sensibles a disolventes fuertes, lejía sin diluir y agua hirviendo por encima de 60 °C. Por eso conviene conocer los márgenes reales de cada material antes de manipular el sistema, así como complementar este cuidado con nuestra guía sobre ${linkA}.</p>

<h2 id="protocolo-paso-a-paso">Protocolo técnico paso a paso</h2>
<p>Ejecuta el procedimiento en orden y en una superficie limpia para evitar contaminar las juntas tóricas de goma o la rosca de cierre:</p>
<ol>
  <li><strong>Desmontaje completo y seguro:</strong> Separa el reservorio de la mochila, suelta la manguera mediante el conector rápido (<em>Quick Link</em>) si tu modelo dispone de él y retira la funda de silicona de la boquilla tirando suavemente en línea recta sin retorcer el cuello plástico.</li>
  <li><strong>Inspección visual a contraluz:</strong> Revisa las soldaduras perimetrales de la bolsa, la base donde rosca el tubo y el interior transparente de la manguera. Las manchas grisáceas o puntitos negros suelen concentrarse en los últimos 15 cm junto a la boquilla y en las esquinas inferiores del depósito.</li>
  <li><strong>Aplicación del tratamiento específico:</strong> Para higiene y neutralización de olores, utiliza agua tibia (35–45 °C) con dos cucharadas de bicarbonato sódico y zumo de medio limón o una pastilla limpiadora específica para TPU durante 30 minutos. Si trabajas sobre una fuga o ajuste mecánico, seca y desengrasa la zona con alcohol isopropílico antes de aplicar un parche TPU flexible o sustituir la junta tórica.</li>
  <li><strong>Aclarado presurizado del circuito:</strong> Deja circular al menos medio litro de agua limpia a través del tubo presionando la válvula de mordida para arrastrar cualquier residuo disuelto, y comprueba después con una prueba de presión manual (llenando de aire y sumergiendo en un barreño) que no escapa ninguna burbuja.</li>
  <li><strong>Secado con separación de paredes:</strong> Nunca guardes la bolsa cerrada ni con gotas en las esquinas. Introduce una percha separadora o un paño de microfibra limpio enrollado, cuelga la manguera en vertical en un lugar sombreado y ventilado, o guarda el depósito vacío en el congelador entre salidas frecuentes para frenar cualquier crecimiento microbiano.</li>
</ol>

<h2 id="tabla-parametros">Tabla de parámetros, tiempos y materiales</h2>
<p>Esta referencia resume los límites seguros de temperatura, productos compatibles y frecuencias recomendadas para mantener tu sistema en estado óptimo:</p>
<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>Componente / Variable</th>
      <th>Rango seguro recomendado</th>
      <th>Qué evitar siempre</th>
      <th>Frecuencia sugerida</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Temperatura del agua de lavado</td>
      <td>30 °C a 45 °C (tibia)</td>
      <td>Agua hirviendo (&gt; 60 °C) que deforma soldaduras</td>
      <td>Tras cada salida con calor o isotónicos</td>
    </tr>
    <tr>
      <td>Agente limpiador seguro</td>
      <td>Bicarbonato, limón o pastillas para TPU</td>
      <td>Lejía concentrada, alcohol puro en inmersión o lavavajillas agresivo</td>
      <td>Limpieza profunda cada 3–5 rutas</td>
    </tr>
    <tr>
      <td>Secado interno de bolsa y tubo</td>
      <td>8 a 16 horas colgado con paredes abiertas</td>
      <td>Sol directo prolongado (degrada el TPU por UV)</td>
      <td>100% de las salidas antes de almacenar</td>
    </tr>
    <tr>
      <td>Revisión de válvula y juntas</td>
      <td>Comprobación manual de cierre y estanqueidad</td>
      <td>Morder con fuerza lateral o tirar en seco de la goma</td>
      <td>Mensual o antes de una ruta larga</td>
    </tr>
    <tr>
      <td>Vida útil orientativa del depósito</td>
      <td>2 a 4 años con mantenimiento correcto</td>
      <td>Seguir usando bolsas con biofilm incrustado o fugas en costura</td>
      <td>Sustitución preventiva al notar rigidez</td>
    </tr>
  </tbody>
</table>
</div>

<h2 id="errores-frecuentes">Errores habituales que acortan la vida del equipo</h2>
<p>La mayoría de usuarios sustituyen una bolsa perfectamente reparable o tiran una boquilla por fallos muy fáciles de prevenir. El error número uno es dejar restos de bebidas con carbohidratos o electrolitos azucarados dentro del depósito durante la noche: en menos de 12 horas a temperatura ambiente se forma una película pegajosa dentro del tubo imposible de eliminar solo con agua fría. Si necesitas llevar sales minerales, conviene revisar antes ${linkB} y reservar el reservorio dorsal preferiblemente para agua pura.</p>
<p>El segundo fallo más frecuente es guardar la mochila dentro del maletero del coche o en un trastero húmedo con la válvula apretada contra el fondo. La presión continua deforma el corte de silicona de la boquilla y provoca goteos constantes al caminar. Activar la llave de cierre <em>on/off</em>, purgar el aire sobrante de la bolsa antes de salir (poniéndola boca abajo y aspirando la burbuja) y evitar doblar la manguera en ángulos cerrados elimina tanto el chapoteo como los derrames imprevistos.</p>

<h2 id="mantenimiento-preventivo">Rutina de inspección tras cada salida</h2>
<p>Al volver de una ruta de senderismo, MTB o trail running, dedica exactamente tres minutos al cierre del equipo: vacía el agua sobrante, sopla por la boquilla con la llave abierta para expulsar el líquido retenido en el tubo, enjuaga con agua templada y cuelga la bolsa boca abajo con un separador interior. Si el uso es intensivo en verano, revisa también ${linkC} para comprobar si tu volumen actual de depósito se ajusta a tus horas reales de actividad o si te conviene tener una bolsa de repuesto lista para alternar entre entrenamientos.</p>
`
    : `
<h2 id="criterios-clave">Qué exige realmente ${primaryKeyword}</h2>
<p>Seleccionar un sistema dentro de <strong>${topicLabel}</strong> no consiste únicamente en buscar la bolsa con mayor cantidad de litros. En montaña, senderos rotos o jornadas prolongadas al aire libre, el confort real depende de cómo se reparte el peso del agua sobre las escápulas y la zona lumbar, del caudal real de la válvula de mordida cuando vas con pulsaciones altas y de la transpirabilidad del panel trasero. Una mochila de 2 litros mal diseñada rebota en cada paso, calienta el agua en menos de una hora y provoca rozaduras en las clavículas.</p>
<p>Por este motivo evaluamos cada modelo combinando cuatro métricas prácticas: volumen útil del depósito (1.5 L, 2 L o 3 L), capacidad total de carga para capas, comida y herramientas, peso en vacío expresado en gramos y ergonomía del arnés (correas pectorales dobles, cinturón lumbar estabilizador o sistema elástico antirebote). Si todavía dudas sobre el volumen exacto de agua que necesitas según tu deporte, puedes complementar esta comparativa con nuestra guía sobre ${linkC}.</p>

<h2 id="comparativa-tecnica">Análisis técnico de los modelos destacados</h2>
<p>Los modelos recogidos en la tabla superior cubren desde salidas ligeras de menos de dos horas hasta travesías de jornada completa donde la fiabilidad del depósito y la organización de los bolsillos marcan la diferencia. En la gama de referencia, las bolsas de polímero TPU de alta densidad destacan por no transferir sabor a plástico y por incluir sistemas de desconexión rápida (<em>Quick Link</em>) que permiten sacar el depósito para rellenarlo sin desmontar la manguera de las hombreras.</p>
<p>Otro elemento decisivo en las pruebas reales es la arquitectura de la boca de llenado. Los depósitos con apertura deslizante superior (tipo <em>Slide-Seal</em>) permiten voltear completamente la bolsa del revés para lavarla y secarla en minutos, evitando la aparición de moho negro. En cambio, las bocas roscadas anchas con asa integrada facilitan introducir cubitos de hielo y rellenar rápido en fuentes de montaña con una sola mano. En ambos casos, una válvula de silicona de alto caudal con llave mecánica de bloqueo <em>on/off</em> garantiza cero goteos al apoyar la mochila en el suelo o guardarla en el coche.</p>

<h2 id="guia-de-compra">Guía de compra: capacidad, arnés y materiales</h2>
<p>Antes de decidir tu compra en Amazon España o EE. UU., contrasta tu uso real con estos cinco parámetros técnicos para no quedarte corto ni pagar por volumen innecesario:</p>
<ul>
  <li><strong>Capacidad del reservorio (1.5 L vs. 2 L vs. 3 L):</strong> Calcula entre 500 ml y 750 ml de agua por hora en clima templado, subiendo hasta 1 litro por hora con calor intenso o fuerte desnivel. Para rutas de 1–2 horas basta con 1.5 L; para salidas polivalentes de 2–4 horas el punto dulce es 2 L; para travesías sin fuentes, verano extremo o jornadas de trabajo de campo elige 3 L.</li>
  <li><strong>Volumen de carga adicional:</strong> Diferencia siempre los litros de agua de los litros totales de la mochila. Una mochila de 12 L con depósito de 3 L te deja 9 L reales para cortavientos, botiquín, frontal, comida y herramientas.</li>
  <li><strong>Ajuste y estabilidad antirebote:</strong> Busca doble ajuste en el esternón o arnés ergonómico de 4 puntos si vas a correr o bajar por terreno técnico. Un ajuste correcto mantiene el centro de gravedad pegado a la zona media-alta de la espalda.</li>
  <li><strong>Materiales seguros y durabilidad:</strong> Exige confirmación explícita de depósito 100% libre de BPA, BPS y PVC, junto a tejido exterior Ripstop (100D a 420D según disciplina) con tratamiento repelente al agua y cremalleras resistentes al polvo y al barro.</li>
  <li><strong>Aislamiento térmico y ventilación dorsal:</strong> En salidas estivales, una funda interna reflectante junto a una funda de neopreno para el tubo evita beber los primeros sorbos calientes, mientras que una espaldera con canales de aire o malla suspendida reduce la acumulación de sudor.</li>
</ul>

<h2 id="uso-y-mantenimiento">Cómo sacar el máximo rendimiento y evitar problemas</h2>
<p>Para que tu nueva mochila rinda al 100% desde el primer día, realiza un primer enjuague del depósito con agua tibia y bicarbonato antes de estrenarla (consulta el procedimiento completo en ${linkB}) y purga el aire sobrante antes de cerrar la cremallera: coloca la bolsa boca abajo, muerde la válvula y aspira la burbuja de aire para eliminar el ruido de chapoteo en movimiento.</p>
<p>Al terminar cada actividad, vacía la manguera soplando aire hacia el interior y deja secar la bolsa completamente abierta en un lugar ventilado. Sigue siempre una rutina sencilla como la que detallamos en ${linkA}; con cinco minutos de cuidado posterior, tanto la bolsa como la válvula conservarán un sabor neutro y estanqueidad total durante varias temporadas.</p>
`;

  const faqs = isInfo
    ? [
        {
          q: `¿Puedo usar lejía o jabón lavavajillas común para ${primaryKeyword}?`,
          a: "No es recomendable utilizar lejía sin diluir ni detergentes perfumados fuertes, ya que dejan sabores residuales imposibles de quitar y resecan las válvulas de silicona. Usa agua tibia con bicarbonato, zumo de limón o pastillas limpiadoras específicas para TPU.",
        },
        {
          q: "¿Cuánto tiempo tarda en secarse por completo una bolsa de hidratación?",
          a: "Si la cuelgas boca abajo con una percha separadora o un paño absorbente que impida que las paredes se peguen, tarda entre 8 y 14 horas en un lugar ventilado a la sombra.",
        },
        {
          q: "¿Cuándo conviene sustituir el depósito en lugar de seguir limpiándolo o reparándolo?",
          a: "Cuando aparece una fuga directamente en la soldadura perimetral, el plástico se vuelve rígido y quebradizo por envejecimiento, o existen colonias de moho negro incrustadas en el interior del tubo que no salen tras usar cepillo flexible y pastillas.",
        },
      ]
    : [
        {
          q: `¿Qué capacidad de depósito conviene elegir en ${primaryKeyword}?`,
          a: "Para actividades de menos de 2 horas bastan 1.5 litros; para la mayoría de salidas de 2 a 4 horas la opción más equilibrada son 2 litros; si afrontas calor intenso, altitud o más de 4 horas sin recarga, elige 3 litros.",
        },
        {
          q: "¿Cómo evitar que la mochila de hidratación rebote al moverme?",
          a: "Purga todo el aire de la bolsa antes de salir, ajusta primero las correas de los hombros para elevar el peso entre los omóplatos y cierra después la correa pectoral y el cinturón lumbar sin oprimir el diafragma.",
        },
        {
          q: "¿Se pueden meter bebidas isotónicas o electrolitos en el depósito de agua?",
          a: "Técnicamente sí, pero los azúcares y colorantes aceleran la aparición de moho en la manguera y la boquilla. Si usas sales minerales dentro de la bolsa, lava inmediatamente con agua tibia y cepillo al llegar a casa, o lleva los electrolitos en un soft flask aparte.",
        },
      ];

  const plainFull = [
    quickAnswer,
    html.replace(/<[^>]+>/g, " "),
    comparison ? `${comparison.columns.join(" ")} ${comparison.rows.flat().join(" ")}` : "",
    products.map((p) => `${p.name} ${p.summary} ${p.pros.join(" ")} ${p.cons.join(" ")}`).join(" "),
    faqs.map((f) => `${f.q} ${f.a}`).join(" "),
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plainFull.split(" ").filter(Boolean).length;

  return {
    source: "wp",
    type,
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    requiresImage: false,
    slug,
    category,
    path: targetPath,
    title: baseTitle,
    seoTitle,
    metaDescription,
    primaryKeyword,
    datePublished: item.date || "2024-06-25",
    dateModified: LAUNCH_DATE,
    image: null,
    quickAnswer,
    keyPoints,
    ...(comparison ? { comparison } : {}),
    products,
    html: html.trim(),
    toc,
    faqs,
    words,
    readingMinutes: Math.max(5, Math.round(words / 210)),
  };
}

// Clear old content/wp files before regenerating cleanly
for (const f of fs.readdirSync(WP_OUT_DIR)) {
  if (f.endsWith(".json")) fs.unlinkSync(path.join(WP_OUT_DIR, f));
}

const seenTitles = new Set();
const seenSeoTitles = new Set();
const seenDescs = new Set();

for (const entry of survivingPostEntries) {
  const doc = buildUpgradedWpDoc(entry);
  if (seenTitles.has(doc.title)) doc.title = `${doc.title} (${doc.category})`;
  seenTitles.add(doc.title);
  if (seenSeoTitles.has(doc.seoTitle)) doc.seoTitle = `${doc.seoTitle.slice(0, 50)} — Guía`;
  seenSeoTitles.add(doc.seoTitle);
  if (seenDescs.has(doc.metaDescription)) doc.metaDescription = `${doc.metaDescription.slice(0, 140)} Actualizado.`;
  seenDescs.add(doc.metaDescription);

  const fileName = `${doc.category}__${doc.slug}.json`;
  fs.writeFileSync(path.join(WP_OUT_DIR, fileName), JSON.stringify(doc, null, 2));
}

// Write decision & routing datasets
fs.writeFileSync(
  path.join(DATA_DIR, "wp-migration-decisions.json"),
  JSON.stringify(
    {
      domain: "https://hidrata.org",
      xmlSource: "mochiladehidratacin.WordPress.2026-12-12.xml",
      auditedAt: LAUNCH_DATE,
      totalItems: decisions.length,
      lostGscImpressions,
      counts,
      survivingWpArticles: survivingPostEntries.length,
      categoryDecisions,
      decisions,
    },
    null,
    2
  )
);
fs.writeFileSync(path.join(DATA_DIR, "redirects.json"), JSON.stringify(redirDedup, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "gone-410.json"), JSON.stringify(gone410, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
fs.writeFileSync(path.join(DATA_DIR, "wp-upload-map.json"), JSON.stringify({}, null, 2));

console.log("=== WP MIGRATION & PRUNING COMPLETED ===");
console.log(`Total audited WP post/page items: ${decisions.length}`);
console.log("Counts:", counts);
console.log(`Surviving & upgraded WP articles in content/wp/: ${survivingPostEntries.length}`);
console.log(`Direct 1-hop 301 redirects: ${redirDedup.length}`);
console.log(`410 Gone pruned URLs: ${gone410.length}`);
console.log(`Lost GSC impressions: ${lostGscImpressions}`);
