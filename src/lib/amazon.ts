import type { ArticleProduct } from "@/lib/content";

export const AMAZON_TAG_US = "charlielingan-20";
export const AMAZON_TAG_ES = "charlielingan-21";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: "pack" | "vest" | "bladder" | "flask" | "bottle" | "filter" | "electrolyte" | "care";
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Official Amazon Affiliate link builder with automatic ES / US geolocation:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  product: { asinES?: string; asinUS?: string; queryES?: string; queryUS?: string; query?: string },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || "mochila de hidratacion");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || "hydration backpack");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the user browses from Spain/Europe or USA/LatAm.
 * SSR fallback is "ES" since Spain leads GSC clicks (66%) and AdSense impressions.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export const DEFAULT_HYDRATION_CATALOG: Record<string, AmazonProductRecommendation> = {
  CAMELBAK_MULE: {
    id: "camelbak-mule-12",
    badge: "🏆 #1 MTB & Outdoor 3L",
    title: "CamelBak M.U.L.E. 12 — Mochila de Hidratación con Depósito Crux 3L",
    subtitle: "Panel dorsal Air Support ventilado, sujeción magnética del tubo y porta-casco integrado.",
    features: [
      "Depósito Crux 3L libre de BPA con 20% más caudal por sorbo",
      "9 litros extra para herramientas, cortavientos y comida",
      "Imán pectoral magnético para beber sin apartar la vista",
    ],
    categoryType: "pack",
    queryES: "CamelBak MULE 12 mochila hidratacion 3L",
    queryUS: "CamelBak MULE 12 hydration pack 100oz",
    ctaLabel: "Ver precio en Amazon",
  },
  SALOMON_ADV_SKIN: {
    id: "salomon-adv-skin-12",
    badge: "🏃 Referencia Trail Running",
    title: "Salomon Adv Skin 12 — Chaleco de Hidratación con 2 Soft Flasks 500 ml",
    subtitle: "Ajuste SensiFit tipo segunda piel sin rebotes, compatible con bolsa trasera 1.5L y carcaj.",
    features: [
      "Incluye 2 soft flasks de 500 ml con acceso delantero inmediato",
      "Correas elásticas Quick Link que permiten respirar en subida",
      "12 litros de capacidad para material obligatorio y ultras",
    ],
    categoryType: "vest",
    queryES: "Salomon Adv Skin 12 chaleco hidratacion trail",
    queryUS: "Salomon Adv Skin 12 hydration vest",
    ctaLabel: "Ver chaleco en Amazon",
  },
  HYDRAPAK_VELOCITY: {
    id: "hydrapak-velocity-2l",
    badge: "💧 Bolsa TPU Reversible 2L",
    title: "HydraPak Velocity / Shape-Shift 2L — Reservorio Universal sin BPA",
    subtitle: "Cierre deslizante Slide-Seal de apertura total para voltear, lavar y secar sin moho.",
    features: [
      "Polímero TPU 100% libre de BPA y PVC sin sabor a plástico",
      "Conector rápido Plug-N-Play antigoteo para rellenar fácil",
      "Totalmente reversible y apto para congelador",
    ],
    categoryType: "bladder",
    queryES: "HydraPak bolsa hidratacion 2L TPU universal",
    queryUS: "HydraPak Velocity 2L hydration bladder",
    ctaLabel: "Ver bolsa en Amazon",
  },
  SAWYER_SQUEEZE: {
    id: "sawyer-squeeze",
    badge: "🌊 Filtro 0.1 Micras en Línea",
    title: "Sawyer Squeeze — Filtro Portátil de Fibra Hueca (0.1 Micras)",
    subtitle: "Conectable en línea al tubo de tu mochila o a botellas de rosca 28 mm contra bacterias y protozoos.",
    features: [
      "Elimina 99.99999% de bacterias y 99.9999% de protozoos",
      "Peso ultraligero (~85 g) y retrolavado fácil con jeringa",
      "Compatible con adaptador Quick Link para bolsas de agua",
    ],
    categoryType: "filter",
    queryES: "Sawyer Squeeze filtro agua portatil senderismo",
    queryUS: "Sawyer Products SP129 Squeeze water filtration system",
    ctaLabel: "Ver filtro en Amazon",
  },
  CAMELBAK_CLEANING: {
    id: "camelbak-cleaning-kit",
    badge: "🧼 Kit Anti-Moho 4 en 1",
    title: "Kit de Limpieza y Secado para Bolsas y Tubos de Hidratación",
    subtitle: "Cepillo flexible de 90 cm para manguera, cepillo de depósito y percha plegable de secado rápido.",
    features: [
      "Elimina biofilm y manchas negras del interior del tubo",
      "Mantiene abiertas las paredes del reservorio al secar",
      "Universal para bolsas de 1.5L, 2L y 3L",
    ],
    categoryType: "care",
    queryES: "kit limpieza bolsa hidratacion cepillo tubo percha secado",
    queryUS: "hydration bladder cleaning kit brush dryer",
    ctaLabel: "Ver kit en Amazon",
  },
  OWALA_FREESIP: {
    id: "owala-freesip-24oz",
    badge: "🧊 #1 Botella Gimnasio & Diario",
    title: "Owala FreeSip — Botella Térmica de Acero Inoxidable (710 ml / 24 oz)",
    subtitle: "Boquilla patentada FreeSip para beber a sorbos con pajita oculta o a trago directo, con cierre antifugas y 24 h de frío.",
    features: [
      "Doble pared al vacío de acero inoxidable libre de BPA",
      "Tapa abatible con botón y asa de transporte abatible",
      "Disponible en capacidades 710 ml (24 oz), 946 ml (32 oz) y 1.18 L (40 oz)",
    ],
    categoryType: "bottle",
    queryES: "Owala FreeSip botella termica acero inoxidable 710ml",
    queryUS: "Owala FreeSip insulated stainless steel water bottle 24oz",
    ctaLabel: "Ver Owala en Amazon",
  },
  STANLEY_QUENCHER: {
    id: "stanley-quencher-h20-40oz",
    badge: "🔥 Icono Térmico 1.18 L",
    title: "Stanley Quencher H2.0 FlowState — Vaso Térmico de Acero (1.18 L / 40 oz)",
    subtitle: "Acero inoxidable 18/8 reciclado al 90%, tapa giratoria de 3 posiciones con pajita reutilizable y base compatible con portavasos.",
    features: [
      "Mantiene bebidas frías 11 h y con hielo hasta 48 h",
      "Asa ergonómica de agarre cómodo y apto para lavavajillas",
      "Disponible en múltiples colores y formatos 890 ml (30 oz) y 1.18 L (40 oz)",
    ],
    categoryType: "bottle",
    queryES: "Stanley Quencher H2.0 FlowState vaso termico 1.18L",
    queryUS: "Stanley Quencher H2.0 FlowState tumbler 40oz",
    ctaLabel: "Ver Stanley en Amazon",
  },
  HYDRO_FLASK_WIDE: {
    id: "hydro-flask-wide-32oz",
    badge: "⛰️ Outdoor & Senderismo",
    title: "Hydro Flask Wide Mouth Flex Cap — Botella Térmica (946 ml / 32 oz)",
    subtitle: "Aislamiento TempShield de doble pared, acero 18/8 profesional sin sabor metálico y recubrimiento Color Last antideslizante.",
    features: [
      "Hasta 24 h fría y 12 h caliente sin condensación exterior",
      "Boca ancha compatible con cubitos de hielo y filtros portátiles",
      "Tapón Flex Cap 100% hermético y libre de BPA",
    ],
    categoryType: "bottle",
    queryES: "Hydro Flask botella termica boca ancha 946ml 32oz",
    queryUS: "Hydro Flask wide mouth flex cap water bottle 32oz",
    ctaLabel: "Ver Hydro Flask en Amazon",
  },
};

export const HOME_STAR_PRODUCTS: ArticleProduct[] = [
  {
    name: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.title,
    badge: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.badge,
    query: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.queryES,
    queryES: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.queryES,
    queryUS: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.queryUS,
    asinES: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.asinES,
    asinUS: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.asinUS,
    idealFor: "Gimnasio, oficina y uso diario sin derrames en mochila",
    summary: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.subtitle,
    specs: {
      Capacidad: "710 ml (24 oz) / 946 ml (32 oz)",
      Material: "Acero inoxidable libre BPA",
      Aislamiento: "Doble pared 24 h frío",
      Cierre: "Boquilla FreeSip + tapa hermética",
    },
    pros: DEFAULT_HYDRATION_CATALOG.OWALA_FREESIP.features,
  },
  {
    name: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.title,
    badge: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.badge,
    query: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.queryES,
    queryES: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.queryES,
    queryUS: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.queryUS,
    asinES: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.asinES,
    asinUS: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.asinUS,
    idealFor: "Jornadas largas, coche, escritorio y entrenamiento intenso",
    summary: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.subtitle,
    specs: {
      Capacidad: "1.18 L (40 oz) / 890 ml (30 oz)",
      Material: "Acero 18/8 reciclado",
      Aislamiento: "11 h frío · 48 h con hielo",
      Tapa: "FlowState 3 posiciones + pajita",
    },
    pros: DEFAULT_HYDRATION_CATALOG.STANLEY_QUENCHER.features,
  },
  {
    name: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.title,
    badge: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.badge,
    query: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.queryES,
    queryES: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.queryES,
    queryUS: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.queryUS,
    asinES: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.asinES,
    asinUS: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.asinUS,
    idealFor: "Trekking, bikepacking, trail autosuficiente y kit de emergencia",
    summary: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.subtitle,
    specs: {
      Filtración: "Fibra hueca 0.1 micras",
      Peso: "~85 g ultraligero",
      Rosca: "28 mm estándar + en línea",
      Vida: "Retrolavable con jeringa",
    },
    pros: DEFAULT_HYDRATION_CATALOG.SAWYER_SQUEEZE.features,
  },
];
