#!/usr/bin/env node
/**
 * Master SEO Map & 8-Month Daily ISR Drip Calendar Generator for hidrata.org
 *
 * Produces data/seo-plan.json (JSONL: 1 JSON object per line, 1,600 lines total):
 *   - 800 transactional + 800 informational = 1,600 unique Spanish articles
 *   - 0% overlap with all 65 surviving WordPress articles in content/wp/
 *   - Exactly 20 flagship transactional articles marked requiresImage: true (all in Day-1 Wave)
 *   - Day-1 Initial Active Wave (20% = 320: 160 trans + 160 info) -> seoStatus: "indexed", releaseAt: "2026-12-12"
 *   - 8-Month Daily Drip Vault (80% = 1,280: 640 trans + 640 info) -> seoStatus: "vault",
 *     160/month across 240 days (2026-12-13 .. 2027-08-09) in [5, 5, 6] daily pattern,
 *     strict Round-Robin across all 12 hubs alternating transactional/informational.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const OUT_PATH = path.join(ROOT, "data", "seo-plan.json");
const LAUNCH_DATE = "2026-12-12";

// Load existing WP paths/slugs/keywords for 0% cannibalization gate
const wpPaths = new Set();
const wpSlugs = new Set();
const wpKeywords = new Set();
if (fs.existsSync(WP_DIR)) {
  for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json"))) {
    const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
    wpPaths.add(doc.path);
    wpSlugs.add(doc.slug);
    wpKeywords.add(norm(doc.primaryKeyword || ""));
  }
}

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(s) {
  return norm(s)
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 68)
    .replace(/-$/, "");
}

function capFirst(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

// Target quotas matching the approved Master Plan
const QUOTAS = {
  actividades: { trans: 90, info: 85, imgs: 3 },
  "chalecos-trail": { trans: 100, info: 90, imgs: 3 },
  "ciclismo-mtb": { trans: 90, info: 80, imgs: 3 },
  "bolsas-y-reservorios": { trans: 85, info: 85, imgs: 2 },
  "soft-flasks-y-botellas": { trans: 85, info: 75, imgs: 2 },
  "rinoneras-y-cinturones": { trans: 75, info: 65, imgs: 2 },
  "filtrado-y-potabilizacion": { trans: 80, info: 80, imgs: 2 },
  "electrolitos-y-hidratacion": { trans: 65, info: 95, imgs: 1 },
  resenas: { trans: 85, info: 35, imgs: 2 },
  usos: { trans: 15, info: 45, imgs: 0 },
  guias: { trans: 15, info: 35, imgs: 0 },
  tecnologia: { trans: 15, info: 30, imgs: 0 },
};

// 20 Flagship Transactional Articles with Verified Custom Outdoor Photo Briefs
const FLAGSHIP_20 = [
  // actividades (3)
  {
    category: "actividades",
    slug: "mejores-mochilas-hidratacion-bikepacking-gravel",
    primaryKeyword: "mejores mochilas hidratacion bikepacking gravel",
    suggestedTitle: "Mejores mochilas de hidratación para bikepacking y gravel de larga distancia",
    focusEntity: "bikepacking y gravel",
    imageSubject: "a sleek slate-blue gravel hydration backpack with insulated drinking tube strapped cleanly on a weathered alpine timber post beside a gravel bike on a sunlit mountain pass",
    imageAltBase: "Mochila de hidratación técnica para bikepacking y gravel en puerto de montaña",
  },
  {
    category: "actividades",
    slug: "mejores-mochilas-hidratacion-esqui-travesia",
    primaryKeyword: "mejores mochilas hidratacion esqui de travesia",
    suggestedTitle: "Mejores mochilas de hidratación para esquí de travesía y nieve sin congelación",
    focusEntity: "esquí de travesía y nieve",
    imageSubject: "an alpine winter ski-touring hydration backpack with neoprene-insulated hose routed inside the shoulder harness resting on crisp snow overlooking sunlit Dolomite mountain peaks",
    imageAltBase: "Mochila de hidratación térmica con tubo aislado para esquí de travesía",
  },
  {
    category: "actividades",
    slug: "mejores-mochilas-hidratacion-festivales-verano",
    primaryKeyword: "mejores mochilas hidratacion festivales y conciertos",
    suggestedTitle: "Mejores mochilas de hidratación antirrobo y ligeras para festivales de verano",
    focusEntity: "festivales de verano y conciertos al aire libre",
    imageSubject: "a compact lightweight anti-theft hydration backpack with hidden rear pocket and clear drinking tube resting on a wooden bench overlooking a warm golden-hour outdoor meadow",
    imageAltBase: "Mochila de hidratación compacta y ligera para festivales y actividades de verano",
  },
  // chalecos-trail (3)
  {
    category: "chalecos-trail",
    slug: "mejores-chalecos-hidratacion-trail-running-12l",
    primaryKeyword: "mejores chalecos hidratacion trail running 12l",
    suggestedTitle: "Mejores chalecos de hidratación de 12L para ultras y trail running técnico",
    focusEntity: "chalecos de hidratación 12L para ultratrail",
    imageSubject: "a technical 12-liter trail running hydration vest equipped with two 500ml transparent soft flasks and collapsible trekking poles resting on a granite mountain boulder above a pine valley",
    imageAltBase: "Chaleco de hidratación de 12 litros con soft flasks para ultratrail",
  },
  {
    category: "chalecos-trail",
    slug: "mejores-chalecos-hidratacion-mujer-trail",
    primaryKeyword: "mejores chalecos hidratacion mujer trail running",
    suggestedTitle: "Mejores chalecos de hidratación para mujer: ajuste anatómico sin rozaduras",
    focusEntity: "chalecos de hidratación anatómicos para mujer",
    imageSubject: "a woman-specific ergonomic trail running hydration vest with soft-mesh straps and twin angled soft flasks laid flat on a sunlit cedar deck beside mountain trail running shoes",
    imageAltBase: "Chaleco de hidratación anatómico para mujer con bidones blandos frontales",
  },
  {
    category: "chalecos-trail",
    slug: "mejores-chalecos-hidratacion-5l-carreras-rapidas",
    primaryKeyword: "mejores chalecos hidratacion 5l trail",
    suggestedTitle: "Mejores chalecos de hidratación 5L ultraligeros para 10K, media y maratón",
    focusEntity: "chalecos de hidratación 5L ultraligeros",
    imageSubject: "an ultralight 5-liter breathable black-and-lime running hydration vest with twin front soft flasks photographed on a red-earth mountain singletrack at sunrise",
    imageAltBase: "Chaleco de hidratación ultraligero de 5L para carreras rápidas de montaña",
  },
  // ciclismo-mtb (3)
  {
    category: "ciclismo-mtb",
    slug: "mejores-mochilas-hidratacion-enduro-protector-dorsal",
    primaryKeyword: "mejores mochilas hidratacion enduro protector dorsal",
    suggestedTitle: "Mejores mochilas de hidratación para enduro MTB con protector dorsal CE",
    focusEntity: "mochilas MTB enduro con protector dorsal CE",
    imageSubject: "a rugged MTB enduro hydration pack with ventilated back panel, helmet carry straps and magnetic hose clip beside an enduro mountain bike on a forest pine singletrack",
    imageAltBase: "Mochila de hidratación para enduro MTB con protección dorsal y porta-casco",
  },
  {
    category: "ciclismo-mtb",
    slug: "mejores-mochilas-hidratacion-mtb-sin-rebote",
    primaryKeyword: "mejores mochilas hidratacion mtb sin rebote",
    suggestedTitle: "Mejores mochilas de hidratación MTB con arnés de 4 puntos sin rebote",
    focusEntity: "mochilas MTB con arnés antirebote",
    imageSubject: "a compact aerodynamic mountain biking hydration pack with four-point chest harness and bite valve clip placed on a mossy rock next to a dusty forest trail",
    imageAltBase: "Mochila de hidratación MTB compacta con arnés de 4 puntos antirebote",
  },
  {
    category: "ciclismo-mtb",
    slug: "mejores-mochilas-hidratacion-emtb-bateria-extra",
    primaryKeyword: "mejores mochilas hidratacion emtb bateria",
    suggestedTitle: "Mejores mochilas de hidratación para e-MTB con compartimento de batería extra",
    focusEntity: "mochilas e-MTB con compartimento estabilizador de batería",
    imageSubject: "a structured e-MTB hydration backpack with padded center battery compartment and 3L hydration tube resting on a rocky mountain lookout beside an electric mountain bike",
    imageAltBase: "Mochila de hidratación para e-MTB con compartimento acolchado para batería",
  },
  // bolsas-y-reservorios (2)
  {
    category: "bolsas-y-reservorios",
    slug: "mejores-bolsas-hidratacion-2l-universales-sin-bpa",
    primaryKeyword: "mejores bolsas hidratacion 2l universales sin bpa",
    suggestedTitle: "Mejores bolsas de hidratación universales de 2L libres de BPA con cierre deslizante",
    focusEntity: "bolsas de hidratación TPU 2L universales",
    imageSubject: "a crystal-clear 2-liter TPU hydration water bladder with top slide-seal closure, quick-disconnect insulated hose and silicone bite valve photographed on a clean natural stone slab outdoors",
    imageAltBase: "Bolsa de hidratación TPU de 2 litros libre de BPA con cierre deslizante",
  },
  {
    category: "bolsas-y-reservorios",
    slug: "mejores-reservorios-hidratacion-3l-expedicion",
    primaryKeyword: "mejores reservorios hidratacion 3l",
    suggestedTitle: "Mejores depósitos y reservorios de hidratación de 3L para travesías largas",
    focusEntity: "reservorios de agua 3L de alta resistencia",
    imageSubject: "a heavy-duty 3-liter baffled TPU hydration reservoir filled with fresh water showing internal center baffle and high-flow bite valve next to a trekking backpack in morning mountain light",
    imageAltBase: "Reservorio de hidratación de 3 litros con tabique interior antifugas",
  },
  // soft-flasks-y-botellas (2)
  {
    category: "soft-flasks-y-botellas",
    slug: "mejores-soft-flasks-500ml-trail-running",
    primaryKeyword: "mejores soft flasks 500ml trail running",
    suggestedTitle: "Mejores soft flasks de 500 ml para trail running: boquilla, pajita y boca ancha",
    focusEntity: "soft flasks de 500 ml para trail running",
    imageSubject: "two translucent blue 500ml collapsible TPU soft flasks with wide 42mm screw caps and silicone bite valves arranged beside trail running shoes on a weathered wooden trailhead rail",
    imageAltBase: "Soft flasks plegables de 500 ml con boca ancha para chalecos de trail",
  },
  {
    category: "soft-flasks-y-botellas",
    slug: "mejores-botellas-termicas-deportivas-acero-inoxidable",
    primaryKeyword: "mejores botellas termicas deportivas acero inoxidable",
    suggestedTitle: "Mejores botellas térmicas deportivas de acero inoxidable 18/8 (24 horas frío)",
    focusEntity: "botellas térmicas deportivas de acero 18/8",
    imageSubject: "a matte ocean-blue vacuum-insulated stainless steel sports water bottle with flip-straw sport lid and condensation-free finish resting on a sunlit mountain rock near a stream",
    imageAltBase: "Botella térmica deportiva de acero inoxidable de doble pared en montaña",
  },
  // rinoneras-y-cinturones (2)
  {
    category: "rinoneras-y-cinturones",
    slug: "mejores-rinoneras-hidratacion-mtb-lumbar",
    primaryKeyword: "mejores rinoneras hidratacion mtb lumbar",
    suggestedTitle: "Mejores riñoneras de hidratación MTB con bolsa lumbar de 1.5L y espalda libre",
    focusEntity: "riñoneras lumbares de hidratación para MTB",
    imageSubject: "a technical MTB lumbar hydration hip pack with horizontal 1.5L bladder hose, magnetic waist clip and ventilated air-mesh back pad on a pine forest trail bench",
    imageAltBase: "Riñonera de hidratación lumbar para MTB con bolsa de 1.5 litros",
  },
  {
    category: "rinoneras-y-cinturones",
    slug: "mejores-cinturones-hidratacion-running-maraton",
    primaryKeyword: "mejores cinturones hidratacion running maraton",
    suggestedTitle: "Mejores cinturones de hidratación para running y maratón sin rebotes",
    focusEntity: "cinturones de hidratación tubulares para running",
    imageSubject: "a minimalist stretchy black tubular running hydration belt holding a curved 250ml soft flask, energy gels and smartphone on an outdoor riverside running path at dawn",
    imageAltBase: "Cinturón de hidratación elástico para running y maratón con soft flask",
  },
  // filtrado-y-potabilizacion (2)
  {
    category: "filtrado-y-potabilizacion",
    slug: "mejores-filtros-agua-portatiles-en-linea-mochila",
    primaryKeyword: "mejores filtros agua portatiles en linea mochila",
    suggestedTitle: "Mejores filtros de agua portátiles en línea para mochila de hidratación y trekking",
    focusEntity: "filtros potabilizadores portátiles en línea 0.1 micras",
    imageSubject: "a compact hollow-fiber portable backcountry water filter connected inline to a clear hydration reservoir hose resting on smooth river stones next to a clear alpine creek",
    imageAltBase: "Filtro de agua portátil de fibra hueca conectado en línea a bolsa de hidratación",
  },
  {
    category: "filtrado-y-potabilizacion",
    slug: "mejores-botellas-con-filtro-potabilizador-senderismo",
    primaryKeyword: "mejores botellas con filtro potabilizador senderismo",
    suggestedTitle: "Mejores botellas con filtro potabilizador para senderismo y viajes de aventura",
    focusEntity: "botellas filtrantes potabilizadoras para montaña",
    imageSubject: "a collapsible soft-flask water filter bottle filled with crystal-clear mountain stream water sitting on granite rock beside a forest footpath in soft natural sunlight",
    imageAltBase: "Botella plegable con filtro potabilizador de agua junto a arroyo de montaña",
  },
  // electrolitos-y-hidratacion (1)
  {
    category: "electrolitos-y-hidratacion",
    slug: "mejores-pastillas-electrolitos-deporte-sin-azucar",
    primaryKeyword: "mejores pastillas electrolitos deporte sin azucar",
    suggestedTitle: "Mejores pastillas y sales de electrolitos sin azúcar para deportes de resistencia",
    focusEntity: "electrolitos efervescentes sin azúcar para resistencia",
    imageSubject: "a clear sports soft flask filled with light citrus electrolyte water alongside clean unbranded waterproof tubes of mineral salt tablets on a sunlit outdoor trail table",
    imageAltBase: "Electrolitos y sales minerales sin azúcar preparados para hidratación deportiva",
  },
  // resenas (2)
  {
    category: "resenas",
    slug: "camelbak-vs-osprey-mochilas-hidratacion",
    primaryKeyword: "camelbak vs osprey mochilas hidratacion",
    suggestedTitle: "CamelBak vs. Osprey: comparativa técnica de depósitos, válvulas y ventilación",
    focusEntity: "duelo CamelBak Crux vs. Osprey Hydraulics",
    imageSubject: "two contrasting technical hydration backpacks side by side on a scenic sandstone ridge — one navy cycling pack and one forest-green hiking pack — both showing external drinking tubes in crisp morning daylight",
    imageAltBase: "Comparativa técnica de dos mochilas de hidratación deportivas en ruta de montaña",
  },
  {
    category: "resenas",
    slug: "salomon-adv-skin-vs-active-skin-comparativa",
    primaryKeyword: "salomon adv skin vs active skin",
    suggestedTitle: "Salomon Adv Skin vs. Active Skin: diferencias reales en ajuste, bolsillos y precio",
    focusEntity: "comparativa Salomon Adv Skin frente a Active Skin",
    imageSubject: "two trail running hydration vests displayed side by side on a sunlit mountain timber lookout — one high-capacity 12L ultra vest and one lightweight 8L training vest with soft flasks",
    imageAltBase: "Comparativa visual entre chaleco de hidratación 12L de ultra y chaleco 8L de entrenamiento",
  },
];

// Domain-rich topic generators per category (guaranteed unique, authentic outdoor/hydration search intents)
const SEEDS = {
  actividades: {
    transactional: [
      ["mochilas-hidratacion-gravel-corta-distancia", "mochilas hidratacion gravel salidas rapidas", "Mejores mochilas de hidratación para gravel y pistas rápidas (1.5L–2L)", "gravel de media distancia"],
      ["mochilas-hidratacion-senderismo-verano-calor", "mochilas hidratacion senderismo verano", "Mejores mochilas de hidratación para senderismo en verano y calor extremo", "senderismo estival"],
      ["mochilas-hidratacion-alta-montana-invierno", "mochilas hidratacion alta montana invierno", "Mejores mochilas de hidratación para alta montaña e invierno bajo cero", "alta montaña invernal"],
      ["mochilas-hidratacion-caminatas-ninos-juvenil", "mochilas hidratacion ninos senderismo", "Mejores mochilas de hidratación para niños y jóvenes excursionistas (1L–1.5L)", "niños y juveniles"],
      ["mochilas-hidratacion-mujer-senderismo-ergonomica", "mochilas hidratacion mujer senderismo", "Mejores mochilas de hidratación para mujer en senderismo: tirantes S-curve", "senderismo femenino"],
      ["mochilas-hidratacion-airsoft-paintball-molle", "mochilas hidratacion airsoft molle", "Mejores mochilas de hidratación MOLLE para airsoft y partidas largas", "airsoft y táctica MOLLE"],
      ["mochilas-hidratacion-paddle-surf-sup", "mochilas hidratacion paddle surf sup", "Mejores mochilas de hidratación estancas para paddle surf (SUP) y travesía", "paddle surf y travesía acuática"],
      ["mochilas-hidratacion-barranquismo-impermeable", "mochilas hidratacion barranquismo impermeable", "Mejores mochilas de hidratación impermeables para barranquismo y ríos", "barranquismo y agua"],
      ["mochilas-hidratacion-piraguismo-travesia", "mochilas hidratacion piraguismo mar", "Mejores sistemas de hidratación para piragüismo y kayak de mar", "piragüismo de travesía"],
      ["mochilas-hidratacion-espeleologia-resistentes", "mochilas hidratacion espeleologia", "Mejores mochilas de hidratación ultra-resistentes para espeleología", "espeleología y cuevas"],
      ["mochilas-hidratacion-escalada-clasica-multipitch", "mochilas hidratacion escalada multipitch", "Mejores mochilas de hidratación compactas para escalada clásica y varios largos", "escalada multipitch"],
      ["mochilas-hidratacion-via-ferrata-ligeras", "mochilas hidratacion via ferrata", "Mejores mochilas de hidratación ligeras para vías ferratas sin estorbar al arnés", "vías ferratas"],
      ["mochilas-hidratacion-raquetas-de-nieve", "mochilas hidratacion raquetas de nieve", "Mejores mochilas de hidratación con tubo térmico para raquetas de nieve", "raquetas de nieve"],
      ["mochilas-hidratacion-moto-trail-aventura", "mochilas hidratacion moto trail aventura", "Mejores mochilas de hidratación para moto trail y rutas off-road de varios días", "moto trail aventura"],
      ["mochilas-hidratacion-quad-atv-polvo", "mochilas hidratacion quad atv", "Mejores mochilas de hidratación con tapa antipolvo para quad y ATV", "quad y ATV"],
      ["mochilas-hidratacion-alpinismo-tecnico", "mochilas hidratacion alpinismo", "Mejores mochilas de hidratación para alpinismo técnico y crestas", "alpinismo técnico"],
      ["mochilas-hidratacion-camino-de-santiago", "mochilas hidratacion camino de santiago", "Mejores mochilas con compartimento de hidratación para el Camino de Santiago", "Camino de Santiago"],
      ["mochilas-hidratacion-senderismo-20l-25l", "mochilas hidratacion 20l 25l senderismo", "Mejores mochilas de hidratación de 20L a 25L para rutas de día completo", "senderismo 20L–25L"],
      ["mochilas-hidratacion-senderismo-30l-travesia", "mochilas hidratacion 30l travesia", "Mejores mochilas de 30L compatibles con bolsa de agua 3L para travesías", "travesía 30L"],
      ["mochilas-hidratacion-observacion-fauna-silenciosas", "mochilas hidratacion observacion fauna", "Mejores mochilas de hidratación silenciosas para fotografía de naturaleza y fauna", "fotografía de fauna"],
      ["mochilas-hidratacion-bomberos-forestales-rescate", "mochilas hidratacion rescate forestal", "Mejores mochilas de hidratación de alta resistencia para brigadas y rescate", "rescate y brigadas"],
      ["mochilas-hidratacion-construccion-obra-calor", "mochilas hidratacion trabajo construccion", "Mejores mochilas de hidratación reflectantes para trabajo en obra y agricultura", "trabajo exterior y obra"],
      ["mochilas-hidratacion-jardineria-agricultura-sol", "mochilas hidratacion agricultura calor", "Mejores mochilas de hidratación térmicas para jornadas agrícolas al sol", "agricultura y campo"],
      ["mochilas-hidratacion-perros-canicross", "mochilas hidratacion canicross", "Mejores sistemas y chalecos de hidratación para canicross y trekking con perro", "canicross y rutas con perro"],
      ["mochilas-hidratacion-marcha-nordica", "mochilas hidratacion marcha nordica", "Mejores mochilas y riñoneras de hidratación para marcha nórdica", "marcha nórdica"],
      ["mochilas-hidratacion-orientacion-raids", "mochilas hidratacion carreras orientacion", "Mejores mochilas de hidratación para raids de aventura y orientación", "raids de orientación"],
      ["mochilas-hidratacion-patinaje-inline-fondo", "mochilas hidratacion patinaje", "Mejores mochilas de hidratación ultraligeras para patinaje de fondo y rollski", "patinaje de fondo"],
      ["mochilas-hidratacion-desierto-rutas-aridas", "mochilas hidratacion desierto", "Mejores mochilas de hidratación 3L térmicas para rutas por el desierto", "travesías en desierto"],
      ["mochilas-hidratacion-selva-clima-tropical", "mochilas hidratacion selva tropical", "Mejores mochilas de hidratación antimoho y transpirables para selva tropical", "expedición tropical"],
      ["mochilas-hidratacion-parques-tematicos-familia", "mochilas hidratacion parques tematicos", "Mejores mochilas de hidratación compactas para viajes familiares y parques", "viajes y parques"],
      ["mochilas-hidratacion-esqui-fondo-nordico", "mochilas hidratacion esqui de fondo", "Mejores riñoneras y mochilas térmicas de hidratación para esquí de fondo", "esquí de fondo"],
      ["mochilas-hidratacion-vela-regata-costera", "mochilas hidratacion vela nautica", "Mejores mochilas de hidratación resistentes a la salitre para vela ligera", "vela ligera"],
      ["mochilas-hidratacion-supervivencia-bug-out-bag", "mochilas hidratacion bug out bag 72h", "Mejores mochilas con bolsa 3L y filtro para mochila de 72 horas (Bug Out Bag)", "emergencias 72h"],
      ["mochilas-hidratacion-ultraligeras-fast-hiking", "mochilas hidratacion fast hiking", "Mejores mochilas de hidratación para fast hiking y speed trekking (15L–20L)", "fast hiking"],
      ["mochilas-hidratacion-golf-caminata-larga", "mochilas hidratacion ligeras caminatas", "Mejores mochilas de hidratación discretas y ligeras para caminatas urbanas y viajes", "caminatas largas"],
    ],
    informational: [
      ["cuanta-agua-llevar-senderismo-segun-desnivel", "cuanta agua llevar senderismo desnivel", "Cuánta agua llevar en senderismo según kilómetros, desnivel y temperatura", "cálculo hídrico en senderismo"],
      ["hidratacion-en-alta-montana-y-altitud", "hidratacion alta montana altitud", "Hidratación en alta montaña: por qué pierdes el doble de agua sobre 2.500 m", "hidratación en altitud"],
      ["como-evitar-congelacion-tubo-nieve-esqui", "evitar congelacion tubo mochila agua nieve", "Cómo evitar que se congele el tubo de hidratación esquiando bajo cero", "anticongelación en nieve"],
      ["como-repartir-peso-mochila-trekking-bolsa-agua", "repartir peso mochila trekking bolsa agua", "Cómo repartir el peso en una mochila de trekking con depósito de 2L o 3L", "centro de gravedad en trekking"],
      ["mochila-hidratacion-vs-cantimplora-senderismo", "mochila hidratacion vs cantimplora senderismo", "Mochila de hidratación vs. cantimplora rígida en senderismo: qué conviene", "mochila vs cantimplora"],
      ["como-llevar-agua-en-avion-con-mochila-hidratacion", "llevar mochila hidratacion avion equipaje", "Cómo viajar en avión con mochila de hidratación: normativa de cabina y secado", "viajar en avión con depósito"],
      ["hidratacion-en-moto-enduro-y-rally", "hidratacion moto enduro casco integral", "Cómo beber con mochila de hidratación usando casco integral en moto enduro", "hidratación con casco integral"],
      ["cuanta-agua-beber-trabajando-al-sol", "hidratacion trabajadores exteriores calor", "Protocolo de hidratación para trabajadores de campo y obra bajo calor extremo", "hidratación laboral al sol"],
      ["como-adaptar-mochila-normal-con-bolsa-agua", "adaptar mochila normal con bolsa hidratacion", "Cómo convertir cualquier mochila de montaña en mochila de hidratación", "adaptar bolsa en mochila normal"],
      ["errores-hidratacion-en-rutas-desierto", "errores hidratacion rutas desierto", "Errores críticos de hidratación en rutas áridas y cómo calcular reservas de agua", "planificación en zonas áridas"],
      ["como-hidratarse-en-kayak-sin-soltar-pala", "hidratarse en kayak manos libres", "Cómo montar un sistema de hidratación manos libres en kayak sin soltar la pala", "hidratación manos libres en kayak"],
      ["hidratacion-segura-en-senderismo-con-ninos", "hidratacion ninos senderismo montana", "Cuánta agua deben beber los niños en montaña y cómo ajustar su mochila", "hidratación infantil en ruta"],
      ["planificacion-fuentes-agua-travesia-varios-dias", "planificar agua travesia varios dias", "Cómo planificar recargas de agua y reservas en travesías de varios días", "logística de agua en travesías"],
      ["ventajas-hidratacion-manos-libres-escalada", "hidratacion manos libres escalada", "Por qué un tubo de hidratación mejora seguridad y ritmo en escalada larga", "hidratación en pared"],
      ["como-proteger-boquilla-del-polvo-barro", "proteger boquilla mochila polvo barro", "Cómo proteger la válvula de mordida frente a barro, polvo y arena en off-road", "protección antipolvo de válvulas"],
      ["hidratacion-en-festivales-normas-bolsa-vacia", "normas mochila hidratacion festivales", "Normativa habitual de mochilas de hidratación en festivales y cómo pasar controles", "acceso con mochila a festivales"],
      ["guia-hidratacion-camino-de-santiago-verano", "hidratacion camino de santiago verano", "Guía práctica de hidratación en el Camino de Santiago etapa a etapa", "hidratación Camino de Santiago"],
      ["como-calcular-autonomia-agua-campamento", "autonomia agua campamento senderismo", "Cómo calcular la autonomía de agua potable en campamento por persona y día", "autonomía hídrica en camping"],
      ["diferencias-mochila-fast-hiking-vs-trekking", "mochila fast hiking vs trekking", "Diferencias entre mochilas de fast hiking y trekking clásico con depósito", "fast hiking vs trekking"],
      ["como-evitar-rozaduras-hombros-mochila-agua", "evitar rozaduras hombros mochila hidratacion", "Cómo evitar rozaduras en clavículas y cuello al cargar 2–3 litros en montaña", "ergonomía y prevención de rozaduras"],
    ],
  },
  "chalecos-trail": {
    transactional: [
      ["mejores-chalecos-hidratacion-10l-ultratrail", "mejores chalecos hidratacion 10l", "Mejores chalecos de hidratación de 10L para carreras de 50K y montaña", "chalecos 10L"],
      ["mejores-chalecos-hidratacion-8l-media-distancia", "mejores chalecos hidratacion 8l", "Mejores chalecos de hidratación de 8L para maratón de montaña y entrenos", "chalecos 8L"],
      ["mejores-chalecos-hidratacion-15l-autosuficiencia", "mejores chalecos hidratacion 15l", "Mejores chalecos de hidratación 15L para ultras en semiautosuficiencia", "chalecos 15L"],
      ["mejores-chalecos-hidratacion-baratos-principiantes", "mejores chalecos hidratacion baratos", "Mejores chalecos de hidratación baratos (menos de 60 €) que no rebotan", "chalecos económicos trail"],
      ["mejores-chalecos-hidratacion-con-portabastones", "mejores chalecos hidratacion portabastones", "Mejores chalecos de hidratación con portabastones rápido y carcaj compatible", "chalecos con portabastones"],
      ["mejores-chalecos-hidratacion-verano-transpirables", "mejores chalecos hidratacion verano", "Mejores chalecos de hidratación ultratranspirables para correr con calor", "chalecos ventilados verano"],
      ["mejores-chalecos-hidratacion-asfalto-maraton", "mejores chalecos hidratacion maraton asfalto", "Mejores chalecos de hidratación minimalistas para maratón de asfalto", "chalecos maratón asfalto"],
      ["mejores-chalecos-hidratacion-con-bolsa-trasera", "mejores chalecos hidratacion con bolsa agua", "Mejores chalecos de trail que incluyen bolsa trasera de 1.5L o 2L", "chalecos con reservorio incluido"],
      ["mejores-chalecos-hidratacion-ultraligeros-competicion", "mejores chalecos hidratacion ultraligeros", "Mejores chalecos de hidratación por debajo de 160 g para competición", "chalecos sub-160g"],
      ["mejores-chalecos-hidratacion-bolsillo-impermeable", "chalecos hidratacion bolsillo impermeable movil", "Mejores chalecos de trail con bolsillo impermeable para móvil y electrónica", "chalecos bolsillo estanco"],
      ["mejores-chalecos-hidratacion-tallas-grandes-xl", "chalecos hidratacion tallas grandes xl", "Mejores chalecos de hidratación en tallas grandes (XL/XXL) sin opresión", "chalecos tallas grandes"],
      ["mejores-chalecos-hidratacion-pecho-estrecho-xs", "chalecos hidratacion talla xs", "Mejores chalecos de hidratación en talla XS/S para complexiones delgadas", "chalecos talla XS/S"],
      ["mejores-chalecos-hidratacion-alta-visibilidad-noche", "chalecos hidratacion reflectantes noche", "Mejores chalecos de hidratación reflectantes para entrenar de noche", "chalecos reflectantes nocturnos"],
      ["mejores-chalecos-hidratacion-con-silbato-manta", "chalecos hidratacion material obligatorio ultra", "Mejores chalecos de trail listos para pasar control de material obligatorio", "chalecos material obligatorio"],
      ["mejores-chalecos-hidratacion-skyrunning-tecnico", "mejores chalecos hidratacion skyrunning", "Mejores chalecos de hidratación ceñidos para skyrunning y cresteos", "chalecos skyrunning"],
      ["mejores-carcaj-portabastones-chaleco-trail", "mejores carcaj portabastones trail", "Mejores carcaj y sistemas portabastones compatibles con chalecos de trail", "carcaj portabastones"],
      ["mejores-chalecos-hidratacion-100-millas-utmb", "mejores chalecos hidratacion 100 millas", "Mejores chalecos de hidratación para carreras de 100K y 100 millas", "chalecos 100 millas"],
      ["mejores-chalecos-hidratacion-bolsillos-frontales-grandes", "chalecos trail bolsillos grandes movil", "Mejores chalecos de trail con bolsillos delanteros para móviles de 6.7 pulgadas", "chalecos bolsillos grandes"],
      ["mejores-chalecos-hidratacion-cierre-boa-elastico", "chalecos hidratacion ajuste elastico", "Mejores chalecos de hidratación con ajuste elástico dinámico sin hebillas duras", "chalecos ajuste elástico"],
      ["mejores-chalecos-hidratacion-para-entrenar-15k-25k", "chalecos hidratacion 20k trail", "Mejores chalecos de hidratación de 4L a 6L para tiradas de 15K a 25K", "chalecos 4L–6L"],
    ],
    informational: [
      ["como-elegir-talla-chaleco-hidratacion-pecho", "como elegir talla chaleco hidratacion", "Cómo medir tu contorno de pecho para elegir talla exacta de chaleco trail", "tallaje exacto de chalecos"],
      ["chaleco-hidratacion-vs-mochila-trail-running", "chaleco hidratacion vs mochila trail", "Chaleco de hidratación vs. mochila tradicional en trail: 7 diferencias reales", "chaleco vs mochila trail"],
      ["soft-flasks-delanteros-vs-bolsa-trasera-trail", "soft flasks vs bolsa trasera trail", "Soft flasks delanteros vs. bolsa trasera en trail running: cuándo usar cada uno", "soft flasks vs reservorio"],
      ["como-colocar-bastones-en-chaleco-hidratacion", "como colocar bastones chaleco trail", "Cómo sujetar bastones plegables en un chaleco de trail (carcaj, diagonal y horizontal)", "colocación de bastones"],
      ["como-lavar-chaleco-hidratacion-sin-danar-malla", "como lavar chaleco hidratacion trail", "Cómo lavar un chaleco de trail running sin estropear las gomas ni la malla 3D", "lavado de chalecos trail"],
      ["como-organizar-chaleco-12l-para-ultratrail", "como organizar chaleco 12l ultra", "Cómo distribuir peso, geles, agua y chaqueta en un chaleco de 12L en ultra", "organización chaleco 12L"],
      ["por-que-rebota-el-chaleco-de-hidratacion", "por que rebota chaleco hidratacion", "Por qué rebota tu chaleco de trail y 5 ajustes para fijarlo al instante", "eliminar rebote en chaleco"],
      ["como-evitar-rozaduras-chaleco-running-camiseta-tirantes", "evitar rozaduras chaleco trail cuello", "Cómo evitar rozaduras en cuello y axilas corriendo con chaleco en verano", "prevención de rozaduras trail"],
      ["cuantos-litros-chaleco-necesitas-segun-distancia", "cuantos litros chaleco trail distancia", "Qué capacidad de chaleco elegir (2L, 5L, 8L o 12L) según distancia de carrera", "capacidad chaleco por distancia"],
      ["como-cargar-material-obligatorio-chaleco-5l", "material obligatorio chaleco 5l", "Cabe el material obligatorio de una maratón de montaña en un chaleco de 5L", "material obligatorio en 5L"],
      ["ventajas-ajuste-sensifit-y-gomas-elasticas", "ajuste elastico chaleco trail respiracion", "Por qué el ajuste elástico mejora la respiración en subidas exigentes de trail", "biomecánica del ajuste pectoral"],
      ["como-reparar-goma-elastica-chaleco-salomon", "cambiar goma elastica chaleco trail", "Cómo sustituir las gomas Quick Link y tensores de un chaleco de hidratación", "recambio de tensores elásticos"],
      ["como-beber-corriendo-sin-perder-ritmo", "como beber corriendo soft flask", "Técnica para beber de soft flasks en carrera sin ahogarte ni perder cadencia", "técnica de hidratación corriendo"],
      ["errores-comprar-primer-chaleco-trail", "errores comprar primer chaleco trail", "7 errores típicos al comprar tu primer chaleco de hidratación de trail", "errores compra primer chaleco"],
      ["como-evitar-que-se-hundan-los-soft-flasks", "evitar que se hundan soft flasks", "Cómo evitar que los soft flasks se deslicen hacia abajo al vaciarse", "sujeción de soft flasks"],
      ["peso-optimo-chaleco-trail-competicion", "peso chaleco trail rendimiento", "Cuánto influye el peso del chaleco de hidratación en el coste energético por km", "impacto del peso en carrera"],
      ["chaleco-hidratacion-en-maraton-asfalto-conviene", "chaleco hidratacion maraton asfalto conviene", "¿Merece la pena correr un maratón de asfalto con chaleco de hidratación?", "chaleco en maratón urbano"],
      ["como-combinar-chaleco-y-cinturon-en-ultras", "combinar chaleco y cinturon trail", "Cómo combinar chaleco de hidratación y cinturón portabastones en ultras largas", "combo chaleco + cinturón"],
    ],
  },
  "ciclismo-mtb": {
    transactional: [
      ["mejores-mochilas-hidratacion-xc-maraton-mtb", "mejores mochilas hidratacion xc maraton mtb", "Mejores mochilas de hidratación ultraligeras para XC y XCM (1.5L–2L)", "XC y bike maratón"],
      ["mejores-mochilas-hidratacion-all-mountain-14l", "mejores mochilas hidratacion all mountain", "Mejores mochilas de hidratación All-Mountain de 12L a 16L para rutas técnicas", "All-Mountain 12L–16L"],
      ["mejores-mochilas-hidratacion-descenso-dh-bikepark", "mejores mochilas hidratacion descenso dh", "Mejores mochilas de hidratación compactas para descenso y bike park", "descenso y bike park"],
      ["mejores-mochilas-hidratacion-ciclismo-carretera-aero", "mochilas hidratacion ciclismo carretera", "Mejores sistemas de hidratación aerodinámicos para ciclismo de carretera y fondo", "ciclismo de carretera"],
      ["mejores-mochilas-hidratacion-mtb-baratas", "mejores mochilas hidratacion mtb baratas", "Mejores mochilas de hidratación MTB calidad-precio por debajo de 55 €", "mochilas MTB económicas"],
      ["mejores-mochilas-hidratacion-mtb-mujer", "mejores mochilas hidratacion mtb mujer", "Mejores mochilas de hidratación MTB diseñadas para anatomía femenina", "MTB femenino"],
      ["mejores-mochilas-hidratacion-con-funda-lluvia-mtb", "mochilas hidratacion mtb funda lluvia", "Mejores mochilas MTB con depósito 3L y funda impermeable integrada", "MTB con lluvia y barro"],
      ["mejores-mochilas-hidratacion-mtb-espalda-ventilada", "mochilas mtb espalda ventilada malla", "Mejores mochilas de ciclismo con espaldera suspendida anti-sudor", "MTB espalda ventilada"],
      ["mejores-mochilas-hidratacion-mtb-organizador-herramientas", "mochilas mtb organizador herramientas", "Mejores mochilas de hidratación MTB con rollo y compartimento de herramientas", "MTB con organizador taller"],
      ["mejores-mochilas-hidratacion-mtb-3l-rutas-largas", "mejores mochilas hidratacion mtb 3l", "Mejores mochilas MTB con depósito de 3 litros para jornadas épicas", "MTB 3 litros"],
      ["mejores-mochilas-hidratacion-ciclismo-urbano-commuter", "mochilas ciclismo urbano con hidratacion", "Mejores mochilas de ciclismo urbano compatibles con depósito de agua y portátil", "ciclismo commuter"],
      ["mejores-mochilas-hidratacion-triatlon-larga-distancia", "sistemas hidratacion triatlon acoples", "Mejores sistemas de hidratación aerodinámicos para triatlón y contrarreloj", "triatlón aero"],
      ["mejores-imanes-sujecion-tubo-hidratacion-mtb", "iman sujecion tubo mochila hidratacion", "Mejores clips magnéticos para fijar el tubo de hidratación en MTB sin distraerte", "clips magnéticos de tubo"],
      ["mejores-mochilas-hidratacion-gravel-race-minimalistas", "mochilas hidratacion gravel race", "Mejores mochilas de hidratación minimalistas para carreras de gravel", "gravel competición"],
      ["mejores-bolsas-cuadro-hidratacion-bikepacking", "bolsa cuadro bikepacking deposito agua", "Mejores bolsas de cuadro con depósito de agua integrado para bikepacking", "bikepacking bolsa cuadro"],
    ],
    informational: [
      ["mochila-hidratacion-vs-bidon-en-mtb", "mochila hidratacion vs bidon mtb", "Mochila de hidratación vs. portabidón en MTB: estabilidad, barro y autonomía", "mochila vs bidón MTB"],
      ["mochila-mtb-vs-rinonera-enduro-cual-elegir", "mochila mtb vs rinonera enduro", "Mochila dorsal vs. riñonera de hidratación en enduro MTB: pros reales", "mochila vs riñonera MTB"],
      ["como-ajustar-mochila-mtb-sin-dolor-lumbar", "ajustar mochila mtb dolor lumbar", "Cómo ajustar tu mochila de hidratación MTB para eliminar sobrecarga lumbar", "ergonomía lumbar en bici"],
      ["como-funciona-protector-dorsal-ce-nivel-1-vs-2", "protector dorsal mochila mtb nivel 1 vs 2", "Protector dorsal CE Nivel 1 vs. Nivel 2 en mochilas de enduro: qué absorbe cada uno", "protectores dorsales CE"],
      ["como-colocar-herramientas-mochila-mtb-seguro", "colocar herramientas mochila mtb caida", "Dónde guardar multiherramienta y bomba en la mochila MTB para no lesionarte al caer", "seguridad de carga en MTB"],
      ["por-que-usar-clip-magnetico-en-el-tubo-mtb", "clip magnetico tubo hidratacion mtb", "Ventajas del clip magnético de tubo frente a pinzas rígidas en bajadas MTB", "imán de tubo en MTB"],
      ["como-hidratarse-en-rutas-mtb-de-4-horas", "hidratacion rutas mtb 4 horas", "Pauta de agua y sales minerales para rutas MTB de 3 a 5 horas con desnivel", "estrategia hídrica MTB"],
      ["como-llevar-bateria-ebike-en-mochila-sin-balanceo", "llevar bateria ebike mochila seguridad", "Cómo transportar una batería extra de e-MTB de forma estable y segura", "transporte de batería e-MTB"],
      ["como-sujetar-casco-integral-en-mochila-enduro", "sujetar casco integral mochila mtb", "Cómo fijar un casco integral o abierto en la mochila MTB sin golpear la nuca", "fijación de casco en MTB"],
      ["ventajas-arnes-4-puntos-no-dancing-monkey", "arnes 4 puntos mochila mtb ventajas", "Cómo funciona el arnés de 4 puntos antirebote en ciclismo técnico y enduro", "arnés 4 puntos MTB"],
      ["como-limpiar-barro-mochila-mtb-sin-quitar-dwr", "limpiar barro mochila mtb impermeable", "Cómo lavar el barro incrustado en una mochila MTB sin dañar el acabado repelente", "lavado de mochilas MTB"],
      ["hidratacion-en-gravel-bidones-o-mochila", "hidratacion gravel bidones o mochila", "Gravel de larga distancia: cuándo combinar dos bidones con mochila de 1.5L", "estrategia gravel"],
      ["como-evitar-que-el-tubo-se-enganche-ramas", "evitar enganche tubo hidratacion ramas", "Cómo rutear la manguera de hidratación en MTB para que no se enganche en senderos", "enrutado seguro del tubo"],
      ["cuanto-peso-maximo-llevar-en-espalda-mtb", "peso maximo mochila mtb espalda", "Cuál es el peso máximo recomendable a la espalda en MTB antes de perder agilidad", "límite de peso dorsal MTB"],
    ],
  },
  "bolsas-y-reservorios": {
    transactional: [
      ["mejores-bolsas-hidratacion-1-5l-chalecos", "mejores bolsas hidratacion 1.5l", "Mejores bolsas de hidratación de 1.5L compatibles con chalecos de trail", "depósitos 1.5L para chaleco"],
      ["mejores-bolsas-hidratacion-2-5l-senderismo", "mejores bolsas hidratacion 2.5l", "Mejores depósitos de agua de 2.5L con tabique estabilizador para trekking", "depósitos 2.5L"],
      ["mejores-bolsas-hidratacion-lumbares-horizontales", "bolsas hidratacion lumbares horizontales", "Mejores depósitos horizontales de 1.5L para riñoneras de hidratación", "bolsas lumbares horizontales"],
      ["mejores-bolsas-hidratacion-termicas-aisladas", "mejores bolsas hidratacion termicas", "Mejores bolsas de agua con funda térmica aislada para rutas de calor o frío", "bolsas térmicas aisladas"],
      ["mejores-bolsas-hidratacion-reversibles-facil-limpieza", "bolsas hidratacion reversibles", "Mejores depósitos reversibles que se voltean del revés para lavado total", "depósitos reversibles"],
      ["mejores-tubos-mangueras-hidratacion-aislados", "tubos mangueras hidratacion aislados", "Mejores tubos y fundas de neopreno aislantes para bolsas de hidratación", "mangueras térmicas"],
      ["mejores-valvulas-mordida-repuesto-universales", "valvulas mordida repuesto bolsa agua", "Mejores válvulas y boquillas de mordida de repuesto compatibles (CamelBak, Hydrapak, Osprey)", "válvulas de repuesto"],
      ["mejores-conectores-rapidos-quick-link-bolsa-agua", "conector rapido quick link bolsa hidratacion", "Mejores conectores rápidos Quick Link y adaptadores de tubo antifugas", "conectores Quick Link"],
      ["mejores-kits-limpieza-cepillos-bolsa-hidratacion", "kit limpieza cepillos bolsa hidratacion", "Mejores kits de cepillos flexibles y perchas de secado para depósitos de agua", "kits de limpieza y secado"],
      ["mejores-pastillas-limpiadoras-bolsa-hidratacion", "pastillas limpiadoras bolsa hidratacion", "Mejores pastillas efervescentes para desinfectar bolsas y tubos de agua", "pastillas limpiadoras"],
      ["mejores-bolsas-hidratacion-tapa-rosca-ancha", "bolsa hidratacion tapa rosca ancha", "Mejores reservorios de boca roscada ancha para llenar con hielo en segundos", "bolsas boca roscada"],
      ["mejores-bolsas-hidratacion-con-divisor-interno", "bolsa hidratacion con tabique interno", "Mejores bolsas de hidratación con tabique interior (baffle) que no se abomban", "bolsas con baffle"],
      ["mejores-bolsas-agua-plegables-campamento-gravedad", "bolsas agua plegables campamento", "Mejores depósitos plegables de 4L a 10L para campamento y filtración", "depósitos plegables campamento"],
      ["mejores-parches-reparacion-bolsa-hidratacion-tpu", "parches reparacion bolsa hidratacion tpu", "Mejores parches y adhesivos TPU flexibles para reparar pinchazos en bolsas de agua", "parches reparación TPU"],
      ["mejores-tapas-protectoras-boquilla-antipolvo", "tapa protectora boquilla mochila agua", "Mejores capuchones antipolvo para proteger la boquilla en MTB y trail", "tapas antipolvo"],
    ],
    informational: [
      ["tpu-vs-peva-en-bolsas-de-hidratacion", "tpu vs peva bolsas de hidratacion", "TPU vs. PEVA en bolsas de hidratación: elasticidad, sabor y durabilidad real", "comparativa TPU vs PEVA"],
      ["cierre-deslizante-vs-tapa-roscada-bolsa-agua", "cierre deslizante vs tapa rosca bolsa agua", "Cierre deslizante Slide-Seal vs. tapa roscada: cuál sella y se limpia mejor", "cierre deslizante vs rosca"],
      ["como-purgar-aire-bolsa-hidratacion-sin-ruido", "quitar aire bolsa hidratacion chapoteo", "Cómo purgar el aire de la bolsa de hidratación para eliminar el ruido al correr", "purgado de aire antifluctuación"],
      ["por-que-se-calienta-agua-en-el-tubo-solucion", "agua caliente tubo mochila hidratacion", "Por qué los primeros sorbos salen calientes y el truco para beber siempre fresco", "evitar agua caliente en tubo"],
      ["compatibilidad-tubos-valvulas-camelbak-osprey-hydrapak", "compatibilidad valvulas camelbak osprey hydrapak", "Guía de diámetros de tubo (1/4 pulgada) y compatibilidad entre marcas de válvulas", "compatibilidad de diámetros"],
      ["como-poner-hielo-en-bolsa-de-hidratacion", "poner hielo bolsa de hidratacion", "Cómo llenar tu depósito con hielo sin dañar las paredes ni obstruir la salida", "uso seguro de hielo"],
      ["como-guardar-bolsa-de-hidratacion-en-congelador", "guardar bolsa hidratacion en congelador", "Guardar la bolsa de agua en el congelador: por qué funciona y cómo hacerlo bien", "conservación en congelador"],
      ["como-cambiar-valvula-mordida-y-junta-torica", "cambiar valvula mordida bolsa agua", "Cómo sustituir la válvula de mordida y las juntas tóricas paso a paso", "sustitución de válvula"],
      ["que-es-el-tabique-baffle-en-un-reservorio", "tabique interno baffle bolsa hidratacion", "Qué es el tabique interno (baffle) en un depósito de agua y cómo mejora el ajuste", "tecnología baffle"],
      ["como-medir-si-una-bolsa-cabe-en-tu-mochila", "medir compatibilidad bolsa agua mochila", "Cómo medir el compartimento de tu mochila para elegir una bolsa universal exacta", "compatibilidad de dimensiones"],
      ["son-seguras-las-bolsas-hidratacion-baratas-sin-bpa", "bolsas hidratacion baratas sin bpa seguras", "Cómo comprobar si una bolsa de hidratación económica es realmente libre de BPA y PVC", "certificaciones de grado alimentario"],
      ["por-que-gotea-el-conector-rapido-quick-link", "fuga conector rapido quick link bolsa agua", "Por qué gotea el conector Quick Link de tu reservorio y cómo arreglarlo en 2 minutos", "diagnóstico de conector rápido"],
      ["como-cortar-tubo-hidratacion-a-tu-medida", "cortar tubo bolsa hidratacion medida", "Cómo acortar la manguera de hidratación a la longitud exacta de tu torso", "ajuste de longitud de tubo"],
      ["cuanta-presion-aguanta-una-bolsa-tpu", "resistencia presion bolsa hidratacion tpu", "Cuánta presión resiste una bolsa TPU dentro de una mochila cargada", "resistencia mecánica TPU"],
      ["como-desmontar-llave-on-off-camelbak-hydrapak", "limpiar llave paso valvula hidratacion", "Cómo desmontar y desinfectar el interior de la llave de paso on/off", "limpieza interna de llave de paso"],
    ],
  },
  "soft-flasks-y-botellas": {
    transactional: [
      ["mejores-soft-flasks-250ml-cinturones", "mejores soft flasks 250ml", "Mejores soft flasks de 250 ml para cinturones de running y carreras cortas", "soft flasks 250 ml"],
      ["mejores-soft-flasks-600ml-ultratrail", "mejores soft flasks 600ml", "Mejores soft flasks de 600 ml para maximizar autonomía en ultras", "soft flasks 600 ml"],
      ["mejores-soft-flasks-con-pajita-extensible", "mejores soft flasks con pajita", "Mejores soft flasks con pajita larga para beber sin sacar el bidón del chaleco", "soft flasks con pajita"],
      ["mejores-soft-flasks-termicos-aislados", "mejores soft flasks termicos", "Mejores soft flasks térmicos aislados para mantener el agua fresca corriendo", "soft flasks térmicos"],
      ["mejores-soft-flasks-boca-ancha-42mm", "mejores soft flasks boca ancha 42mm", "Mejores soft flasks de boca ancha 42 mm para recargar con hielo y polvos", "soft flasks 42 mm"],
      ["mejores-soft-flasks-con-filtro-integrado", "mejores soft flasks con filtro agua", "Mejores soft flasks con filtro potabilizador integrado para montaña", "soft flasks filtrantes"],
      ["mejores-botellas-plegables-tpu-1l-senderismo", "mejores botellas plegables tpu 1l", "Mejores botellas plegables TPU de 1L y 2L para trekking ultraligero", "botellas plegables 1L–2L"],
      ["mejores-bidones-termicos-ciclismo-portabidon", "mejores bidones termicos ciclismo", "Mejores bidones térmicos de ciclismo (CamelBak Podium Chill, Elite Fly Tex)", "bidones térmicos ciclismo"],
      ["mejores-botellas-termicas-1-litro-montana", "mejores botellas termicas 1 litro montana", "Mejores botellas térmicas de 1 litro para senderismo, camping y viaje", "botellas térmicas 1L"],
      ["mejores-botellas-tritan-libres-bpa-deporte", "mejores botellas tritan sin bpa deporte", "Mejores botellas rígidas de Tritan sin BPA (Nalgene y rivales) para outdoor", "botellas Tritan"],
      ["mejores-botellas-termicas-titanio-ultraligeras", "mejores botellas titanio ultraligeras", "Mejores cantimploras y botellas de titanio ultraligeras para trekking técnico", "botellas de titanio"],
      ["mejores-botellas-deportivas-mano-handheld-running", "mejores botellas mano handheld running", "Mejores botellas de mano (handheld) con correa ergonómica para running", "botellas handheld"],
      ["mejores-boquillas-repuesto-soft-flasks", "boquillas repuesto soft flask", "Mejores boquillas y tapas de repuesto para soft flasks de 28 mm y 42 mm", "boquillas de soft flask"],
      ["mejores-botellas-termicas-boca-ancha-hielo", "botellas termicas boca ancha hielo", "Mejores termos y botellas de boca ancha para cubitos de hielo y bebidas frías", "termos boca ancha"],
      ["mejores-bidones-ciclismo-sin-sabor-plastico", "bidones ciclismo sin sabor plastico", "Mejores bidones de ciclismo sin gusto a plástico y válvula autosellante", "bidones ciclismo puros"],
    ],
    informational: [
      ["soft-flask-28mm-vs-42mm-diferencias", "soft flask 28mm vs 42mm", "Boca de 28 mm vs. 42 mm en soft flasks: velocidad de recarga, peso y compatibilidad", "roscas 28 mm vs 42 mm"],
      ["como-limpiar-y-secar-soft-flasks-sin-moho", "como limpiar secar soft flasks", "Cómo limpiar y secar soft flasks por dentro para que no se pongan amarillos ni huelan", "mantenimiento de soft flasks"],
      ["acero-inoxidable-18-8-vs-tritan-vs-aluminio", "acero inoxidable 18-8 vs tritan aluminio", "Acero inoxidable 18/8 vs. Tritan vs. aluminio: cuál es más seguro para deporte", "materiales de botellas"],
      ["cuantas-horas-dura-fria-una-botella-doble-pared", "cuanto dura frio botella doble pared", "Cómo funciona el aislamiento al vacío de doble pared y por qué a veces falla", "aislamiento térmico al vacío"],
      ["como-quitar-olor-botella-acero-inoxidable", "quitar olor botella acero inoxidable", "Cómo eliminar el olor metálico o de isotónico de una botella térmica de acero", "limpieza de acero inoxidable"],
      ["soft-flask-con-pajita-o-boquilla-corta", "soft flask pajita vs boquilla corta", "Soft flask con pajita larga o boquilla corta: ventajas según el tipo de chaleco", "pajita vs boquilla corta"],
      ["por-que-los-soft-flasks-tienen-fondo-conico", "soft flask fondo conico ventajas", "Por qué elegir soft flasks con base cónica termoformada para meterlos rápido en carrera", "diseño de base cónica"],
      ["como-evitar-fugas-en-boquilla-soft-flask", "evitar fugas boquilla soft flask", "Cómo desmontar y sellar una boquilla de soft flask que gotea en el bolsillo", "reparar goteo en soft flask"],
      ["se-puede-congelar-una-botella-termica-acero", "se puede congelar botella termica acero", "Por qué nunca debes meter una botella térmica de acero al vacío en el congelador", "cuidado de termos al vacío"],
      ["cuanto-dura-un-soft-flask-de-tpu", "vida util soft flask tpu", "Vida útil real de un soft flask TPU y señales de que toca cambiarlo", "durabilidad de soft flasks"],
      ["bidon-de-ciclismo-aislado-vs-normal", "bidon ciclismo termico vs normal", "Bidón de ciclismo aislado vs. estándar: peso extra frente a minutos de agua fría", "bidón térmico vs estándar"],
      ["como-reparar-un-pinchazo-en-soft-flask", "reparar pinchazo soft flask tpu", "Cómo sellar un micro-pinchazo en un soft flask con parches TPU sin tirarlo", "reparación de soft flask"],
      ["botella-handheld-vs-cinturon-running", "botella handheld vs cinturon running", "Botella de mano handheld vs. cinturón de hidratación en tiradas de 10K–21K", "handheld vs cinturón"],
    ],
  },
  "rinoneras-y-cinturones": {
    transactional: [
      ["mejores-rinoneras-hidratacion-senderismo-ligero", "mejores rinoneras hidratacion senderismo", "Mejores riñoneras de hidratación con portabidón para senderismo ligero", "riñoneras senderismo"],
      ["mejores-rinoneras-hidratacion-enduro-2l", "mejores rinoneras hidratacion enduro 2l", "Mejores riñoneras de enduro MTB de gran capacidad (3L–5L carga + 1.5L agua)", "riñoneras enduro 3L–5L"],
      ["mejores-cinturones-running-dos-botellas", "mejores cinturones running dos botellas", "Mejores cinturones de running con dos bidones rígidos o blandos de 250 ml", "cinturones doble bidón"],
      ["mejores-cinturones-trail-portabastones-soft-flask", "mejores cinturones trail portabastones", "Mejores cinturones de trail running con portabastones y espacio para soft flask 500 ml", "cinturones portabastones"],
      ["mejores-rinoneras-hidratacion-esqui-fondo-termicas", "mejores rinoneras termicas esqui fondo", "Mejores riñoneras térmicas de hidratación para esquí de fondo y frío intenso", "riñoneras térmicas nieve"],
      ["mejores-cinturones-hidratacion-baratos-calidad-precio", "cinturones hidratacion baratos running", "Mejores cinturones de hidratación económicos para entrenar 10K y media maratón", "cinturones económicos"],
      ["mejores-rinoneras-hidratacion-baratas-mtb", "rinoneras hidratacion baratas mtb", "Mejores riñoneras de hidratación MTB baratas por debajo de 50 €", "riñoneras MTB económicas"],
      ["mejores-cinturones-hidratacion-portadorsal-triatlon", "cinturon hidratacion portadorsal triatlon", "Mejores cinturones de hidratación con portadorsal integrado para triatlón", "cinturones portadorsal"],
      ["mejores-rinoneras-hidratacion-mujer-cintura-estrecha", "rinoneras hidratacion mujer cintura", "Mejores riñoneras y cinturones de hidratación ajustables para cintura estrecha", "riñoneras ajuste femenino"],
      ["mejores-cinturones-running-movil-grande-y-agua", "cinturon running movil grande y agua", "Mejores cinturones de hidratación con bolsillo estable para móvil de 6.7 pulgadas", "cinturones móvil grande"],
      ["mejores-rinoneras-hidratacion-con-bolsillo-herramientas", "rinonera mtb herramientas hidratacion", "Mejores riñoneras MTB con organizador de herramientas y tubo magnético", "riñoneras MTB taller"],
      ["mejores-rinoneras-hidratacion-verano-maxima-ventilacion", "rinonera hidratacion verano ventilada", "Mejores riñoneras de hidratación con panel lumbar perforado para calor extremo", "riñoneras ventiladas"],
    ],
    informational: [
      ["como-ajustar-rinonera-mtb-para-que-no-se-baje", "ajustar rinonera mtb no se baje", "Cómo ajustar una riñonera de hidratación MTB sobre la cadera sin que se mueva", "ajuste lumbar MTB"],
      ["cinturon-tubular-vs-cinturon-con-hebilla-running", "cinturon tubular vs hebilla running", "Cinturón tubular elástico vs. cinturón con hebilla: cuál rebota menos corriendo", "tubular vs hebilla"],
      ["cuanta-agua-cabe-en-una-rinonera-de-hidratacion", "capacidad rinonera hidratacion litros", "Cuánta agua puedes llevar cómodamente en la cintura antes de sobrecargar la cadera", "límite de carga lumbar"],
      ["como-llevar-soft-flask-500ml-en-cinturon-sin-rebote", "llevar soft flask 500ml cinturon", "Trucos para llevar un soft flask de 500 ml en un cinturón tubular sin rebote", "estabilidad de soft flask en cintura"],
      ["ventajas-espalda-libre-con-rinonera-en-verano", "ventajas rinonera hidratacion espalda libre", "Por qué liberar la espalda con una riñonera reduce la temperatura corporal en verano", "termorregulación lumbar"],
      ["como-rutear-tubo-de-rinonera-hidratacion-mtb", "rutear tubo rinonera hidratacion mtb", "Cómo colocar el tubo magnético de una riñonera MTB para beber rápido en marcha", "enrutado en riñonera"],
      ["como-elegir-talla-cinturon-tubular-running", "elegir talla cinturon tubular running", "Cómo medir la cadera para acertar con la talla de un cinturón tubular de trail", "tallaje de cinturones"],
      ["cinturon-hidratacion-o-chaleco-para-media-maraton", "cinturon o chaleco media maraton", "Cinturón de hidratación o chaleco 5L para media maratón: tabla de decisión", "cinturón vs chaleco 21K"],
      ["como-limpiar-bolsa-lumbar-horizontal", "limpiar bolsa lumbar hidratacion", "Cómo limpiar y secar bolsas de hidratación horizontales sin atrapar humedad", "limpieza de bolsa lumbar"],
      ["errores-comunes-al-usar-rinonera-hidratacion", "errores usar rinonera hidratacion", "5 errores al pasarte a una riñonera de hidratación MTB y cómo corregirlos", "errores con riñoneras"],
    ],
  },
  "filtrado-y-potabilizacion": {
    transactional: [
      ["mejores-filtros-agua-fibra-hueca-trekking", "mejores filtros agua fibra hueca trekking", "Mejores filtros de agua de fibra hueca (0.1 micras) para trekking y montaña", "filtros fibra hueca"],
      ["mejores-filtros-agua-gravedad-campamento", "mejores filtros agua gravedad campamento", "Mejores filtros de agua por gravedad (3L–10L) para campamentos y grupos", "filtros de gravedad"],
      ["mejores-purificadores-agua-virus-viajes", "mejores purificadores agua virus viajes", "Mejores purificadores portátiles contra virus (0.01 micras / UV / prensa) para viajes", "purificadores contra virus"],
      ["mejores-pastillas-potabilizadoras-agua-montana", "mejores pastillas potabilizadoras agua", "Mejores pastillas potabilizadoras (dióxido de cloro vs. plata) para emergencias", "pastillas potabilizadoras"],
      ["mejores-filtros-agua-ultraligeros-trail-running", "mejores filtros agua ultraligeros trail", "Mejores filtros de agua sub-60g compatibles con soft flasks de trail running", "filtros ultraligeros trail"],
      ["mejores-filtros-agua-bomba-manual-expedicion", "mejores filtros agua bomba manual", "Mejores filtros de agua con bomba manual para aguas turbias y expediciones", "filtros de bomba"],
      ["mejores-filtros-carbon-activado-quitar-sabor-quimicos", "mejores filtros agua carbon activado portatil", "Mejores filtros portátiles con carbón activado para mejorar sabor y retener químicos", "filtros con carbón activado"],
      ["mejores-purificadores-luz-uv-portatiles", "mejores purificadores agua luz uv portatil", "Mejores purificadores de agua con luz ultravioleta UV-C para viajes y montaña", "purificadores UV-C"],
      ["mejores-kits-emergencia-potabilizacion-agua-72h", "kit emergencia potabilizar agua 72h", "Mejores kits de filtrado y potabilización de agua para emergencias en casa", "kits de emergencia hídrica"],
      ["mejores-bolsas-recogida-agua-sucia-cnoc-hydrapak", "bolsas agua sucia filtro sawyer cnoc", "Mejores bolsas de agua sucia boca ancha compatibles con Sawyer y Katadyn", "bolsas colectoras para filtro"],
      ["mejores-pajitas-filtrantes-supervivencia", "mejores pajitas filtrantes agua supervivencia", "Mejores pajitas filtrantes portátiles para supervivencia y botiquín de montaña", "pajitas filtrantes"],
      ["mejores-filtros-agua-bikepacking-campamento", "mejores filtros agua bikepacking", "Mejores filtros compactos de agua para rutas de bikepacking sin pueblos", "filtros para bikepacking"],
    ],
    informational: [
      ["como-conectar-filtro-en-linea-a-mochila-hidratacion", "conectar filtro en linea mochila hidratacion", "Cómo instalar un filtro Sawyer o Katadyn en línea dentro del tubo de tu mochila", "montaje de filtro en línea"],
      ["filtro-0-1-micras-vs-0-2-micras-que-elimina", "filtro 0.1 vs 0.2 micras bacterias protozoos", "0.1 micras vs. 0.2 micras: qué bacterias y protozoos bloquea cada filtro (y qué pasa con virus)", "tamaño de poro y patógenos"],
      ["como-hacer-retrolavado-backflush-filtro-agua", "retrolavado backflush filtro agua sawyer", "Cómo hacer el retrolavado (backflush) de un filtro de fibra hueca para recuperar caudal", "mantenimiento backflush"],
      ["por-que-se-rompe-un-filtro-si-se-congela", "filtro agua congelado riesgo rotura", "Por qué un filtro de membrana congelado queda inservible y cómo protegerlo en vivac", "protección anticongelación de filtros"],
      ["filtro-fibra-hueca-vs-pastillas-potabilizadoras", "filtro agua vs pastillas potabilizadoras", "Filtro portátil vs. pastillas potabilizadoras: velocidad, sabor y seguridad real", "filtro vs pastillas"],
      ["como-potabilizar-agua-turbia-de-rio-en-montana", "potabilizar agua turbia rio montana", "Cómo prefiltrar y potabilizar agua turbia sin obstruir tu filtro portátil", "prefiltrado de aguas turbias"],
      ["como-comprobar-integridad-filtro-portatil", "comprobar si filtro agua esta roto", "Test de integridad: cómo saber si la membrana de tu filtro portátil sigue intacta", "test de integridad de filtro"],
      ["cuanto-tiempo-actuan-pastillas-potabilizadoras", "tiempo accion pastillas potabilizadoras agua", "Tiempos exactos de espera con dióxido de cloro e iones de plata según temperatura del agua", "tiempos de potabilización"],
      ["como-desinfectar-y-guardar-filtro-agua-entre-viajes", "guardar filtro agua portatil entre rutas", "Cómo higienizar y almacenar un filtro portátil tras una travesía para que no crie moho", "almacenamiento de filtros"],
      ["cuando-necesitas-purificador-contra-virus-y-no-solo-filtro", "filtro vs purificador virus agua montana", "Diferencia entre filtrar y purificar agua: cuándo hace falta eliminar virus", "filtración vs purificación"],
      ["como-montar-sistema-gravedad-con-bolsa-hidratacion", "sistema gravedad filtro bolsa hidratacion", "Cómo convertir tu bolsa de hidratación en un filtro por gravedad en campamento", "conversión a gravedad"],
      ["es-seguro-beber-agua-de-nieve-derretida", "beber agua nieve derretida montana", "Es seguro beber agua de nieve o glaciares sin filtrar ni remineralizar", "agua de deshielo y sales"],
      ["como-quitar-sabor-cloro-agua-potabilizada", "quitar sabor cloro agua potabilizada", "Cómo neutralizar el sabor químico tras usar pastillas potabilizadoras en ruta", "neutralizar sabor a cloro"],
    ],
  },
  "electrolitos-y-hidratacion": {
    transactional: [
      ["mejores-sales-electrolitos-en-polvo-trail-running", "mejores sales electrolitos polvo trail", "Mejores sales de electrolitos en polvo para trail running y ultradistancia", "electrolitos en polvo trail"],
      ["mejores-capsulas-sales-minerales-calambres", "mejores capsulas sales minerales deporte", "Mejores cápsulas de sales minerales (sodio y potasio) para evitar calambres", "cápsulas de sales"],
      ["mejores-bebidas-isotonicas-bajas-residuo-bolsa", "bebidas isotonicas sin azucar bolsa hidratacion", "Mejores electrolitos limpios sin colorantes ni azúcares pegajosos para soft flasks", "electrolitos sin residuo"],
      ["mejores-electrolitos-alto-sodio-1000mg-calor", "mejores electrolitos alto sodio 1000mg", "Mejores sobres de electrolitos de alto sodio (1000 mg) para sudoración intensa", "electrolitos alto sodio"],
      ["mejores-electrolitos-con-carbohidratos-ciclismo", "bebida isotonica carbohidratos ciclismo", "Mejores bebidas isotónicas con carbohidratos (ratio 2:1 y 1:0.8) para ciclismo", "isotónicos con carbohidratos"],
      ["mejores-electrolitos-naturales-sin-edulcorantes", "electrolitos naturales sin edulcorantes", "Mejores electrolitos deportivos sin edulcorantes artificiales ni aromas sintéticos", "electrolitos naturales"],
      ["mejores-electrolitos-con-magnesio-y-potasio", "electrolitos magnesio potasio resistencia", "Mejores complejos de sodio, potasio y magnesio para tiradas largas con calor", "sodio, potasio y magnesio"],
      ["mejores-electrolitos-con-cafeina-ultradistancia", "electrolitos con cafeina trail ciclismo", "Mejores tabletas y sobres de electrolitos con cafeína para etapas nocturnas", "electrolitos con cafeína"],
      ["mejores-pastilleros-estancos-capsulas-sales", "pastillero estanco capsulas sales trail", "Mejores dispensadores y pastilleros estancos para llevar cápsulas de sales sin humedad", "dispensadores de sales"],
      ["mejores-parches-medicion-tasa-sudoracion", "medir tasa sudoracion sodio deporte", "Mejores sensores y kits para medir tu tasa de sudoración y pérdida de sodio", "medición de sudoración"],
    ],
    informational: [
      ["como-calcular-tu-tasa-de-sudoracion-en-casa", "como calcular tasa de sudoracion", "Cómo calcular tu tasa exacta de sudoración (ml/hora) con una báscula en casa", "cálculo de tasa de sudoración"],
      ["cuanto-sodio-necesitas-por-hora-corriendo-o-en-bici", "cuanto sodio por hora deporte", "Cuántos mg de sodio necesitas por hora según tu perfil de sudoración y clima", "dosificación de sodio por hora"],
      ["hiponatremia-en-deportes-resistencia-como-evitarla", "hiponatremia deporte resistencia evitar", "Qué es la hiponatremia por beber solo agua en ultras y cómo prevenirla", "prevención de hiponatremia"],
      ["bebida-hipotonica-vs-isotonica-vs-hipertonica", "hipotonica vs isotonica vs hipertonica", "Bebida hipotónica, isotónica e hipertónica: diferencias de osmolaridad y absorción", "osmolaridad de bebidas"],
      ["cuando-tomar-electrolitos-antes-durante-despues", "cuando tomar electrolitos deporte", "Precarga, ingesta en ruta y rehidratación post-entreno: protocolo horario", "timing de electrolitos"],
      ["como-hacer-bebida-isotonica-casera-sin-danar-bolsa", "bebida isotonica casera receta deporte", "Receta científica de bebida isotónica casera (agua, sodio, glucosa y cítrico)", "isotónica casera"],
      ["senales-de-deshidratacion-temprana-en-montana", "senales deshidratacion en montana", "Señales tempranas de deshidratación del 2% al 4% y caída real del rendimiento", "signos de deshidratación"],
      ["por-que-no-mezclar-geles-con-isotonico-muy-concentrado", "mezclar geles con isotonico estomago", "Por qué mezclar geles energéticos con isotónico concentrado provoca molestias digestivas", "tolerancia gastrointestinal"],
      ["hidratacion-en-calor-humedo-vs-calor-seco", "hidratacion calor humedo vs seco", "Hidratación con calor húmedo frente a calor seco: impacto en la evaporación del sudor", "termorregulación y humedad"],
      ["cuanta-agua-beber-antes-de-una-carrera-larga", "prehidratacion antes de maraton trail", "Protocolo de prehidratación 24 horas y 2 horas antes de un maratón o trail", "prehidratación pre-carrera"],
      ["capsulas-de-sales-vs-polvos-en-soft-flask", "capsulas de sales vs polvos electrolitos", "Cápsulas de sales vs. electrolitos disueltos: absorción, sabor y limpieza del equipo", "cápsulas vs polvos"],
      ["como-rehidratarse-despues-de-una-salida-de-5-horas", "rehidratacion despues de entrenar largo", "Regla del 150% para rehidratarte correctamente tras salidas de más de 3 horas", "rehidratación post-esfuerzo"],
      ["hidratacion-en-frio-por-que-no-sientes-sed", "deshidratacion en frio sin sed", "Por qué te deshidratas en invierno aunque no sientas sed (diuresis por frío)", "hidratación en clima frío"],
      ["electrolitos-y-calambres-musculares-que-dice-la-ciencia", "electrolitos calambres musculares ciencia", "Calambres musculares en resistencia: papel real del sodio, fatiga neuromuscular y agua", "calambres y sodio"],
      ["color-de-la-orina-tabla-hidratacion-deportista", "color orina hidratacion deportista", "Escala del color de la orina como indicador práctico de hidratación diaria", "autocontrol de hidratación"],
    ],
  },
  resenas: {
    transactional: [
      ["camelbak-mule-12-vs-osprey-raptor-14", "camelbak mule 12 vs osprey raptor 14", "CamelBak M.U.L.E. 12 vs. Osprey Raptor 14: comparativa MTB punto por punto", "CamelBak MULE vs Osprey Raptor"],
      ["uswe-outlander-vs-camelbak-rogue-light", "uswe outlander vs camelbak rogue", "USWE Outlander vs. CamelBak Rogue Light: arnés antirebote vs. polivalencia", "USWE Outlander vs CamelBak Rogue"],
      ["salomon-adv-skin-12-vs-osprey-duro-6", "salomon adv skin 12 vs osprey duro 6", "Salomon Adv Skin 12 vs. Osprey Duro 6: duelo de chalecos para montaña", "Salomon Adv Skin vs Osprey Duro"],
      ["sawyer-squeeze-vs-katadyn-befree", "sawyer squeeze vs katadyn befree", "Sawyer Squeeze vs. Katadyn BeFree: caudal, vida útil y facilidad de limpieza", "Sawyer Squeeze vs Katadyn BeFree"],
      ["hydrapak-velocity-vs-camelbak-crux", "hydrapak velocity vs camelbak crux", "Hydrapak Velocity vs. CamelBak Crux: qué depósito de agua es mejor en ruta", "Hydrapak vs CamelBak Crux"],
      ["evoc-hip-pack-pro-3-vs-osprey-seral-7", "evoc hip pack pro vs osprey seral", "Evoc Hip Pack Pro 3 vs. Osprey Seral 7: comparativa de riñoneras MTB", "Evoc Hip Pack vs Osprey Seral"],
      ["deuter-race-air-vs-osprey-syncro-12", "deuter race air vs osprey syncro", "Deuter Race Air vs. Osprey Syncro 12: duelo de mochilas MTB con espalda ventilada", "Deuter Race Air vs Osprey Syncro"],
      ["lifestraw-peak-vs-sawyer-mini", "lifestraw peak vs sawyer mini", "LifeStraw Peak Solo vs. Sawyer Mini: cuál filtra más rápido sin atascarse", "LifeStraw Peak vs Sawyer Mini"],
      ["nathan-vaporair-vs-salomon-active-skin-8", "nathan vaporair vs salomon active skin 8", "Nathan VaporAir 7L vs. Salomon Active Skin 8: bolsa trasera vs. soft flasks", "Nathan VaporAir vs Salomon Active Skin"],
      ["camelbak-classic-light-analisis-opiniones", "camelbak classic light 2l analisis", "CamelBak Classic Light 2L: análisis técnico, peso real y comparativa", "CamelBak Classic Light 2L"],
      ["osprey-skarab-22-analisis-opiniones", "osprey skarab 22 analisis", "Osprey Skarab 22 con depósito Hydraulics 2.5L: prueba completa de trekking", "Osprey Skarab 22"],
      ["uswe-airborne-9-analisis-mtb", "uswe airborne 9 analisis", "USWE Airborne 9 / MTB Hydro 8: análisis del arnés NDM en descensos técnicos", "USWE Airborne / MTB Hydro"],
      ["salomon-sense-pro-5-analisis-competicion", "salomon sense pro 5 analisis", "Salomon Sense Pro 5: análisis del chaleco de competición ultraligero", "Salomon Sense Pro 5"],
      ["osprey-hydraulics-lt-2-5l-analisis", "osprey hydraulics lt 2.5l analisis", "Depósito Osprey Hydraulics LT 2.5L: prueba de estanqueidad, sabor y flujo", "Osprey Hydraulics LT 2.5L"],
      ["hydrapak-seeker-3l-analisis-outdoor", "hydrapak seeker 3l analisis", "HydraPak Seeker 3L plegable: análisis para trekking, filtrado y campamento", "HydraPak Seeker 3L"],
      ["grayl-geopress-analisis-purificador", "grayl geopress analisis opiniones", "Grayl GeoPress 710 ml: análisis del purificador por prensa contra virus", "Grayl GeoPress"],
      ["camelbak-podium-chill-analisis-bidon", "camelbak podium chill analisis", "CamelBak Podium Chill 620 ml: prueba de aislamiento y válvula Jet Valve", "CamelBak Podium Chill"],
      ["deuter-streamer-3l-analisis-reservorio", "deuter streamer 3l analisis", "Deuter Streamer 3.0L (fabricado por Source): análisis de su película antisabor", "Deuter Streamer 3L"],
      ["evoc-fr-trail-20-analisis-enduro", "evoc fr trail 20 analisis", "Evoc FR Trail 20L con protector Liteshield: análisis completo para enduro MTB", "Evoc FR Trail 20L"],
      ["aonijie-c9104-chaleco-trail-analisis", "aonijie chaleco hidratacion analisis", "Chaleco de hidratación Aonijie 5L/12L: análisis real frente a Salomon", "Aonijie chalecos trail"],
    ],
    informational: [
      ["garantia-camelbak-osprey-hydrapak-comparativa", "garantia camelbak osprey hydrapak", "Garantía de por vida en CamelBak, Osprey y HydraPak: qué cubre y cómo tramitarla", "garantías oficiales de marcas"],
      ["donde-se-fabrican-depositos-source-hydrapak", "fabricantes depositos hidratacion source hydrapak", "Quién fabrica realmente los depósitos de agua de Osprey, Salomon, Deuter y USWE", "fabricantes OEM de reservorios"],
      ["como-identificar-chaleco-salomon-original-vs-imitacion", "salomon adv skin original vs imitacion", "Cómo distinguir un chaleco Salomon original de una réplica antes de comprar", "autenticidad de equipamiento"],
      ["repuestos-compatibles-camelbak-crux-antidote", "repuestos camelbak crux vs antidote", "Diferencias entre depósitos CamelBak Crux y Antidote: compatibilidad de piezas", "evolución CamelBak Crux"],
      ["como-elegir-entre-marcas-gama-alta-y-economicas", "mochilas hidratacion gama alta vs baratas", "Mochila de hidratación de 35 € vs. 130 €: dónde se nota de verdad la diferencia", "gama económica vs gama pro"],
    ],
  },
  usos: {
    transactional: [
      ["mejores-perchas-secado-bolsa-hidratacion", "percha secado bolsa hidratacion", "Mejores perchas y bastidores de secado para depósitos de hidratación", "perchas de secado"],
      ["mejores-cepillos-flexibles-tubo-hidratacion", "cepillo flexible tubo mochila agua", "Mejores cepillos flexibles de 90 cm para limpiar mangueras de hidratación", "cepillos para manguera"],
      ["mejores-fundas-termicas-tubo-neopreno", "funda termica neopreno tubo hidratacion", "Mejores fundas térmicas de neopreno para evitar calor y hielo en el tubo", "fundas térmicas de tubo"],
    ],
    informational: [
      ["como-quitar-manchas-negras-tubo-hidratacion", "quitar manchas negras tubo hidratacion", "Cómo eliminar puntos negros y moho incrustado en el interior de la manguera", "limpieza de moho en tubo"],
      ["como-limpiar-bolsa-hidratacion-con-vinagre-blanco", "limpiar bolsa hidratacion vinagre blanco", "Limpiar la bolsa de agua con vinagre blanco: proporción segura y aclarado", "limpieza con vinagre"],
      ["como-limpiar-bolsa-hidratacion-con-bicarbonato-limon", "limpiar bolsa hidratacion bicarbonato limon", "Protocolo exacto con bicarbonato y limón para desodorizar reservorios TPU", "bicarbonato y limón"],
      ["como-lubricar-juntas-toricas-conector-bolsa-agua", "lubricar junta torica bolsa hidratacion", "Cómo lubricar juntas tóricas de grado alimentario para evitar fugas en el conector", "cuidado de juntas tóricas"],
      ["como-arreglar-boquilla-silicona-que-gotea", "arreglar boquilla mochila agua gotea", "Por qué gotea tu boquilla de silicona y cómo saber si tiene arreglo o toca recambio", "diagnóstico de goteo en boquilla"],
      ["como-secar-manguera-hidratacion-rapido", "como secar manguera mochila hidratacion", "Truco centrífugo y secado vertical para dejar el tubo 100% seco en minutos", "secado rápido del tubo"],
      ["como-lavar-mochila-hidratacion-en-lavadora-si-o-no", "lavar mochila hidratacion lavadora", "Se puede meter una mochila de hidratación en la lavadora: riesgos y lavado a mano", "lavado del tejido exterior"],
      ["como-reimpermeabilizar-mochila-hidratacion-dwr", "impermeabilizar mochila hidratacion dwr", "Cómo renovar el tratamiento repelente DWR de tu mochila tras varias temporadas", "renovación DWR"],
      ["como-desatascar-valvula-de-mordida-bajo-caudal", "valvula mochila hidratacion sale poca agua", "Sale poca agua de tu mochila de hidratación: 6 causas y cómo restaurar el caudal", "recuperar caudal en válvula"],
    ],
  },
  guias: {
    transactional: [
      ["mejores-mochilas-hidratacion-calidad-precio", "mejores mochilas hidratacion calidad precio", "Mejores mochilas de hidratación calidad-precio (análisis por franjas de presupuesto)", "calidad-precio por presupuesto"],
      ["mejores-mochilas-hidratacion-impermeables-costuras-selladas", "mejores mochilas hidratacion impermeables", "Mejores mochilas de hidratación impermeables con costuras termoselladas", "mochilas impermeables"],
      ["mejores-accesorios-repuestos-mochila-hidratacion", "accesorios repuestos mochila hidratacion", "Mejores accesorios y repuestos imprescindibles para mejorar cualquier mochila de agua", "accesorios y mejoras"],
    ],
    informational: [
      ["como-medir-longitud-torso-mochila-hidratacion", "como medir torso mochila hidratacion", "Cómo medir la longitud de tu torso en cm para acertar con la talla de mochila", "medición del torso"],
      ["diferencia-entre-volumen-carga-y-capacidad-agua", "volumen carga vs capacidad bolsa agua", "Volumen total (L) vs. capacidad de agua (L): cómo leer bien las fichas técnicas", "lectura de capacidades"],
      ["guia-materiales-tejidos-ripstop-cordura-denier", "tejidos ripstop cordura denier mochilas", "Ripstop 100D, 210D y Cordura 500D: qué significan los deniers en durabilidad y peso", "guía de tejidos y deniers"],
      ["como-elegir-mochila-hidratacion-segun-clima", "elegir mochila hidratacion segun clima", "Cómo cambia la mochila de hidratación ideal entre verano seco, lluvia y nieve", "elección por climatología"],
      ["checklist-primera-salida-con-mochila-hidratacion", "primera salida mochila hidratacion consejos", "Checklist antes de estrenar tu mochila de hidratación para evitar sorpresas en ruta", "estreno sin fallos"],
      ["errores-mas-caros-al-comprar-mochila-hidratacion", "errores comprar mochila hidratacion", "8 errores habituales al comprar mochila de hidratación online y cómo evitarlos", "errores de compra"],
    ],
  },
  tecnologia: {
    transactional: [
      ["mejores-mochilas-espaldera-malla-suspendida", "mochilas hidratacion espalda malla suspendida", "Mejores mochilas de hidratación con espaldera de malla tensada anti-sudor", "espalderas suspendidas"],
      ["mejores-sistemas-hidratacion-presurizados-geigerrig", "sistemas hidratacion presurizados", "Mejores depósitos de hidratación presurizados para beber sin succionar", "depósitos presurizados"],
      ["mejores-bolsas-hidratacion-antimicrobianas-plata", "bolsas hidratacion recubrimiento antimicrobiano", "Mejores reservorios con película interior antimicrobiana de baja adherencia", "depósitos antimicrobianos"],
    ],
    informational: [
      ["como-funciona-valvula-autosellante-silicona", "como funciona valvula mordida silicona", "Ingeniería de la válvula de mordida autosellante: caudal, hendidura y durabilidad", "ingeniería de válvulas"],
      ["malla-suspendida-vs-espuma-acanalada-ventilacion", "malla suspendida vs espuma acanalada mochila", "Espaldera de malla suspendida vs. espuma acanalada: ventilación frente a estabilidad", "arquitectura de espalderas"],
      ["que-significa-libre-de-bpa-bps-pvc-pfas-hidratacion", "libre bpa bps pvc pfas hidratacion", "Qué significan realmente BPA-free, BPS-free, PVC-free y PFAS-free en bolsas de agua", "seguridad de polímeros"],
      ["como-funciona-aislamiento-termico-reflectante-bolsas", "aislamiento termico reflectante mochila agua", "Aislamiento térmico en mochilas de agua: espuma de celda cerrada frente a aluminio", "física del aislamiento térmico"],
      ["soldadura-radiofrecuencia-rf-en-bolsas-agua", "soldadura radiofrecuencia bolsas hidratacion", "Por qué la soldadura por radiofrecuencia (RF) evita fugas en los depósitos modernos", "soldadura RF en depósitos"],
    ],
  },
};

// Structured expansion matrices to cleanly reach the exact 1,600 quota with 100% distinct, meaningful Spanish SEO intents
const EXPANSION_MODIFIERS = {
  actividades: {
    transactional: [
      { base: "trekking", variants: ["15l-ligeras", "20l-un-dia", "25l-tecnico", "30l-varios-dias", "calor-extremo", "lluvia-impermeable", "mujer-ergonomica", "hombre-espalda-larga", "ultraligeras-sub-600g", "economicas-menos-60-euros", "con-porta-bastones", "alta-montana-3000m"] },
      { base: "senderismo", variants: ["1-5l-paseos-cortos", "2l-polivalentes", "3l-sin-fuentes", "verano-ventiladas", "invierno-termicas", "principiantes-calidad-precio", "impermeables-tormenta", "con-cinturon-lumbar", "familia-ninos", "compactas-plegables"] },
      { base: "bikepacking-gravel", variants: ["1-5l-aero", "2l-larga-distancia", "3l-autosuficiencia", "impermeables-barro", "ultraligeras-competicion", "con-bolsillo-herramientas"] },
      { base: "outdoor-aventura", variants: ["esqui-alpinismo-termica", "kayak-estanca-2l", "caza-camuflaje-silenciosa", "pesca-vadeo-compacta", "campamento-base-3l", "emergencias-supervivencia-3l", "viaje-cabina-plegable", "trabajo-exterior-reflectante", "fotografia-montana-compartimentos", "escalada-roca-abrasion", "moto-offroad-antipolvo", "rafting-secado-rapido", "snowboard-protector-espalda", "festivales-antirrobo-2l", "observacion-aves-ligera", "orientacion-raid-8l", "caminata-larga-confort", "travesia-pirineos-25l", "andes-altitud-3l", "ruta-desierto-aislada", "selva-antimoho-2l", "carreras-obstaculos-compacta", "canicross-manos-libres", "marcha-nordica-ergonomica"] },
    ],
    informational: [
      { prefix: "guia-hidratacion", subjects: ["trekking-verano", "trekking-invierno", "alta-montana-mas-3000m", "senderismo-desnivel-positivo", "senderismo-con-calor-seco", "senderismo-con-humedad", "esqui-travesia-frio", "snowboard-jornada-completa", "escalada-pared-larga", "via-ferrata-verano", "kayak-travesia-mar", "rafting-aguas-bravas", "paddle-surf-larga-distancia", "barranquismo-verano", "caza-rececho-montana", "pesca-rio-todo-el-dia", "campamento-sin-fuentes", "emergencias-corte-suministro", "moto-enduro-terreno-roto", "moto-trail-viajes-largos", "quad-rutas-polvo", "trabajo-agricola-verano", "construccion-ola-calor", "brigadas-forestales-campo", "festivales-verano-seguridad", "viajes-senderismo-extranjero", "camino-santiago-primavera", "camino-santiago-otono", "fast-hiking-ritmo-alto", "raquetas-nieve-invierno", "espeleologia-cuevas-humedas", "canicross-verano-cuidados", "marcha-nordica-larga", "orientacion-raids-24h", "desierto-control-reservas", "selva-potabilizacion-constante", "parques-nacionales-sin-agua", "rutas-familiares-ninos", "personas-mayores-senderismo", "principiantes-primera-travesia"] },
      { prefix: "como-elegir-capacidad-agua", subjects: ["ruta-10km-montana", "ruta-20km-desnivel", "travesia-dos-dias", "jornada-calor-35-grados", "salida-invierno-bajo-cero", "bici-gravel-100km", "excursion-sin-fuentes", "viaje-mochila-cabina", "campamento-familiar", "emergencia-hogar-72h", "moto-offroad-4-horas", "escalada-clasica-todo-dia", "kayak-costero-3-horas", "esqui-fondo-2-horas", "trabajo-campo-8-horas", "caminata-urbana-turismo", "entrenamiento-altura-2500m", "ruta-costera-humeda", "senderismo-otono-templado", "travesia-alta-ruta", "fast-hiking-30km", "caza-montana-larga", "pesca-embarcacion-dia", "fotografia-amanecer-montana", "raid-aventura-equipos"] },
    ],
  },
  "chalecos-trail": {
    transactional: [
      { base: "chalecos-trail", variants: ["2l-carrera-vertical", "3l-kilometro-vertical", "4l-entrenamiento-diario", "5l-media-maraton-montana", "6l-trail-tecnico", "7l-versatil-todo-uso", "8l-maraton-alpino", "9l-media-distancia", "10l-ultra-50k", "12l-ultra-100k", "15l-etapas-autosuficiencia", "18l-fastpacking", "20l-travesia-corriendo", "hombre-torso-largo", "hombre-pecho-ancho", "mujer-sin-presion-pecho", "mujer-5l-ligero", "mujer-10l-ultra", "mujer-12l-larga-distancia", "con-dos-soft-flasks-500ml", "con-bolsa-1-5l-incluida", "con-bolsa-2l-incluida", "sin-rebote-descensos", "ultratranspirables-malla-3d", "impermeables-lluvia-fria", "reflectantes-ultra-nocturna", "con-bolsillo-trasero-pasante", "con-funda-termica-interna", "con-silbato-emergencia", "con-soporte-carcaj-trasero", "con-portabastones-delantero", "con-portabastones-horizontal", "con-bolsillo-cremallera-movil", "con-bolsillo-basura-geles", "economicos-menos-45-euros", "gama-media-70-100-euros", "gama-alta-competicion", "talla-xs-corredores-ligeros", "talla-s-ajuste-ceñido", "talla-m-polivalente", "talla-l-confort", "talla-xl-pecho-amplio", "corredores-principiantes-trail", "corredores-maraton-asfalto", "carreras-25k-30k", "carreras-42k-montana", "carreras-60k-80k", "carreras-100-kilometros", "carreras-por-etapas", "entrenamiento-verano-calor", "entrenamiento-invierno-capas", "skyrunning-tecnico-ligero", "verticales-sub-150g", "caminatas-rapidas-speed-hiking", "gravel-running-mixto", "asfalto-tiradas-30k", "sin-costuras-antirozaduras", "con-correas-quick-link", "con-cierre-magnetico-pecho", "con-bolsillos-laterales-rapidos", "color-claro-reflejo-solar", "negro-minimalista-running", "compatibles-con-filtro-agua", "compatibles-con-bolsa-2l", "con-doble-acceso-trasero", "para-camiseta-sin-mangas", "para-chaqueta-membrana-invierno", "para-dorsal-frontal-integrado", "peso-pluma-menos-180g", "durabilidad-tejido-ripstop", "con-espacio-frontal-geles", "para-tiradas-10k-calor", "para-media-maraton-verano", "para-ultra-alta-montana", "para-senderos-tecnicos-roca", "para-clima-humedo-costero", "para-entrenos-nocturnos-frontal"] },
    ],
    informational: [
      { prefix: "guia-chaleco-trail", subjects: ["ajuste-correas-esternon-sin-opresion", "medir-pecho-con-o-sin-chaqueta", "talla-entre-dos-medidas-cual-elegir", "reparto-peso-delante-vs-detras", "como-llevar-cortavientos-en-chaleco-5l", "como-llevar-frontal-y-bateria-extra", "como-llevar-manta-termica-y-botiquin", "donde-guardar-geles-y-barritas-carrera", "como-usar-bolsillo-canguro-trasero", "como-secar-chaleco-entre-etapas", "cada-cuanto-lavar-chaleco-sudor-sal", "como-quitar-olor-sudor-malla-3d", "como-reparar-cremallera-atascada-sal", "como-arreglar-costura-bolsillo-elastico", "como-ajustar-chaleco-con-pecho-grande", "como-ajustar-chaleco-hombros-estrechos", "cuando-usar-2-soft-flasks-de-500ml", "cuando-anadir-tercer-soft-flask-calor", "cuando-añadir-bolsa-trasera-1-5l-ultra", "como-sacar-y-meter-bastones-sin-parar", "carcaj-trasero-vs-gomas-delanteras", "donde-llevar-el-movil-sin-que-se-moje", "como-evitar-que-el-chaleco-suba-al-cuello", "como-evitar-rozaduras-en-costillas", "como-evitar-rozaduras-en-claviculas", "uso-vaselina-antirozaduras-con-chaleco", "diferencia-malla-elastica-vs-rigida", "ventajas-chaleco-12l-semivacio-vs-5l", "como-comprimir-carga-en-chaleco-12l", "checklist-utmb-en-chaleco-12l", "checklist-maraton-montana-en-chaleco-8l", "checklist-media-maraton-en-chaleco-5l", "errores-correr-con-chaleco-mal-apretado", "errores-llenar-demasiado-la-espalda", "como-beber-en-subidas-fuertes-sin-ahogo", "como-rellenar-soft-flasks-avituallamiento", "truco-hielo-en-bolsillo-trasero-verano", "como-proteger-agua-del-calor-corporal", "chaleco-trail-en-invierno-tubo-congelado", "que-hacer-si-se-rompe-hebilla-carrera", "vida-util-media-chaleco-trail-running", "senales-para-jubilar-tu-chaleco-trail", "como-guardar-chaleco-trail-fuera-temporada", "como-probar-chaleco-nuevo-antes-carrera", "cuantos-kilometros-adaptacion-chaleco", "chaleco-vs-cinturon-en-carreras-20k", "chaleco-vs-handheld-en-verano", "como-llevar-vaso-plegable-en-chaleco", "como-sujetar-llaves-y-dinero-seguro", "como-identificar-chaleco-transpirable", "como-reducir-ruido-objetos-en-chaleco", "hidratacion-por-tiempo-en-carrera-trail", "cuantos-ml-caben-en-chaleco-5l-total", "diferencias-chaleco-hombre-vs-mujer", "patronaje-anatomico-femenino-ventajas", "chaleco-trail-para-caminar-rapido-ventajas", "como-elegir-chaleco-segun-tu-sudoracion", "peso-del-agua-y-cadencia-en-subida", "como-usar-silbato-emergencia-chaleco", "como-fijar-dorsal-sin-agujerear-chaleco", "bolsillo-impermeable-vs-bolsa-zip-movil", "mantenimiento-gomas-elasticas-sol-sudor", "como-evitar-moho-en-bolsillos-de-malla", "diferencia-chaleco-competicion-vs-entrenamiento", "como-elegir-entre-4l-y-8l-si-empiezas", "como-elegir-entre-8l-y-12l-para-ultras", "cuanto-pesa-chaleco-cargado-ultra-50k", "como-ahorrar-300g-en-equipo-de-trail", "errores-en-avituallamientos-con-chaleco", "como-organizar-nutricion-liquida-y-agua", "combinar-isotonia-en-un-flask-y-agua-en-otro", "que-llevar-en-chaleco-entreno-invernal"] },
    ],
  },
  "ciclismo-mtb": {
    transactional: [
      { base: "mochilas-mtb", variants: ["1-5l-xc-competicion", "2l-salidas-cortas", "3l-rutas-larga-duracion", "6l-compacta-sendero", "8l-trail-mtb", "10l-polivalente", "12l-all-mountain", "14l-enduro-tecnico", "16l-jornada-completa", "18l-travesia-alpes", "20l-ruta-dos-dias", "25l-transpirenaica", "con-protector-nivel-2", "con-protector-extraible", "con-porta-casco-integral", "con-porta-casco-abierto", "con-porta-rodilleras-correas", "con-funda-impermeable-barro", "con-clip-magnetico-tubo", "con-espaldera-air-mesh", "con-espaldera-suspendida", "con-cinturon-lumbar-bolsillos", "con-bolsillo-gafas-forrado", "con-compartimento-bateria-bosch", "con-compartimento-bateria-shimano", "con-silbato-pecho-emergencia", "con-luz-trasera-anclaje", "con-detalles-reflectantes", "ultraligeras-sub-450g", "impermeables-costuras-selladas", "antirebote-arnés-4-puntos", "para-gravel-2l-ligera", "para-gravel-bikepacking-12l", "para-carretera-gran-fondo", "para-ciclocross-calentamiento", "para-descenso-enduro-ligera", "para-bike-park-proteccion", "para-mtb-verano-maxima-ventilacion", "para-mtb-invierno-tubo-termico", "para-principiantes-menos-50-euros", "gama-media-70-110-euros", "gama-pro-enduro-150-euros", "hombre-torso-grande", "mujer-mtb-ajuste-pecho", "jovenes-cadetes-mtb", "compatibles-deposito-3l", "con-deposito-hydrapak-incluido", "con-deposito-crux-incluido", "con-deposito-osprey-incluido", "con-bolsa-herramientas-extraible", "con-salida-tubo-ambidiestra", "con-compresion-lateral-carga", "para-rutas-nocturnas-bateria-foco", "para-e-mtb-enduro-20l", "para-xcm-maraton-btt", "para-rutas-barro-facil-lavado", "resistentes-abrasion-cordura", "color-alta-visibilidad-carretera", "minimalistas-solo-agua-llaves", "con-acceso-lateral-rapido", "con-bolsillo-bomba-alta-presion", "con-bolsillo-co2-y-mechas", "para-viajes-btt-alforjas", "para-senderos-estrechos-perfil-fino", "para-climas-calurosos-aisladas", "con-tapa-antipolvo-valvula", "para-enduro-electrico-estables", "para-maraton-100km-btt", "para-entrenamientos-diarios-2h", "para-travesia-varios-dias-btt", "con-bolsillo-llaves-mosqueton", "con-correa-pecho-regulable"] },
    ],
    informational: [
      { prefix: "guia-mtb-hidratacion", subjects: ["elegir-litros-segun-horas-btt", "posicion-tubo-hombro-izquierdo-o-derecho", "beber-en-bajada-tecnica-sin-soltar-manillar", "diferencia-mochila-xc-vs-enduro", "como-colocar-rodilleras-y-coderas-fuera", "como-llevar-camara-repuesto-y-desmontables", "checklist-herramientas-en-mochila-mtb", "como-evitar-sudor-excesivo-espalda-bici", "comparativa-ventilacion-airscape-vs-aircontact", "como-revisar-protector-dorsal-tras-caida", "caducidad-protectores-dorsales-mochila", "mochila-con-bateria-ebike-centro-gravedad", "compatibilidad-baterias-ebike-en-mochilas", "como-evitar-que-la-mochila-golpee-el-casco", "ajuste-correa-lumbar-en-posicion-pedaleo", "por-que-duele-el-cuello-con-mochila-mtb", "como-reducir-peso-en-mochila-maraton-btt", "hidratacion-xcm-100km-estrategia-agua", "combinar-bidon-isotonico-y-mochila-agua", "como-usar-funda-lluvia-sin-tapar-el-tubo", "como-limpiar-barro-de-cremalleras-mtb", "mantenimiento-clip-magnetico-barro-arena", "como-proteger-gafas-mtb-en-la-mochila", "donde-llevar-botiquin-en-salidas-enduro", "errores-hidratacion-ciclismo-verano", "cuanto-beber-por-hora-en-mtb-subida", "hidratacion-mtb-invierno-agua-fria", "como-fijar-luz-trasera-en-mochila-ciclismo", "ventajas-perfil-estrecho-en-senderos", "como-elegir-mochila-mtb-segun-estatura", "mochila-mtb-para-mujer-diferencias-reales", "bikepacking-bolsa-cuadro-vs-mochila-espalda", "como-rutear-tubo-desde-bolsa-de-cuadro", "hidratacion-gravel-rutas-sin-pueblos", "hidratacion-carretera-gran-fondo-calor", "como-evitar-que-el-agua-se-caliente-bici", "truco-congelar-tercio-bolsa-para-mtb", "peso-ideal-mochila-mtb-para-senderos", "como-comprimir-mochila-mtb-semivacia", "organizacion-bolsillos-acceso-en-marcha", "como-secar-protector-dorsal-tras-lluvia", "como-lavar-tirantes-con-sal-de-sudor", "diferencia-bolsa-2l-vs-3l-en-mtb", "cuando-basta-con-rinonera-en-lugar-de-mochila", "como-elegir-mochila-para-bike-park", "hidratacion-en-carreras-enduro-enlaces", "como-llevar-chubasquero-y-guantes-extra", "seguridad-nocturna-con-mochila-btt", "como-transportar-bateria-foco-en-mochila", "como-arreglar-cinta-pecho-rota-en-ruta", "cuando-cambiar-de-bidones-a-mochila-mtb", "impacto-aerodinamico-mochila-en-gravel", "como-llevar-documentacion-y-movil-seco", "checklist-travesia-mtb-varios-dias", "como-evitar-rozaduras-maillot-con-mochila", "materiales-resistentes-a-zarzas-y-rocas", "como-elegir-entre-10l-y-16l-en-mtb", "diferencias-arnes-clasico-vs-ndm-mtb", "como-evitar-que-el-tubo-cuelgue-en-bajada", "consejos-hidratacion-principiantes-btt", "como-llevar-sales-y-geles-accesibles-mtb", "errores-al-guardar-la-mochila-mtb-humeda", "como-alargar-la-vida-de-una-mochila-mtb", "como-probar-ajuste-mochila-encima-bici", "guia-compatibilidad-porta-casco-integral", "como-adaptar-mochila-senderismo-a-mtb"] },
    ],
  },
  "bolsas-y-reservorios": {
    transactional: [
      { base: "bolsas-hidratacion", variants: ["1l-compacta-ninos-trail", "1-5l-perfil-fino", "1-5l-cierre-deslizante", "1-5l-boca-roscada", "2l-tpu-reforzado", "2l-con-tabique-baffle", "2l-con-tubo-termico", "2l-con-conector-rapido", "2l-reversible-facil-secado", "2l-economica-sin-bpa", "2-5l-trekking-estabilizada", "2-5l-boca-ancha-hielo", "3l-tactica-alta-resistencia", "3l-cierre-slide-seal", "3l-con-tubo-aislado-invierno", "3l-para-mochilas-trekking", "3l-para-mtb-larga-distancia", "3l-con-filtro-compatible", "lumbar-1-5l-baja-gravedad", "lumbar-2l-rinonera-mtb", "antimicrobiana-sin-sabor", "con-llave-on-off-metalica", "con-valvula-45-grados", "con-valvula-90-grados", "con-valvula-alto-flujo", "compatibles-mochilas-salomon", "compatibles-mochilas-osprey", "compatibles-mochilas-camelbak", "compatibles-mochilas-deuter", "compatibles-mochilas-evoc", "compatibles-mochilas-decathlon", "compatibles-mochilas-tacticas", "plegable-4l-campamento", "plegable-6l-expedicion", "plegable-10l-gravedad", "con-asa-llenado-una-mano", "con-escala-medicion-ml", "con-funda-neopreno-incluida", "pack-doble-2l-repuesto", "ultrafina-chaleco-running"] },
      { base: "repuestos-hidratacion", variants: ["tubo-repuesto-100cm-universal", "tubo-aislado-invierno-neopreno", "tubo-silicona-sin-sabor", "boquilla-silicona-pack-4", "boquilla-con-llave-cierre", "boquilla-con-tapa-antipolvo", "valvula-mordida-camelbak-compatible", "valvula-mordida-hydrapak-compatible", "valvula-mordida-osprey-compatible", "conector-rapido-quick-disconnect", "adaptador-llenado-por-tubo", "adaptador-filtro-en-linea-1-4", "iman-pecho-tubo-universal", "clip-pinza-tirante-tubo", "percha-secado-plegable-universal", "cepillo-largo-tubo-100cm", "kit-limpieza-4-en-1-completo", "pastillas-efervescentes-pack-12", "pastillas-sin-cloro-pack-24", "juntas-toricas-repuesto-silicona", "cierre-deslizante-repuesto-slider", "funda-aislante-bolsa-2l", "funda-aislante-bolsa-3l", "parches-tpu-impermeables-pack", "pegamento-flexible-tpu-outdoor", "grifo-campamento-para-bolsa", "tapon-boca-rosca-repuesto", "valvula-alta-presion-ducha-camp"] },
    ],
    informational: [
      { prefix: "guia-reservorio", subjects: ["diferencia-bolsa-1-5l-vs-2l-peso-real", "diferencia-bolsa-2l-vs-3l-espacio", "por-que-las-bolsas-se-abomban-en-la-espalda", "como-funciona-el-cierre-slide-seal", "como-reemplazar-slider-perdido", "como-medir-diametro-interior-tubo-mm", "tubo-de-pvc-vs-tpu-vs-silicona", "por-que-se-pone-amarillo-el-tubo-agua", "cada-cuanto-cambiar-el-tubo-hidratacion", "como-instalar-conector-quick-link-en-tubo", "como-rellenar-bolsa-sin-sacarla-de-mochila", "ventajas-valvula-45-grados-vs-recta", "ventajas-valvula-90-grados-mtb", "como-saber-si-la-boquilla-esta-desgastada", "como-evitar-que-se-desprenda-la-silicona", "como-desinfectar-valvula-con-agua-oxigenada", "por-que-suena-aire-al-succionar-tubo", "solucion-flujo-lento-en-bolsa-nueva", "como-comprobar-fugas-con-prueba-aire", "donde-suelen-aparecer-pinchazos-en-bolsas", "se-puede-pegar-una-bolsa-peva-con-parche", "por-que-no-usar-superglue-en-bolsa-agua", "como-quitar-sabor-plastico-bolsa-nueva-24h", "funciona-el-zumo-de-limon-para-quitar-olor", "funciona-la-sal-gruesa-para-limpiar-bolsa", "como-limpiar-bolsa-tras-usar-isotonico", "como-limpiar-bolsa-tras-usar-cafe-o-te", "puedes-poner-agua-caliente-en-bolsa-tpu", "temperatura-maxima-soportada-por-tpu", "como-evitar-condensacion-en-la-espalda", "como-usar-funda-termica-para-bolsa-agua", "cuanto-mantiene-el-frio-una-funda-aluminio", "como-colgar-bolsa-sin-percha-especial", "truco-papel-cocina-para-secar-bolsa", "como-desmontar-tapa-roscada-para-limpiar", "como-limpiar-junta-de-goma-de-la-tapa", "como-enrutar-tubo-por-dentro-del-tirante", "como-usar-adaptador-filtro-con-deposito", "como-rellenar-bolsa-desde-arroyo-con-filtro", "como-reutilizar-bolsa-vieja-en-campamento", "que-significa-recubrimiento-glass-like-source", "diferencia-entre-deposito-vertical-y-lumbar", "como-evitar-dobleces-en-el-tubo-en-la-salida", "como-fijar-bolsa-si-tu-mochila-no-tiene-gancho", "como-saber-cuanta-agua-te-queda-sin-abrir", "ventajas-bolsa-transparente-vs-ahumada", "proteccion-uv-en-tubos-oscuros-evita-algas", "como-evitar-algas-verdes-en-la-manguera", "como-eliminar-biofilm-viscoso-de-la-bolsa", "son-aptas-para-lavavajillas-las-bolsas-tpu", "como-secar-valvula-despues-de-lavarla", "como-guardar-varios-meses-sin-olor-a-humedad", "peso-real-bolsa-vacia-vs-llena-tabla", "por-que-elegir-bolsa-reversible-si-usas-sales", "como-conectar-dos-tubos-de-distinta-marca", "como-evitar-fuga-por-mal-cierre-deslizante", "checklist-estanqueidad-antes-de-salir", "como-evitar-que-se-congele-la-salida-bolsa", "que-hacer-si-se-congela-la-boquilla-en-ruta", "compatibilidad-bolsas-universales-en-chalecos", "como-evitar-que-la-bolsa-se-deslice-abajo", "durabilidad-real-bolsas-tpu-frente-a-peva", "reciclaje-responsable-de-bolsas-de-hidratacion", "diferencias-valvula-de-mordida-vs-pulsador", "como-purgar-tubo-soplando-hacia-atras", "errores-frecuentes-con-conectores-rapidos", "como-elegir-tamano-de-deposito-para-tu-mochila", "ventajas-de-tener-dos-bolsas-intercambiables", "como-desinfectar-deposito-comprado-segunda-mano", "control-calidad-juntas-antes-de-travesia"] },
    ],
  },
  "soft-flasks-y-botellas": {
    transactional: [
      { base: "soft-flasks", variants: ["150ml-geles-energeticos", "200ml-nutricion-liquida", "250ml-running-asfalto", "300ml-cinturon-compacto", "350ml-infantil-ligero", "500ml-boca-28mm-estandar", "500ml-boca-42mm-rapida", "500ml-con-pajita-larga", "500ml-termico-aislado", "500ml-base-conica-salomon", "500ml-pack-2-unidades", "500ml-con-tapa-antipolvo", "500ml-economicos-pack", "600ml-boca-ancha-ultra", "600ml-con-pajita-trail", "750ml-trekking-plegable", "1l-plegable-senderismo", "1l-compatible-filtro-42mm", "con-boquilla-bloqueo-giro", "sin-sabor-tpu-medico", "compatibles-chalecos-salomon", "compatibles-chalecos-osprey", "compatibles-chalecos-nathan", "compatibles-chalecos-aonijie", "para-geles-con-boquilla-ancha", "ultra-ligeros-menos-35g"] },
      { base: "botellas-termicas-y-bidones", variants: ["acero-500ml-deporte-gimnasio", "acero-750ml-senderismo", "acero-1l-doble-pared-montana", "acero-1-5l-excursion-familia", "acero-con-pajita-abatible", "acero-tapon-rosca-estanco", "acero-boca-ancha-hielo", "acero-ultraligera-trekking", "acero-para-portabidon-bici", "bidon-ciclismo-550ml-ligero", "bidon-ciclismo-620ml-termico", "bidon-ciclismo-710ml-verano", "bidon-ciclismo-750ml-ruta", "bidon-ciclismo-950ml-gran-fondo", "bidon-ciclismo-con-tapa-barro", "bidon-ciclismo-acero-inoxidable", "bidon-ciclismo-biodegradable", "botella-tritan-500ml-compacta", "botella-tritan-1l-boca-ancha", "botella-tritan-1l-boca-estrecha", "botella-tritan-1-5l-expedicion", "botella-plegable-silicona-viaje", "botella-plegable-tpu-2l-camping", "botella-handheld-350ml-running", "botella-handheld-500ml-con-bolsillo", "botella-handheld-termica-running", "cantimplora-aluminio-sin-bpa-senderismo", "termo-liquidos-calientes-montana-1l", "termo-ultraligero-alpinismo-750ml", "botella-con-marcador-horas-hidratacion", "botella-deportiva-ninos-antiderrame", "botella-infusor-frutas-electrolitos", "funda-neopreno-botella-1l", "tapones-deportivos-repuesto-acero", "cepillos-botellas-cuello-estrecho", "portabidones-laterales-mtb-cuadro-pequeno", "portabidones-carbono-ligeros-carretera", "soporte-manillar-botella-bikepacking", "kit-2-bidones-termicos-ciclismo", "botella-tactica-tritan-funda-molle", "botella-acero-recubrimiento-polvo-antideslizante", "botella-termica-tapa-chug-flujo-rapido"] },
    ],
    informational: [
      { prefix: "guia-flask-botella", subjects: ["soft-flask-vs-botella-rigida-corriendo", "como-elegir-entre-250ml-y-500ml-flask", "como-evitar-sabor-plastico-soft-flask-nuevo", "se-pueden-meter-soft-flasks-al-congelador", "como-desmontar-boquilla-soft-flask-salomon", "como-quitar-moho-boquilla-soft-flask", "como-limpiar-soft-flask-tras-geles", "cuanto-agua-entra-en-dos-soft-flasks-500ml", "como-recargar-soft-flask-en-15-segundos", "ventajas-tapa-42mm-para-cubitos-hielo", "como-adaptar-pajita-a-soft-flask-corto", "como-cortar-pajita-de-soft-flask-a-medida", "por-que-se-desgastan-las-valvulas-soft-flask", "compatibilidad-roscas-hydrapak-salomon-katadyn", "como-evitar-ruido-de-agua-en-soft-flask", "botella-termica-acero-304-vs-316", "como-saber-si-un-termo-perdio-el-vacio", "por-que-suda-una-botella-termica-fuera", "como-limpiar-cal-interior-botella-acero", "como-quitar-olor-cafe-de-termo-acero", "se-puede-meter-botella-acero-lavavajillas", "cuanto-pesa-botella-acero-vs-tritan-1l", "botella-tritan-es-segura-agua-caliente", "diferencias-nalgene-boca-ancha-vs-estrecha", "como-evitar-que-el-bidon-bici-coja-barro", "cada-cuanto-renovar-bidones-de-ciclismo", "como-limpiar-valvula-camelbak-podium", "como-quitar-moho-de-tapon-con-pajita", "como-desinfectar-junta-silicona-tapa-termo", "cuanto-dura-agua-caliente-termo-invierno", "como-precalentar-termo-antes-de-subir-nieve", "como-preenfriar-botella-termica-verano", "botella-plegable-silicona-vs-tpu-peso", "ventajas-botella-plegable-en-viajes-avion", "como-llevar-botella-1l-en-mochila-sin-bolsillo", "portabidon-carga-lateral-para-doble-suspension", "como-elegir-bidon-ciclismo-para-cuadro-talla-s", "botella-de-mano-handheld-afecta-la-zancada", "como-alternar-mano-con-botella-handheld", "que-bebidas-no-poner-en-botella-aluminio", "que-bebidas-no-poner-en-botella-acero", "como-reparar-abolladura-base-botella-acero", "como-elegir-tapa-chug-vs-pajita-deporte", "cuantos-ml-necesitas-en-gimnasio-1-hora", "hidratacion-ciclismo-indoor-rodillo-bidones", "diferencia-bidon-polipropileno-vs-tritan", "como-evitar-goteo-botella-en-mochila-trabajo", "como-esterilizar-botellas-deportivas-en-casa", "como-identificar-plastico-libre-bpa-codigo", "como-saber-si-un-soft-flask-es-de-tpu", "truco-llenado-soft-flask-sin-aire-extra", "uso-soft-flask-150ml-para-geles-caseros", "como-lavar-soft-flask-de-geles-sin-residuos", "ventajas-soft-flask-aislado-en-invierno", "comparativa-flujo-boquillas-soft-flask", "como-almacenar-soft-flasks-sin-deformarlos", "por-que-usar-botella-transparente-en-ruta", "errores-comunes-con-botellas-termicas-montana", "como-elegir-botella-deportiva-para-ninos", "mantenimiento-boquilla-antigoteo-deporte", "como-quitar-manchas-te-botella-acero", "checklist-botella-perfecta-senderismo-dia"] },
    ],
  },
  "rinoneras-y-cinturones": {
    transactional: [
      { base: "rinoneras-hidratacion", variants: ["1-5l-mtb-bolsa-incluida", "2l-mtb-enduro-alta-capacidad", "3l-carga-minimalista-btt", "4l-all-mountain-herramientas", "5l-senderismo-dia", "6l-rutas-largas-lumbar", "7l-gran-volumen-mtb", "con-dos-portabidones-laterales", "con-un-portabidon-central", "con-fijacion-magnetica-tubo", "con-compresion-activa-agua", "con-bolsillo-impermeable-movil", "con-correas-rodilleras-enduro", "impermeables-barro-lluvia", "ultraligeras-gravel-ciclismo", "para-senderismo-verano-sin-sudor", "para-caminatas-urbanas-viaje", "para-marcha-nordica-ergonomica", "para-esqui-travesia-termica", "para-trail-running-2-soft-flasks", "para-hombre-cintura-ancha", "para-principiantes-calidad-precio", "gama-alta-evoc-osprey-camelbak", "compatibles-deposito-1-5l", "con-panel-air-flow-ventilado", "con-bolsillo-llaves-y-geles", "con-anclaje-luz-trasera-bici", "para-e-mtb-rutas-cortas", "para-xc-sin-mochila", "para-clima-caluroso-transpirable", "con-cierre-doble-seguridad"] },
      { base: "cinturones-hidratacion", variants: ["tubular-360-sin-rebote", "tubular-con-portabastones-trail", "tubular-para-soft-flask-500ml", "con-dos-botellas-250ml-asfalto", "con-botella-inclinada-500ml", "con-cuatro-botellines-maraton", "ultraligeros-sub-70g-competicion", "impermeables-para-movil-y-llaves", "reflectantes-running-nocturno", "con-portadorsal-elastico-carrera", "para-10k-y-entrenamientos-calor", "para-media-maraton-asfalto", "para-maraton-42k-geles-agua", "para-trail-corto-hasta-20k", "para-mujer-sin-subirse-cintura", "para-hombre-ajuste-firme", "para-tallas-grandes-regulables", "con-bolsillo-trasero-cortavientos", "con-bolsillos-malla-geles", "para-canicross-y-paseos-activos", "economicos-menos-25-euros", "gama-alta-salomon-compressport-naked", "con-cremallera-frontal-segura", "para-caminar-rapido-sin-mochila", "para-viajes-activos-discretos", "con-silicona-antideslizante-interior", "con-soft-flask-incluido-250ml", "con-soft-flask-incluido-500ml", "para-verano-malla-abierta", "para-entrenos-series-pista"] },
    ],
    informational: [
      { prefix: "guia-lumbar-cinturon", subjects: ["rinonera-con-bolsa-vs-con-bidones", "posicion-exacta-rinonera-en-cadera-o-cintura", "cuanto-peso-soporta-una-rinonera-sin-rebotar", "como-comprimir-rinonera-al-beber-agua", "por-que-gira-el-cinturon-de-running", "como-evitar-que-se-suba-el-cinturon-corriendo", "como-lavar-cinturon-tubular-sin-perder-elasticidad", "como-llevar-bastones-en-cinturon-trail", "cuantos-geles-caben-en-cinturon-maraton", "donde-colocar-el-movil-en-cinturon-tubular", "cinturon-con-botella-inclinada-pros-contras", "como-repartir-peso-en-rinonera-mtb-3l", "herramientas-que-caben-en-rinonera-enduro", "como-fijar-imanes-tubo-en-rinonera-mtb", "hidratacion-mtb-2-horas-rinonera-o-bidon", "como-beber-en-bajada-con-rinonera-mtb", "como-elegir-rinonera-segun-tu-cintura", "rinonera-hidratacion-para-dolor-de-hombros", "beneficios-posturales-centro-gravedad-bajo", "como-proteger-espalda-si-usas-rinonera-mtb", "como-secar-panel-lumbar-de-espuma", "como-evitar-rozaduras-en-la-cintura-running", "cinturon-running-sobre-mallas-o-pantalon", "como-llevar-chubasquero-en-cinturon-trail", "como-elegir-entre-250ml-y-500ml-en-cinturon", "como-rellenar-bolsa-lumbar-en-ruta", "compatibilidad-bolsas-1-5l-en-rinoneras", "diferencias-rinonera-mtb-vs-senderismo", "como-ajustar-correas-laterales-compresion", "errores-al-comprar-cinturon-hidratacion-online", "cinturon-portadorsal-con-hidratacion-ventajas", "como-combinar-cinturon-y-botella-de-mano", "cuando-se-queda-pequena-una-rinonera", "como-evitar-que-se-moje-el-movil-por-sudor", "vida-util-bandas-elasticas-cinturones", "como-probar-si-un-cinturon-rebota-en-casa", "cinturon-hidratacion-para-principiantes-10k", "guia-cinturon-para-maraton-sub-3h30", "guia-cinturon-para-trail-nocturno", "como-llevar-llaves-sin-ruido-en-cinturon", "rinonera-termica-esqui-fondo-como-funciona", "como-evitar-que-se-congele-rinonera-nieve", "organizacion-rinonera-senderismo-verano", "como-reparar-hebilla-rota-de-rinonera", "como-ajustar-rinonera-para-cintura-estrecha", "diferencia-cinturon-compressport-vs-salomon-tipo", "cuanta-agua-llevar-en-media-maraton-calor", "ventajas-silicona-antideslizante-cinturon", "como-elegir-rinonera-con-bolsillos-cadera", "checklist-rinonera-enduro-mtb-completa", "como-llevar-bomba-y-co2-en-rinonera", "rinonera-hidratacion-para-viajes-y-rutas", "como-evitar-dolor-lumbar-con-rinonera-llena", "comparativa-ventilacion-rinonera-vs-mochila", "como-mantener-fresca-el-agua-en-rinonera"] },
    ],
  },
  "filtrado-y-potabilizacion": {
    transactional: [
      { base: "filtros-agua-portatiles", variants: ["en-linea-tubo-1-4-pulgada", "rosca-28mm-botella-estandar", "rosca-42mm-soft-flask", "gravedad-2l-senderismo-solo", "gravedad-4l-pareja-camping", "gravedad-6l-grupo-expedicion", "gravedad-10l-campamento-base", "bomba-ceramica-aguas-turbias", "bomba-fibra-hueca-rapida", "ultraligero-sub-50g-thru-hiking", "con-carbon-activado-metales", "purificador-virus-prensa-700ml", "purificador-virus-bolsa-gravedad", "purificador-uv-recargable-usb", "botella-rigida-filtro-viajes", "botella-plegable-filtro-1l", "botella-soft-flask-filtro-500ml", "pajita-filtrante-emergencia", "pajita-filtrante-con-bolsa-incluida", "pack-2-filtros-familia-emergencia", "kit-prefiltro-sedimentos-rio", "jeringa-retrolavado-repuesto", "acoplador-limpieza-rosca-28mm", "pastillas-dioxido-cloro-pack-30", "pastillas-plata-cloro-viajes", "gotas-potabilizadoras-liquidas", "neutralizador-sabor-cloro-agua", "bolsa-recogida-agua-2l-boca-ancha", "bolsa-recogida-agua-3l-tpu", "adaptador-quick-link-filtro-mochila", "filtro-alta-velocidad-3l-minuto", "filtro-invierno-uso-con-aislante", "filtro-para-camino-santiago", "filtro-para-viajes-latinoamerica-asia", "filtro-para-ciclismo-bikepacking", "filtro-para-trail-running-ultra", "filtro-para-caza-supervivencia", "filtro-para-kayak-travesia", "filtro-para-autocaravana-camper", "filtro-para-mochila-emergencia-hogar", "filtro-sin-bomba-presion-mano", "filtro-con-cartucho-reemplazable", "filtro-economico-menos-35-euros", "filtro-gama-alta-expedicion", "kit-completo-bolsa-3l-mas-filtro", "botella-termica-con-filtro-integrado", "filtro-bacterias-protozoos-0-1-micras", "filtro-pfas-quimicos-portatil", "filtro-para-fuentes-no-tratadas", "filtro-para-agua-de-lluvia-camping", "bolsa-gravedad-con-grifo-integrado", "tubo-extension-filtro-gravedad", "funda-termica-proteccion-filtro", "filtro-compacto-bolsillo-chaleco", "purificador-quimico-sin-yodo", "kit-potabilizacion-viaje-mochilero", "filtro-agua-para-perros-senderismo", "recambio-cartucho-befree-42mm", "recambio-cartucho-lifestraw-peak", "recambio-cartucho-grayl-geopress", "recambio-carbon-activado-en-linea", "sistema-filtracion-doble-etapa", "prefiltro-malla-inoxidable-entrada", "bolsa-compresion-rapida-filtro", "filtro-agua-resistente-golpes", "kit-supervivencia-agua-potable"] },
    ],
    informational: [
      { prefix: "guia-filtrado-agua", subjects: ["que-patogenos-hay-en-rios-de-montana", "giardia-y-cryptosporidium-como-evitarlos", "e-coli-en-fuentes-no-tratadas-riesgo", "como-elegir-entre-fibra-hueca-y-ceramica", "como-funciona-carbon-activado-en-filtros", "diferencia-dioxido-cloro-vs-cloro-normal", "ventajas-y-riesgos-del-yodo-potabilizador", "cuanto-tiempo-hervir-agua-en-altitud", "hervir-vs-filtrar-agua-en-trekking", "como-filtrar-agua-de-ganado-en-pastos", "como-filtrar-agua-estancada-de-emergencia", "como-filtrar-agua-con-algas-o-lodo", "por-que-pierde-caudal-un-filtro-nuevo", "como-cebar-un-filtro-seco-la-primera-vez", "como-limpiar-filtro-katadyn-befree-agitando", "como-limpiar-filtro-lifestraw-sin-danarlo", "como-descalcificar-filtro-agua-con-vinagre", "cuantos-litros-dura-realmente-un-filtro", "como-evitar-contaminacion-cruzada-roscas", "donde-guardar-el-filtro-por-la-noche-frio", "como-saber-si-un-filtro-se-congelo-en-ruta", "como-conectar-filtro-sawyer-a-camelbak", "como-conectar-filtro-sawyer-a-osprey", "como-conectar-filtro-en-soft-flask-trail", "cuanto-tarda-filtrar-1-litro-por-gravedad", "altura-optima-colgar-filtro-gravedad", "como-arreglar-bolsa-filtrante-pinchada", "como-preparar-agua-segura-en-viajes-internacionales", "elimina-un-filtro-portatil-metales-pesados", "elimina-un-filtro-portatil-pesticidas", "elimina-un-filtro-portatil-microplasticos", "como-filtrar-agua-salobre-limitaciones", "desalinizacion-vs-filtracion-outdoor", "purificador-uv-funciona-en-agua-turbia", "cuanta-bateria-dura-un-purificador-uv", "como-combinar-filtro-y-pastillas-doble-barrera", "protocolo-agua-segura-en-trail-ultradistancia", "cuanto-pesa-un-kit-filtrado-ultraligero", "como-filtrar-agua-en-campamento-para-4-personas", "como-elegir-punto-recogida-en-arroyo", "agua-de-manantial-necesita-filtrarse", "como-tratar-agua-en-emergencias-urbanas", "cuanto-duran-las-pastillas-potabilizadoras-cerradas", "caducidad-dioxido-cloro-y-almacenamiento", "como-usar-prefiltro-de-tela-o-cafe", "errores-peligrosos-al-potabilizar-agua", "guia-filtracion-para-camino-de-santiago", "guia-filtracion-para-alta-montana-pirineos", "guia-filtracion-para-andes-y-patagonia", "como-beber-directo-de-filtro-sin-bolsa", "ventajas-sistema-bolsa-sucia-mas-limpia", "como-secar-filtro-membrana-antes-guardar", "se-puede-usar-lejia-domestica-para-potabilizar", "proporcion-exacta-gotas-cloro-por-litro", "como-mejorar-sabor-agua-de-deshielo", "como-identificar-agua-contaminada-visualmente", "filtros-de-gravedad-en-invierno-consejos", "como-transportar-filtro-humedo-en-mochila", "mantenimiento-anual-de-tu-kit-potabilizacion", "comparativa-coste-por-litro-sistemas-potabilizacion", "como-filtrar-agua-en-bikepacking-rapido", "que-hacer-si-se-atasca-el-filtro-en-travesia", "guia-agua-potable-para-autocaravanas-y-camper", "como-almacenar-agua-filtrada-sin-recontaminarla", "diferencia-entre-filtracion-mecanica-y-quimica", "como-probar-caudal-filtro-antes-de-expedicion", "como-filtrar-agua-en-refugios-de-alta-montana", "como-elegir-entre-gravedad-y-bomba-manual"] },
    ],
  },
  "electrolitos-y-hidratacion": {
    transactional: [
      { base: "electrolitos-deporte", variants: ["pastillas-efervescentes-limon-sin-azucar", "pastillas-efervescentes-frutos-rojos", "pastillas-efervescentes-naranja-verano", "pastillas-con-cafeina-75mg", "sobres-alto-sodio-1000mg-ultra", "sobres-sodio-500mg-diario", "sobres-sodio-1500mg-calor-extremo", "capsulas-sal-con-potasio-magnesio", "capsulas-sal-masticables-rapidas", "capsulas-sal-veganas-resistencia", "polvo-isotonico-sabor-neutro", "polvo-isotonico-carbohidratos-2-1", "polvo-isotonico-ratio-1-08-pro", "polvo-electrolitos-sin-stevia", "polvo-electrolitos-keto-sin-calorias", "polvo-electrolitos-maraton-asfalto", "polvo-electrolitos-ciclismo-fondo", "polvo-electrolitos-trail-running", "polvo-electrolitos-triatlon-calor", "polvo-electrolitos-tenis-padel", "polvo-electrolitos-futbol-entrenamiento", "polvo-electrolitos-crossfit-sudor", "polvo-electrolitos-trabajo-calor-exterior", "suero-rehidratacion-deportiva-post", "sales-minerales-con-vitamina-c-b6", "sales-minerales-sin-colorantes-bolsa", "sales-minerales-ecologicas-naturales", "geles-con-electrolitos-integrados", "gominolas-energeticas-con-sodio", "bebida-hipotonica-absorcion-rapida", "pack-ahorro-electrolitos-temporada", "pack-degustacion-sabores-isotonicos", "tubo-pastillas-bolsillo-chaleco", "sobres-monodosis-avituallamiento", "electrolitos-sabor-citrico-suave", "electrolitos-sabor-sandia-verano", "electrolitos-sabor-cola-cafeina", "electrolitos-sin-gluten-lactosa", "electrolitos-para-calambres-nocturnos", "electrolitos-para-senderismo-verano", "electrolitos-para-alta-montana", "electrolitos-para-ciclismo-indoor-rodillo", "electrolitos-para-corredores-sudor-salado", "sales-con-bicarbonato-tampon", "botes-grandes-isotonico-1kg", "mezcladores-shaker-isotonico-500ml", "dosificador-polvo-monodosis-ruta", "capsulas-electrolitos-sin-molestias-estomago", "sales-hidratacion-para-ninos-deporte", "suplemento-magnesio-potasio-verano", "kit-hidratacion-sales-mas-soft-flask", "electrolitos-baja-osmolaridad-ultra", "electrolitos-en-gotas-concentradas", "sales-agua-de-mar-isotonia-deporte"] },
    ],
    informational: [
      { prefix: "estrategia-hidratacion", subjects: ["maraton-asfalto-por-kilometro", "media-maraton-calor-primavera", "carrera-10k-ritmo-alto", "trail-30k-desnivel-fuerte", "ultratrail-50k-plan-horario", "ultratrail-100k-dia-y-noche", "ciclismo-ruta-120km-verano", "mtb-maraton-80km-polvo", "triatlon-olimpico-transiciones", "triatlon-half-ironman-70-3", "triatlon-larga-distancia-calor", "ciclismo-rodillo-indoor-sin-viento", "senderismo-6-horas-sin-sombra", "alta-montana-aclimatacion-agua", "esqui-travesia-gasto-hidrico", "entrenamiento-en-ayunas-agua-sales", "sudor-salado-como-identificarlo-en-ropa", "sodio-vs-potasio-cual-se-pierde-mas", "papel-del-magnesio-en-la-hidratacion", "cuanta-agua-absorbe-el-intestino-por-hora", "limite-vaciado-gastrico-en-carrera", "como-entrenar-el-estomago-para-beber-mas", "temperatura-optima-del-agua-para-absorcion", "agua-muy-fria-en-calor-es-buena-o-mala", "efectos-deshidratacion-2-por-ciento-ritmo", "frecuencia-cardiaca-deriva-por-deshidratacion", "como-ajustar-hidratacion-segun-peso-corporal", "hidratacion-deportistas-mujer-ciclo", "hidratacion-deportistas-mayores-50-anos", "cafeina-deshidrata-en-deporte-mito-o-realidad", "alcohol-y-rehidratacion-post-carrera", "diferencia-suero-oral-farmacia-vs-isotonico", "por-que-los-electrolitos-tienen-algo-de-glucosa", "transporte-sodio-glucosa-sglt1-explicado", "como-llevar-polvos-isotonicos-en-carrera", "cuanta-sal-de-mesa-equivale-a-500mg-sodio", "sal-marina-vs-citrato-sodico-en-estomago", "citrato-sodico-por-que-sienta-mejor", "como-evitar-nauseas-por-dulzor-en-ultras", "alternar-agua-pura-y-sales-en-bolsa", "cuando-usar-solo-agua-sin-electrolitos", "hidratacion-en-sesiones-de-menos-de-60-min", "hidratacion-en-dias-de-humedad-80-por-ciento", "golpe-de-calor-en-montana-prevencion", "diferencia-agotamiento-por-calor-y-golpe-calor", "como-enfriar-el-cuerpo-con-agua-en-carrera", "cuanto-peso-es-normal-perder-en-un-maraton", "pesarse-antes-y-despues-de-entrenar-guia", "hidratacion-con-bebidas-de-carbohidratos-90g-h", "hidrogeles-y-agua-cuanto-beber-tras-gel", "errores-al-tomar-capsulas-de-sal-sin-agua", "cuanta-agua-tomar-con-cada-capsula-de-sal", "es-malo-tomar-demasiados-electrolitos", "sintomas-exceso-sodio-en-carrera", "sintomas-falta-sodio-en-carreras-largas", "hidratacion-en-viajes-avion-antes-de-competir", "como-preparar-bidones-para-etapas-calurosas", "cuanto-sodio-pierde-un-deportista-promedio", "como-saber-si-eres-salty-sweater", "bebidas-con-electrolitos-sin-azucar-cuando", "rehidratacion-con-leche-o-batidos-post-entreno", "alimentos-ricos-en-agua-y-potasio-en-ruta", "hidratacion-en-entrenamientos-doble-sesion", "como-planificar-avituallamientos-en-ultra", "que-beber-cuando-no-te-entra-comida-en-ultra", "impacto-de-la-sed-tardia-en-rendimiento", "beber-a-sed-vs-beber-por-horario-ciencia", "hidratacion-nocturna-en-carreras-de-24-horas", "como-evitar-problemas-gastricos-en-calor", "hidratacion-en-ciclismo-gravel-polvo-calor", "como-calcular-pastillas-para-ruta-de-4-horas", "como-disolver-electrolitos-en-agua-fria", "residuo-de-sales-en-valvulas-como-evitarlo", "combinar-caldo-salado-y-agua-en-ultras-frias", "checklist-nutricion-e-hidratacion-carrera-larga", "cuanta-agua-diaria-necesita-un-deportista", "electrolitos-en-primera-hora-de-la-manana", "errores-de-hidratacion-en-verano-en-asfalto", "guia-hidratacion-aclimatacion-al-calor", "hidratacion-y-recuperacion-glucogeno-post-entreno", "como-medir-deshidratacion-con-pulso-y-peso"] },
    ],
  },
  resenas: {
    transactional: [
      { base: "analisis-modelos", variants: ["camelbak-rogue-light-7", "camelbak-lobo-9-mtb", "camelbak-hydrobak-light", "camelbak-hawg-pro-20", "camelbak-octance-10-trail", "camelbak-zephyr-pro-vest", "camelbak-repack-lr-4-rinonera", "camelbak-podium-ice-bidon", "osprey-syncro-12-mtb", "osprey-raptor-10-mtb", "osprey-raven-14-mujer", "osprey-seral-4-rinonera", "osprey-seral-7-rinonera", "osprey-savu-5-rinonera", "osprey-duro-1-5-chaleco", "osprey-duro-15-ultra", "osprey-dyna-6-mujer", "osprey-katari-7-ciclismo", "osprey-salgo-skimmer-20-mujer", "osprey-talon-22-hidratacion", "salomon-adv-skin-5", "salomon-active-skin-4", "salomon-active-skin-12", "salomon-sense-pro-10", "salomon-pulse-belt-cinturon", "salomon-cross-season-15", "uswe-outlander-pro-2", "uswe-outlander-4-enduro", "uswe-mtb-hydro-3", "uswe-mtb-hydro-8", "uswe-mtb-hydro-12", "uswe-pace-8-trail", "uswe-rush-8-chaleco", "uswe-zulo-2-rinonera", "uswe-raw-8-moto-enduro", "deuter-race-air-10", "deuter-race-exp-air-14", "deuter-attack-20-protector", "deuter-pulse-3-rinonera", "deuter-traick-9-chaleco", "evoc-stage-6-mtb", "evoc-stage-12-mtb", "evoc-stage-18-enduro", "evoc-hip-pack-3-lumbar", "evoc-hip-pack-pro-3", "evoc-hydro-pro-3-gravel", "nathan-quickstart-2-0-4l", "nathan-vaporkrar-12", "nathan-trailmix-7l", "nathan-peak-hydration-waist", "hydrapak-shape-shift-2l", "hydrapak-force-3l-tactica", "hydrapak-flux-1l-botella", "hydrapak-ultraflask-500ml", "sawyer-squeeze-filtro", "sawyer-micro-squeeze", "katadyn-befree-1l", "katadyn-befree-0-6l", "lifestraw-peak-squeeze-1l", "lifestraw-go-series-botella", "platypus-quickdraw-filtro", "platypus-big-zip-evo-3l", "source-widepac-2l-deposito"] },
    ],
    informational: [
      { prefix: "comparativa-marca", subjects: ["camelbak-vs-deuter-ventilacion-y-bolsas", "osprey-vs-deuter-trekking-hidratacion", "salomon-vs-nathan-chalecos-trail", "salomon-vs-uswe-estabilidad-corriendo", "uswe-vs-evoc-enduro-mtb", "hydrapak-vs-source-depositos-tpu", "hydrapak-vs-platypus-bolsas-agua", "sawyer-vs-platypus-quickdraw-caudal", "katadyn-befree-vs-lifestraw-peak", "camelbak-crux-vs-osprey-hydraulics", "salomon-pulse-belt-vs-compressport-free-belt", "evoc-stage-vs-camelbak-mule", "osprey-katari-vs-camelbak-classic-light", "aonijie-vs-salomon-diferencias-reales", "teton-sports-vs-camelbak-senderismo", "mubasel-gear-vs-vibrelli-2l", "marchway-vs-camelbak-thermobak-tactica", "nalgene-tritan-vs-hydro-flask-acero", "camelbak-podium-vs-elite-fly-ciclismo", "nuun-vs-226ers-electrolitos-composicion", "precision-hydration-vs-sis-hydro-sodio", "salomon-soft-flask-vs-hydrapak-ultraflask", "osprey-duro-vs-nathan-vaporair", "uswe-zulo-vs-camelbak-repack-rinoneras", "grayl-geopress-vs-sawyer-squeeze-viajes", "deuter-streamer-vs-camelbak-crux", "evoc-fr-trail-vs-deuter-attack-protector", "salomon-adv-skin-5-vs-12-cual-elegir", "osprey-raptor-10-vs-14-capacidad", "camelbak-mule-pro-14-vs-mule-12"] },
    ],
  },
  usos: {
    transactional: [
      { base: "mantenimiento-kits", variants: ["kit-limpieza-universal-tubos-boquillas", "pastillas-desinfectantes-sin-sabor", "secador-plegable-bolsas-2l-3l", "cepillo-boquilla-y-valvula-fino", "parches-sellado-rapido-tpu", "juntas-toricas-alimentarias-pack", "lubricante-silicona-alimentaria-juntas", "spray-impermeabilizante-dwr-mochilas", "detergente-suave-tejidos-tecnicos", "pinzas-secado-colgante-bolsas", "bolsa-malla-lavado-chalecos", "kit-repuesto-valvulas-emergencia"] },
    ],
    informational: [
      { prefix: "mantenimiento-practico", subjects: ["quitar-sabor-a-isotonico-en-bolsa-tpu", "eliminar-olor-a-humedad-en-mochila-tela", "desinfectar-deposito-despues-de-meses-guardado", "como-limpiar-bolsa-con-pastillas-biberon", "agua-oxigenada-en-bolsa-hidratacion-dosis", "como-limpiar-valvula-camelbak-big-bite", "como-limpiar-valvula-hydrapak-blaster", "como-limpiar-valvula-osprey-hydraulics", "como-secar-interior-de-bolsa-en-clima-humedo", "como-evitar-que-se-peguen-paredes-al-secar", "como-limpiar-tubo-sin-cepillo-largo-truco", "como-reparar-tubo-cortado-o-perforado", "como-reparar-fuga-en-boca-de-rosca", "como-arreglar-cierre-deslizante-que-gotea", "como-sustituir-manguera-endurecida", "como-quitar-manchas-de-sal-en-tirantes", "como-quitar-barro-seco-de-malla-dorsal", "como-lubricar-cremalleras-atascadas-polvo", "como-arreglar-hebilla-pecho-rota", "como-limpiar-boquilla-en-medio-de-travesia", "como-evitar-moho-en-viajes-de-varios-dias", "como-preparar-mochila-para-hibernacion-invierno", "como-reactivar-mochila-en-primavera", "errores-al-secar-bolsa-al-sol-directo", "por-que-no-usar-agua-hirviendo-en-tpu", "como-quitar-residuo-pegajoso-de-geles", "como-limpiar-bolsillos-de-malla-elastica", "como-comprobar-fugas-en-tapa-de-rosca", "como-proteger-tubo-del-hielo-en-marcha", "como-descongelar-tubo-sin-romperlo", "como-eliminar-aire-en-tubo-para-evitar-hielo", "como-quitar-olor-a-cloro-de-la-bolsa", "cuanto-dura-una-boquilla-de-silicona", "como-alargar-vida-util-de-cremalleras-ykk", "como-desinfectar-soft-flask-tras-cafe", "checklist-mantenimiento-mensual-hidratacion"] },
    ],
  },
  guias: {
    transactional: [
      { base: "guias-compra", variants: ["mochilas-hidratacion-menos-30-euros", "mochilas-hidratacion-menos-50-euros", "mochilas-hidratacion-gama-media-80-euros", "mochilas-hidratacion-gama-alta-150-euros", "mochilas-hidratacion-regalo-deportista", "mochilas-hidratacion-principiantes-2l", "mochilas-hidratacion-ultraligeras-menos-300g", "mochilas-hidratacion-gran-capacidad-3l", "mochilas-hidratacion-multideporte-bici-trail", "mochilas-hidratacion-compactas-viaje", "kits-hidratacion-completos-empezar", "mochilas-hidratacion-diseno-urbano-outdoor"] },
    ],
    informational: [
      { prefix: "guia-eleccion", subjects: ["1-5l-vs-2l-vs-3l-tabla-definitiva", "mochila-con-bolsa-incluida-o-por-separado", "peso-vacio-vs-comodidad-donde-equilibrar", "como-probar-una-mochila-de-hidratacion-en-casa", "que-bolsillos-son-imprescindibles-en-ruta", "importancia-de-la-correa-pectoral-regulable", "cuando-necesitas-cinturon-lumbar-en-mochila", "como-leer-especificaciones-de-impermeabilidad", "como-elegir-color-de-mochila-para-verano", "como-elegir-mochila-para-espalda-corta", "como-elegir-mochila-para-personas-altas", "mochila-de-hidratacion-para-principiantes-paso-a-paso", "diferencias-entre-mochila-trail-mtb-y-trekking", "presupuesto-real-para-un-buen-equipo-hidratacion", "cuantas-salidas-justifican-gama-alta", "como-planificar-hidratacion-para-pareja-o-grupo", "que-llevar-en-mochila-en-verano-vs-invierno", "como-combinar-mochila-y-botella-en-rutas-largas", "como-elegir-sistema-hidratacion-si-sudas-mucho", "como-saber-si-tu-mochila-tiene-poca-ventilacion", "glosario-tecnico-sistemas-de-hidratacion", "como-comparar-caudal-de-valvulas-antes-de-comprar", "como-elegir-entre-chaleco-rinonera-y-mochila", "como-evaluar-costuras-y-cremalleras-al-recibir", "que-accesorios-valen-la-pena-y-cuales-no", "guia-tallas-internacionales-de-chalecos", "como-evitar-compras-impulsivas-en-amazon-outdoor", "senales-de-una-mochila-de-hidratacion-ergonomica", "como-adaptar-tu-equipo-de-asfalto-a-montana"] },
    ],
  },
  tecnologia: {
    transactional: [
      { base: "tecnologia-hidratacion", variants: ["mochilas-aislamiento-termico-4-horas", "bolsas-aisladas-espuma-celda-cerrada", "valvulas-alto-caudal-20-por-ciento-mas", "sistemas-tubo-magnetico-rapido", "mochilas-espaldera-3d-airmesh-transpirable", "mochilas-tejido-cordura-alta-abrasion", "mochilas-tejido-dyneema-ultraligero", "bolsas-tpu-baja-adherencia-antimoho", "conectores-rapidos-autocierrre-sin-goteo", "sistemas-hidratacion-compatibles-filtro-rapido", "boquillas-antigoteo-bloqueo-180-grados", "mochilas-paneles-reflectantes-360-grados"] },
    ],
    informational: [
      { prefix: "tecnologia-detalle", subjects: ["como-funciona-el-sistema-quick-link-antigoteo", "fisica-del-flujo-en-valvulas-de-alto-caudal", "por-que-el-tpu-no-transfiere-sabor-como-pvc", "tecnologia-antimicrobiana-iones-plata-en-bolsas", "aislamiento-tubo-neopreno-cuantos-grados-gana", "arquitectura-espaldera-airscape-vs-air-support", "como-funciona-el-arnes-elastico-en-4-puntos", "tejidos-ripstop-como-frenan-un-desgarro", "recubrimiento-pu-vs-silicona-impermeabilidad", "cremalleras-selladas-ykk-aquaguard-mantenimiento", "sistemas-presurizados-ventajas-en-emergencias", "sensores-flujo-y-recordatorios-hidratacion-gps", "como-afecta-la-presion-atmosferica-a-la-bolsa", "por-que-se-hinchaba-la-bolsa-en-avion-o-puerto", "diseno-hidrodinamico-de-bolsas-lumbares", "ergonomia-tirantes-s-curve-en-anatomia-femenina", "materiales-reciclados-bluesign-en-mochilas", "diferencia-espuma-eva-perforada-vs-malla-3d", "como-se-testan-las-soldaduras-de-un-reservorio", "resistencia-uv-de-tejidos-nylon-vs-poliester", "futuro-de-los-polimeros-libres-de-pfas-outdoor", "como-funciona-el-cierre-magnetico-de-esternon", "por-que-los-tubos-translúcidos-favorecen-algas", "ingenieria-de-la-boquilla-de-silicona-medica", "sistemas-de-compresion-activa-de-carga-hidrica"] },
    ],
  },
};

function prettifySlugPart(part) {
  return part
    .replace(/\b1-5l\b/g, "1.5L")
    .replace(/\b2-5l\b/g, "2.5L")
    .replace(/\b(\d+)l\b/g, "$1L")
    .replace(/\b(\d+)ml\b/g, "$1 ml")
    .replace(/\b(\d+)k\b/g, "$1K")
    .replace(/\b(\d+)g\b/g, "$1 g")
    .replace(/\bmtb\b/g, "MTB")
    .replace(/\be-mtb\b/g, "e-MTB")
    .replace(/\bxc\b/g, "XC")
    .replace(/\bxcm\b/g, "XCM")
    .replace(/\btpu\b/g, "TPU")
    .replace(/\bpeva\b/g, "PEVA")
    .replace(/\bbpa\b/g, "BPA")
    .replace(/\bpvc\b/g, "PVC")
    .replace(/\bpfas\b/g, "PFAS")
    .replace(/\bdwr\b/g, "DWR")
    .replace(/\buv\b/g, "UV")
    .replace(/\bce\b/g, "CE")
    .replace(/\b2-1\b/g, "2:1")
    .replace(/\b1-08\b/g, "1:0.8")
    .replace(/\b0-1\b/g, "0.1")
    .replace(/\b0-2\b/g, "0.2")
    .replace(/\b70-3\b/g, "70.3")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const usedSlugsGlobal = new Set(wpSlugs);
const usedPathsGlobal = new Set(wpPaths);
const usedKeywordsGlobal = new Set(wpKeywords);

const byCat = {};
for (const c of Object.keys(QUOTAS)) {
  byCat[c] = { transactional: [], informational: [] };
}

function tryAdd(cat, type, item) {
  const slug = slugify(item.slug);
  const fullPath = `/${cat}/${slug}/`;
  const kwNorm = norm(item.primaryKeyword);
  if (!slug || usedSlugsGlobal.has(slug) || usedPathsGlobal.has(fullPath) || usedKeywordsGlobal.has(kwNorm)) {
    return false;
  }
  usedSlugsGlobal.add(slug);
  usedPathsGlobal.add(fullPath);
  usedKeywordsGlobal.add(kwNorm);
  byCat[cat][type].push({
    category: cat,
    slug,
    path: fullPath,
    type,
    primaryKeyword: item.primaryKeyword.trim(),
    suggestedTitle: item.suggestedTitle.trim(),
    focusEntity: item.focusEntity || item.primaryKeyword.trim(),
    requiresImage: Boolean(item.requiresImage),
    ...(item.imageSubject ? { imageSubject: item.imageSubject } : {}),
    ...(item.imageAltBase ? { imageAltBase: item.imageAltBase } : {}),
  });
  return true;
}

// 1. Add the 20 flagship requiresImage: true transactional items first
for (const f of FLAGSHIP_20) {
  const ok = tryAdd(f.category, "transactional", { ...f, requiresImage: true });
  if (!ok) throw new Error(`Flagship collision on ${f.slug}`);
}

// 2. Add curated seeds
for (const [cat, obj] of Object.entries(SEEDS)) {
  for (const [slug, kw, title, focus] of obj.transactional) {
    if (byCat[cat].transactional.length >= QUOTAS[cat].trans) break;
    tryAdd(cat, "transactional", { slug, primaryKeyword: kw, suggestedTitle: title, focusEntity: focus, requiresImage: false });
  }
  for (const [slug, kw, title, focus] of obj.informational) {
    if (byCat[cat].informational.length >= QUOTAS[cat].info) break;
    tryAdd(cat, "informational", { slug, primaryKeyword: kw, suggestedTitle: title, focusEntity: focus, requiresImage: false });
  }
}

// 3. Add structured expansion items cleanly up to exact quota per category
const TRANS_PATTERNS = [
  (base, v) => `Mejores ${prettifySlugPart(base)} (${prettifySlugPart(v)}): comparativa técnica`,
  (base, v) => `Top ${prettifySlugPart(base)} para ${prettifySlugPart(v)}: análisis y precios`,
  (base, v) => `Comparativa de ${prettifySlugPart(base)}: opciones clave en ${prettifySlugPart(v)}`,
  (base, v) => `Qué ${prettifySlugPart(base)} comprar para ${prettifySlugPart(v)}: modelos probados`,
];
const INFO_PATTERNS = [
  (pref, s) => `${capFirst(prettifySlugPart(pref))}: ${prettifySlugPart(s)} paso a paso`,
  (pref, s) => `Cómo dominar ${prettifySlugPart(s)} (${prettifySlugPart(pref)})`,
  (pref, s) => `${capFirst(prettifySlugPart(s))}: parámetros reales y consejos técnicos`,
  (pref, s) => `Protocolo práctico sobre ${prettifySlugPart(s)} en salidas outdoor`,
];

for (const [cat, exp] of Object.entries(EXPANSION_MODIFIERS)) {
  let ti = 0;
  for (const grp of exp.transactional) {
    for (const v of grp.variants) {
      if (byCat[cat].transactional.length >= QUOTAS[cat].trans) break;
      const slug = `${grp.base}-${v}`;
      const kw = `${prettifySlugPart(grp.base).toLowerCase()} ${prettifySlugPart(v).toLowerCase()}`;
      const title = TRANS_PATTERNS[ti % TRANS_PATTERNS.length](grp.base, v);
      ti++;
      tryAdd(cat, "transactional", {
        slug,
        primaryKeyword: kw,
        suggestedTitle: title,
        focusEntity: `${prettifySlugPart(grp.base)} — ${prettifySlugPart(v)}`,
        requiresImage: false,
      });
    }
  }
  let ii = 0;
  for (const grp of exp.informational) {
    for (const s of grp.subjects) {
      if (byCat[cat].informational.length >= QUOTAS[cat].info) break;
      const slug = `${grp.prefix}-${s}`;
      const kw = `${prettifySlugPart(grp.prefix).toLowerCase()} ${prettifySlugPart(s).toLowerCase()}`;
      const title = INFO_PATTERNS[ii % INFO_PATTERNS.length](grp.prefix, s);
      ii++;
      tryAdd(cat, "informational", {
        slug,
        primaryKeyword: kw,
        suggestedTitle: title,
        focusEntity: prettifySlugPart(s),
        requiresImage: false,
      });
    }
  }
}

// Verify exact counts per category
let totalTrans = 0;
let totalInfo = 0;
let totalImgs = 0;
for (const [cat, q] of Object.entries(QUOTAS)) {
  const gotT = byCat[cat].transactional.length;
  const gotI = byCat[cat].informational.length;
  const gotImg = byCat[cat].transactional.filter((x) => x.requiresImage).length;
  if (gotT !== q.trans || gotI !== q.info || gotImg !== q.imgs) {
    throw new Error(`Quota mismatch for ${cat}: expected T=${q.trans},I=${q.info},Img=${q.imgs} got T=${gotT},I=${gotI},Img=${gotImg}`);
  }
  totalTrans += gotT;
  totalInfo += gotI;
  totalImgs += gotImg;
}
if (totalTrans !== 800 || totalInfo !== 800 || totalImgs !== 20) {
  throw new Error(`Global quota mismatch: T=${totalTrans}, I=${totalInfo}, Img=${totalImgs}`);
}

// 4. Build Round-Robin pools across the 12 hubs
const CAT_ORDER = Object.keys(QUOTAS);

// Extract the 20 requiresImage items first (all go into Day-1 Initial Wave!)
const day1Trans = [];
const day1Info = [];
const remTransByCat = {};
const remInfoByCat = {};

for (const c of CAT_ORDER) {
  const withImg = byCat[c].transactional.filter((x) => x.requiresImage);
  const noImg = byCat[c].transactional.filter((x) => !x.requiresImage);
  day1Trans.push(...withImg);
  remTransByCat[c] = noImg.slice();
  remInfoByCat[c] = byCat[c].informational.slice();
}

// Fill remaining Day-1 Wave to exactly 160 transactional + 160 informational = 320 (20% of 1,600) in Round-Robin across clusters
function pullRoundRobin(buckets, count) {
  const out = [];
  let cursor = 0;
  let guard = 0;
  while (out.length < count && guard < 10000) {
    const c = CAT_ORDER[cursor % CAT_ORDER.length];
    if (buckets[c].length > 0) {
      out.push(buckets[c].shift());
    }
    cursor++;
    guard++;
  }
  return out;
}

day1Trans.push(...pullRoundRobin(remTransByCat, 160 - day1Trans.length));
day1Info.push(...pullRoundRobin(remInfoByCat, 160));

// Interleave Day-1 wave starting with the 20 requiresImage items, then alternating trans / info
const day1Flagship = day1Trans.filter((x) => x.requiresImage);
const day1OtherTrans = day1Trans.filter((x) => !x.requiresImage);
const day1All = [...day1Flagship];
const maxLen = Math.max(day1OtherTrans.length, day1Info.length);
for (let i = 0; i < maxLen; i++) {
  if (i < day1OtherTrans.length) day1All.push(day1OtherTrans[i]);
  if (i < day1Info.length) day1All.push(day1Info[i]);
}

// Build Vault pool (640 trans + 640 info = 1,280) in strict Round-Robin across all 12 hubs, alternating trans / info
const vaultTransRR = pullRoundRobin(remTransByCat, 640);
const vaultInfoRR = pullRoundRobin(remInfoByCat, 640);
const vaultAll = [];
for (let i = 0; i < 640; i++) {
  vaultAll.push(vaultTransRR[i]);
  vaultAll.push(vaultInfoRR[i]);
}

// 5. Assign exact daily releaseAt dates across 240 days (2026-12-13 to 2027-08-09)
// Pattern [5, 5, 6] repeating 80 times -> 16 every 3 days -> 160 every 30 days -> 1,280 across 240 days (8 months exact!)
function addDaysIso(baseIso, days) {
  const d = new Date(`${baseIso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const DAILY_PATTERN = [5, 5, 6];
const finalPlan = [];

for (const item of day1All) {
  finalPlan.push({
    ...item,
    seoStatus: "indexed",
    releaseAt: LAUNCH_DATE,
    status: "pending",
  });
}

let vIdx = 0;
for (let dayOffset = 1; dayOffset <= 240; dayOffset++) {
  const quotaToday = DAILY_PATTERN[(dayOffset - 1) % 3];
  const dateIso = addDaysIso(LAUNCH_DATE, dayOffset);
  for (let k = 0; k < quotaToday; k++) {
    const item = vaultAll[vIdx++];
    finalPlan.push({
      ...item,
      seoStatus: "vault",
      releaseAt: dateIso,
      status: "pending",
    });
  }
}

if (vIdx !== 1280 || finalPlan.length !== 1600) {
  throw new Error(`Schedule error: vIdx=${vIdx}, total=${finalPlan.length}`);
}

// Write JSONL (1 line per object)
fs.writeFileSync(OUT_PATH, finalPlan.map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");

console.log("=== MASTER SEO PLAN & ISR DRIP CALENDAR GENERATED ===");
console.log(`Total new articles: ${finalPlan.length} (${totalTrans} transactional + ${totalInfo} informational)`);
console.log(`Day-1 Initial Active Wave (2026-12-12): ${day1All.length} (${day1Trans.length} trans + ${day1Info.length} info, includes ${day1Flagship.length}/20 requiresImage)`);
console.log(`Vault Drip Schedule (2026-12-13 .. ${finalPlan[finalPlan.length - 1].releaseAt}): ${vaultAll.length} articles (160/month, 5-6/day Round-Robin)`);
console.log(`Zero cannibalization verified against ${wpPaths.size} surviving WP articles.`);
