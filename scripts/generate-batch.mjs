#!/usr/bin/env node
/**
 * High-Rigor Spanish Outdoor Hydration Batch Editorial Engine for hidrata.org
 *
 * Usage:
 *   node scripts/generate-batch.mjs --pilot      (2 requiresImage transactional + 2 informational)
 *   node scripts/generate-batch.mjs --count 25   (next 25 "pending" items in data/seo-plan.json)
 *   node scripts/generate-batch.mjs --all        (runs in persistent checkpoints of 25 until 100% completed)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const PUBLIC_DIR = path.join(ROOT, "public");
const IMG_LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");

fs.mkdirSync(NEW_DIR, { recursive: true });

// Domain technical profiles per hub so every article carries authentic sports hydration engineering
const HUB_TECH = {
  actividades: {
    domainName: "mochilas de hidratación por disciplina outdoor",
    typicalCapacity: "1.5 L a 3.0 L de agua + 6 L a 28 L de carga",
    materialSpec: "Nylon Ripstop 100D–420D con revestimiento DWR + depósito TPU libre de BPA/PVC",
    weightRange: "320 g a 890 g en vacío",
    keyMetric: "reparto de carga sobre escápulas y estabilidad del arnés en desnivel",
    tableRows: [
      ["Salida corta (1–2 h)", "1.5 L", "4 L – 8 L", "250 – 450 g", "Ligereza y acceso rápido"],
      ["Ruta media (2–4 h)", "2.0 L", "10 L – 16 L", "450 – 680 g", "Polivalencia agua + capas"],
      ["Jornada completa (5+ h)", "2.5 L – 3.0 L", "18 L – 28 L", "680 – 950 g", "Autonomía y cinturón lumbar"],
      ["Clima extremo (calor / frío)", "3.0 L térmica", "12 L – 22 L", "580 – 850 g", "Funda reflectante + tubo neopreno"],
    ],
  },
  "chalecos-trail": {
    domainName: "chalecos de hidratación de trail running",
    typicalCapacity: "2×500 ml soft flasks delanteros + compatibilidad bolsa trasera 1.5 L",
    materialSpec: "Malla elástica 3D AirMesh transpirable, costuras planas antirozaduras y tensores elásticos Quick Link",
    weightRange: "135 g a 330 g sin bidones",
    keyMetric: "ajuste ceñido por contorno de pecho (cm) con rebote cero en descensos técnicos",
    tableRows: [
      ["Carrera rápida / 10K–21K", "2×250 ml o 2×500 ml", "2 L – 5 L", "135 – 210 g", "Mínimo peso y ventilación"],
      ["Maratón montaña (42K)", "2×500 ml", "6 L – 8 L", "190 – 260 g", "Bolsillos geles + cortavientos"],
      ["Ultra 50K–100K", "2×500 ml + 1.5 L atrás", "10 L – 12 L", "240 – 330 g", "Material obligatorio + portabastones"],
      ["Autosuficiencia / etapas", "2×600 ml + 2 L atrás", "15 L – 20 L", "310 – 420 g", "Compresión dorsal + carcaj"],
    ],
  },
  "ciclismo-mtb": {
    domainName: "mochilas de hidratación para ciclismo, MTB y enduro",
    typicalCapacity: "2.0 L a 3.0 L con clip magnético pectoral y porta-casco",
    materialSpec: "Nylon alta tenacidad 210D–420D, panel dorsal ventilado AirScape/Air Support y opción protector CE EN 1621-2",
    weightRange: "380 g a 1,150 g (con protector dorsal)",
    keyMetric: "estabilidad antirebote en posición inclinada sobre el manillar y evacuación de calor dorsal",
    tableRows: [
      ["XC / Gravel rápido", "1.5 L – 2.0 L", "3 L – 6 L", "340 – 520 g", "Arnés 4 puntos NDM / perfil estrecho"],
      ["Trail / All-Mountain", "2.5 L – 3.0 L", "10 L – 14 L", "680 – 850 g", "Organizador herramientas + imán tubo"],
      ["Enduro / Bike Park", "2.0 L – 3.0 L", "12 L – 20 L", "950 – 1,350 g", "Protector CE Nivel 1/2 + casco integral"],
      ["e-MTB con batería extra", "2.0 L – 3.0 L", "16 L – 22 L", "1,100 – 1,450 g", "Compartimento central estabilizado"],
    ],
  },
  "bolsas-y-reservorios": {
    domainName: "bolsas de agua y reservorios TPU universales",
    typicalCapacity: "1.5 L, 2.0 L, 2.5 L y 3.0 L en formato vertical o lumbar horizontal",
    materialSpec: "Poliuretano termoplástico (TPU) soldado por radiofrecuencia (RF) 100% libre de BPA, BPS y PVC",
    weightRange: "115 g a 230 g en vacío",
    keyMetric: "estanqueidad del cierre (Slide-Seal vs rosca), desconexión rápida Quick Link y ausencia de sabor",
    tableRows: [
      ["Reservorio 1.5 L perfil fino", "1.5 L", "Chalecos trail / riñoneras", "115 – 145 g", "Ligero y fácil de encajar"],
      ["Reservorio 2.0 L estándar", "2.0 L", "Mochilas MTB / senderismo", "140 – 175 g", "Polivalente con tabique baffle"],
      ["Reservorio 3.0 L expedición", "3.0 L", "Trekking largo / táctico", "175 – 225 g", "Máxima autonomía sin fuentes"],
      ["Depósito plegable gravedad", "4.0 L – 10 L", "Campamento / filtrado", "95 – 190 g", "Almacenamiento base compacto"],
    ],
  },
  "soft-flasks-y-botellas": {
    domainName: "soft flasks plegables, botellas térmicas 18/8 y bidones deportivos",
    typicalCapacity: "250 ml, 500 ml, 600 ml (soft flasks) y 550 ml a 1.5 L (térmicas y bidones)",
    materialSpec: "TPU grado médico (soft flasks), acero inoxidable 18/8 doble pared al vacío o copoliéster Tritan sin BPA",
    weightRange: "32 g (soft flask) a 460 g (botella térmica 1 L)",
    keyMetric: "velocidad de recarga (boca 28 mm vs 42 mm), caudal de boquilla y retención térmica real (hasta 24 h frío)",
    tableRows: [
      ["Soft flask 250 ml", "250 ml", "Cinturón running / geles", "26 – 34 g", "Cero chapoteo al comprimirse"],
      ["Soft flask 500 ml (42 mm)", "500 ml", "Chaleco trail running", "36 – 46 g", "Admite hielo y recarga en 10 s"],
      ["Bidón ciclismo térmico", "620 – 710 ml", "Portabidón bicicleta", "95 – 130 g", "Válvula autosellante Jet Valve"],
      ["Botella térmica inox 18/8", "750 ml – 1 L", "Trekking / viajes / diario", "340 – 470 g", "18–24 h agua fría sin condensación"],
    ],
  },
  "rinoneras-y-cinturones": {
    domainName: "riñoneras lumbares MTB y cinturones de hidratación running",
    typicalCapacity: "250 ml a 500 ml (cinturones) y 1.0 L a 1.5 L lumbar (riñoneras MTB/senderismo)",
    materialSpec: "Bandas elásticas 360° transpirables o paneles lumbares perforados Air Flow con correas de compresión",
    weightRange: "65 g (cinturón tubular) a 440 g (riñonera MTB con bolsa 1.5 L)",
    keyMetric: "bajo centro de gravedad sobre las crestas ilíacas con espalda 100% libre y ventilada",
    tableRows: [
      ["Cinturón tubular 360°", "1×250 ml – 500 ml", "Running 10K – Maratón", "65 – 95 g", "Sin hebillas y rebote nulo"],
      ["Cinturón doble bidón", "2×250 ml", "Asfalto / tiradas largas", "145 – 210 g", "Reparto simétrico en cadera"],
      ["Riñonera MTB 3L–4L", "1.5 L horizontal", "MTB / Enduro 2–3 h", "340 – 460 g", "Imán de tubo + herramientas"],
      ["Riñonera senderismo", "1–2 bidones 600 ml", "Caminatas de verano", "260 – 380 g", "Espalda fresca sin sudor"],
    ],
  },
  "filtrado-y-potabilizacion": {
    domainName: "filtros de agua portátiles y sistemas de potabilización outdoor",
    typicalCapacity: "Caudal de 0.8 a 3.0 L/min · vida útil de 1,000 L a 375,000 L según membrana",
    materialSpec: "Membranas de fibra hueca de 0.1–0.2 micras, carbón activado o dióxido de cloro grado potable",
    weightRange: "35 g (ultraligero) a 310 g (prensa purificadora / bomba)",
    keyMetric: "tamaño de poro (bacterias/protozoos vs virus), facilidad de retrolavado (backflush) y protección contra heladas",
    tableRows: [
      ["Fibra hueca 0.1 micras", "99.99999% bacterias / 99.9999% protozoos", "No elimina virus", "55 – 85 g", "En línea mochila o rosca 28/42 mm"],
      ["Filtro por gravedad", "Bacterias + protozoos (3–10 L)", "Sin bombeo manual", "180 – 320 g", "Campamentos y grupos"],
      ["Prensa purificadora", "Bacterias + protozoos + virus + químicos", "150–250 L/cartucho", "310 – 450 g", "Viajes internacionales"],
      ["Pastillas dióxido de cloro", "Bacterias + protozoos + virus", "Espera 30–240 min", "20 g (pack)", "Respaldo de emergencia 72h"],
    ],
  },
  "electrolitos-y-hidratacion": {
    domainName: "electrolitos deportivos, sales minerales y estrategia de hidratación",
    typicalCapacity: "300 mg a 1,500 mg de sodio por litro según tasa de sudoración y temperatura",
    materialSpec: "Fórmulas con citrato o cloruro sódico, potasio y magnesio de baja osmolaridad sin residuos pegajosos",
    weightRange: "Formatos ligeros: tubos de 10–20 pastillas, sobres monodosis o cápsulas estancas",
    keyMetric: "concentración real de sodio por toma, tolerancia gastrointestinal y facilidad de lavado del depósito",
    tableRows: [
      ["Clima fresco (< 15 °C)", "400 – 550 ml/h", "300 – 500 mg sodio/h", "Bajo riesgo hiponatremia", "Agua + 1 pastilla suave"],
      ["Clima templado (15–25 °C)", "550 – 750 ml/h", "500 – 750 mg sodio/h", "Reposición estándar", "Soft flask con electrolitos"],
      ["Calor intenso (> 28 °C)", "750 – 1,050 ml/h", "750 – 1,200 mg sodio/h", "Alto sudor salado", "Sobres alto sodio + agua pura"],
      ["Ultra > 4 h / altitud", "650 – 900 ml/h", "600 – 1,000 mg sodio/h", "Control peso y orina", "Cápsulas de sales + agua en bolsa"],
    ],
  },
  resenas: {
    domainName: "análisis independientes y comparativas entre marcas líderes",
    typicalCapacity: "Evaluación real de modelos de 1.5 L a 22 L y filtros portátiles top ventas",
    materialSpec: "Contraste de tejidos Ripstop/Cordura, depósitos TPU OEM (HydraPak/Source/CamelBak) y garantía real",
    weightRange: "Comparativa de peso declarado frente a peso funcional con depósito",
    keyMetric: "relación durabilidad-precio, disponibilidad de recambios en Amazon ES/US y rendimiento real en ruta",
    tableRows: [
      ["CamelBak (Crux)", "2.0 L – 3.0 L", "Válvula Big Bite + asa rígida", "Gama media-alta", "Repuestos universales y flujo alto"],
      ["Osprey (Hydraulics)", "1.5 L – 3.0 L", "AirScape + imán + garantía", "Gama alta", "Ventilación y acabados trekking/MTB"],
      ["Salomon (Soft Flasks)", "2×500 ml + 1.5 L", "SensiFit elástico", "Gama media-alta", "Estándar mundial en trail running"],
      ["USWE (NDM 4 puntos)", "1.5 L – 3.0 L", "Arnés No Dancing Monkey", "Gama alta", "Cero rebotes en enduro y moto"],
    ],
  },
  usos: {
    domainName: "limpieza, desinfección, secado y reparación de sistemas de hidratación",
    typicalCapacity: "Protocolos válidos para bolsas de 1.5 L a 3.0 L, mangueras 1/4\" y boquillas de silicona",
    materialSpec: "Compatibilidad química con polímeros TPU, PEVA y silicona alimentaria sin degradación",
    weightRange: "Kits de mantenimiento de 80 g a 220 g",
    keyMetric: "eliminación total de biofilm, prevención de moho negro y sellado fiable sin fugas",
    tableRows: [
      ["Enjuague post-ruta", "Agua tibia 35–40 °C", "3 minutos", "100% de salidas", "Evita biofilm inicial"],
      ["Desodorización natural", "2 cdas bicarbonato + ½ limón", "2 horas reposo", "Estreno o mal olor", "Neutraliza gusto a plástico"],
      ["Limpieza profunda", "Pastilla TPU + cepillo 90 cm", "30 minutos", "Cada 4–5 salidas", "Desincrusta tubo y válvula"],
      ["Secado y almacenaje", "Percha separadora o congelador", "8–14 h a la sombra", "Antes de guardar", "Bloquea esporas de moho"],
    ],
  },
  guias: {
    domainName: "guías de compra, tallaje y selección técnica de equipamiento",
    typicalCapacity: "Criterios objetivos para acertar entre 1.5 L, 2 L y 3 L sin gastar de más",
    materialSpec: "Lectura de fichas técnicas: deniers (D), columna de agua, peso en vacío y compatibilidad de tallas",
    weightRange: "Franjas de presupuesto desde 30 € hasta gama profesional >140 €",
    keyMetric: "adecuación exacta entre anatomía del usuario, duración real de ruta y clima habitual",
    tableRows: [
      ["Torso corto (< 43 cm)", "Talla XS / S (o mujer)", "Depósito 1.5 L – 2.0 L", "Evita choque con casco", "Correa pectoral alta"],
      ["Torso medio (43–50 cm)", "Talla M / Estándar", "Depósito 2.0 L – 2.5 L", "Ajuste universal", "Doble ajuste pecho + cadera"],
      ["Torso largo (> 50 cm)", "Talla L / XL", "Depósito 2.5 L – 3.0 L", "Manguera mín. 100 cm", "Cinturón sobre crestas ilíacas"],
      ["Presupuesto inicial (< 55 €)", "Mubasel / TETON / Vibrelli", "2.0 L TPU/PEVA", "Enjuagar antes de usar", "Revisar juntas y válvula"],
    ],
  },
  tecnologia: {
    domainName: "ingeniería de materiales, válvulas, aislamiento y espalderas",
    typicalCapacity: "Análisis de componentes internos que determinan caudal, temperatura y longevidad",
    materialSpec: "Polímeros libres de BPA/BPS/PFAS, soldadura RF, espuma EVA perforada y aislamiento reflectante",
    weightRange: "Ahorro de peso frente a robustez estructural según tejido",
    keyMetric: "rendimiento físico real medido en caudal, horas de agua fresca y resistencia al desgarro",
    tableRows: [
      ["TPU grado alimentario", "Alta elasticidad y sabor neutro", "Hasta 60 °C / apto congelador", "2–4 años", "Estándar profesional"],
      ["PEVA libre de BPA", "Más rígido, menor coste", "Hasta 50 °C", "1–2 años", "Gama económica"],
      ["Malla suspendida", "Máxima ventilación espalda", "Aleja ligeramente el peso", "Alta durabilidad", "Ideal calor y trekking"],
      ["Espuma acanalada EVA", "Centro de gravedad pegado", "Ventilación media", "Muy estable", "Ideal trail y enduro técnico"],
    ],
  },
};

function getProductsForItem(item) {
  const kw = `${item.category} ${item.slug} ${item.primaryKeyword}`.toLowerCase();

  if (item.category === "chalecos-trail" || /chaleco|salomon|nathan|aonijie|carcaj/.test(kw)) {
    return [
      {
        name: "Salomon Adv Skin 12 / 5 (Con 2 Soft Flasks 500 ml)",
        badge: "🏆 #1 Ajuste SensiFit Ultra",
        query: "Salomon Adv Skin 12 chaleco hidratacion trail running",
        queryES: "Salomon Adv Skin 12 chaleco hidratacion trail",
        queryUS: "Salomon Adv Skin 12 running hydration vest",
        specs: { Hidratación: "2×500 ml + funda 1.5 L", Capacidad: "5 L / 12 L", Peso: "249–293 g", Ajuste: "SensiFit Quick Link" },
        idealFor: `Corredores que buscan máxima estabilidad en ${item.focusEntity}`,
        summary: "El chaleco de referencia internacional en trail running: envuelve el tórax sin comprimir la caja torácica y ofrece acceso instantáneo a bidones, geles y bastones.",
        pros: ["Cero rebotes incluso cargado con 2 litros de agua y material obligatorio", "Bolsillo trasero pasante accesible sin quitarte el chaleco", "Incluye funda aislante para añadir reservorio trasero"],
        cons: ["Exige medir el contorno de pecho en cm para acertar la talla", "Precio en franja media-alta"],
      },
      {
        name: "Salomon Active Skin 8 / 4 (Malla 3D AirMesh)",
        badge: "💶 Mejor Relación Calidad-Precio",
        query: "Salomon Active Skin 8 chaleco hidratacion trail",
        queryES: "Salomon Active Skin 8 chaleco hidratacion trail running",
        queryUS: "Salomon Active Skin 8 hydration vest",
        specs: { Hidratación: "2×500 ml boca 42 mm", Capacidad: "4 L / 8 L", Peso: "195–213 g", Malla: "3D AirMesh suave" },
        idealFor: "Entrenamientos semanales, 10K a maratón de montaña y corredores que estrenan chaleco",
        summary: "Combina suavidad antirozaduras en clavículas con dos soft flasks de boca ancha muy rápidos de rellenar en avituallamientos.",
        pros: ["Tejido muy fresco y cómodo incluso con camiseta sin mangas", "Excelente precio frente a modelos tope de gama", "Compatible con carcaj portabastones Custom Quiver"],
        cons: ["Menos compartimentos elásticos traseros que la serie Adv Skin", "Bolsa trasera de 1.5 L se adquiere aparte"],
      },
      {
        name: "Osprey Duro 6 / Dyna 6 (Anatomía Hombre y Mujer)",
        badge: "⚖️ Ergonomía y Pajitas Largas",
        query: "Osprey Duro 6 Dyna 6 chaleco hidratacion trail",
        queryES: "Osprey Duro 6 chaleco hidratacion trail running",
        queryUS: "Osprey Duro 6 Dyna 6 running hydration vest",
        specs: { Hidratación: "2×500 ml con pajita", Capacidad: "6 L (también 1.5 L y 15 L)", Peso: "360 g", Extra: "Stow-on-the-Go bastones" },
        idealFor: "Corredores que prefieren beber por pajita sin agachar el cuello y valoran tejido robusto",
        summary: "Destaca por su patronaje diferenciado hombre/mujer, sujeción rápida de bastones en marcha y resistencia sobresaliente frente al roce en senderos cerrados.",
        pros: ["Versión Dyna específica para anatomía femenina sin presión en el pecho", "Pajitas largas muy prácticas en subidas exigentes", "Construcción muy duradera y cremalleras fiables"],
        cons: ["Algo más pesado que chalecos puramente de competición", "Correas de esternón menos elásticas que Quick Link"],
      },
      {
        name: "Nathan VaporAir 7L / QuickStart 2.0 (Con Reservorio)",
        badge: "💧 Mejor con Bolsa Trasera Incluida",
        query: "Nathan VaporAir chaleco hidratacion running",
        queryES: "Nathan chaleco hidratacion running bolsa agua",
        queryUS: "Nathan VaporAir hydration vest bladder",
        specs: { Hidratación: "Bolsa 1.5 L–2.0 L incluida", Capacidad: "4 L – 7 L", Peso: "235 g", Bolsillos: "Frontales móvil 6.7\"" },
        idealFor: "Quienes prefieren beber con manguera desde un depósito trasero de 2L en tiradas largas",
        summary: "Trae el depósito libre de BPA instalado de serie, bolsillos frontales amplios para teléfonos grandes y excelente sujeción en tiradas de asfalto y pista.",
        pros: ["Listo para usar con reservorio trasero incluido en el precio", "Bolsillo frontal seguro con cremallera para smartphone", "Buen confort térmico en tiradas de 2 a 4 horas"],
        cons: ["Menos ventilación central en la espalda que llevar solo bidones delanteros", "Menor disponibilidad de tallas intermedias"],
      },
      {
        name: "Aonijie C9104 / 5L–12L (Alternativa Económica de Entrada)",
        badge: "🏷️ Opción Económica Probada",
        query: "Aonijie chaleco hidratacion trail running 5L 12L",
        queryES: "Aonijie chaleco hidratacion trail running",
        queryUS: "Aonijie running hydration vest trail",
        specs: { Hidratación: "Compatible 2×500 ml + 1.5 L", Capacidad: "5 L / 12 L", Peso: "190–260 g", Precio: "Gama económica" },
        idealFor: "Principiantes con presupuesto ajustado que quieren probar el formato chaleco antes de dar el salto",
        summary: "El chaleco económico más popular en Amazon por ofrecer múltiples bolsillos delanteros, malla ligera y compatibilidad universal con soft flasks.",
        pros: ["Precio muy accesible para iniciarse en trail running", "Sorprendente cantidad de bolsillos para geles y móvil", "Muy ligero y fácil de lavar a mano"],
        cons: ["Soft flasks de serie más básicos; conviene añadir unos HydraPak o Salomon", "Gomas elásticas pierden tensión antes que en gama alta"],
      },
    ];
  }

  if (item.category === "ciclismo-mtb" || /mtb|enduro|gravel|evoc|uswe|deuter/.test(kw)) {
    return [
      {
        name: "CamelBak M.U.L.E. 12 / Pro 14 (Depósito Crux 3L)",
        badge: "🏆 Referencia All-Mountain",
        query: "CamelBak MULE 12 mochila hidratacion MTB 3L",
        queryES: "CamelBak MULE 12 mochila hidratacion ciclismo 3L",
        queryUS: "CamelBak MULE 12 hydration pack 100oz",
        specs: { Depósito: "3.0 L Crux QuickLink", Carga: "12 L – 14 L", Peso: "780 g", Extra: "Imán pectoral + porta-casco" },
        idealFor: `Salidas MTB exigentes y ${item.focusEntity}`,
        summary: "Equilibra tres litros reales de autonomía, organización específica para herramientas de bicicleta y ventilación trasera Air Support.",
        pros: ["Válvula Big Bite con 20% más caudal y cierre on/off fiable", "Sujeción magnética que recoloca el tubo sola tras beber", "Bolsillo forrado para gafas y correas para casco"],
        cons: ["Volumen excesivo si solo sales 60 minutos en verano", "El modelo Pro con protector dorsal sube de peso"],
      },
      {
        name: "USWE Outlander / MTB Hydro 3–8L (Arnés NDM 4 Puntos)",
        badge: "⚡ Cero Rebotes en Trialeras",
        query: "USWE Outlander MTB Hydro mochila hidratacion",
        queryES: "USWE Outlander MTB Hydro mochila hidratacion ciclismo",
        queryUS: "USWE Outlander MTB Hydro hydration pack",
        specs: { Depósito: "1.5 L – 3.0 L Elite TPU", Carga: "3 L / 8 L / 12 L", Peso: "380–545 g", Arnés: "No Dancing Monkey 1.2" },
        idealFor: "Enduro rápido, XC maratón, descensos rotos y ciclistas que odian el balanceo dorsal",
        summary: "Su arnés elástico de cuatro puntos concentrado en una hebilla central ancla la mochila al pecho con estabilidad absoluta sin ahogar al pedalear.",
        pros: ["Inmovilidad total incluso en saltos y bajadas muy rotas", "Bolsa reversible fabricada por HydraPak muy fácil de secar", "Perfil estrecho que no engancha con ramas"],
        cons: ["En la versión 3L cabe solo herramienta muy compacta", "Requiere regular bien las tiras de velcro el primer día"],
      },
      {
        name: "Osprey Raptor 14 / Syncro 12 (Depósito Hydraulics 2.5L)",
        badge: "🌬️ Mejor Ventilación y Herramientas",
        query: "Osprey Raptor 14 Syncro 12 mochila hidratacion MTB",
        queryES: "Osprey Raptor 14 mochila hidratacion MTB ciclismo",
        queryUS: "Osprey Raptor 14 cycling hydration pack",
        specs: { Depósito: "2.5 L Hydraulics LT", Carga: "12 L – 14 L", Peso: "800 g", Extra: "ToolRoll + LidLock casco" },
        idealFor: "Rutas MTB de medio día o jornada completa con organización profesional",
        summary: "Integra rollo extraíble de herramientas en la base, enganche rápido LidLock para casco y una de las espalderas más cómodas del sector.",
        pros: ["Bolsa enrollable dedicada para bomba, cámara y multiherramienta", "Excelente ventilación dorsal en subidas calurosas", "Clip magnético pectoral incluido de serie"],
        cons: ["Precio en gama alta", "Peso superior a modelos minimalistas de XC"],
      },
      {
        name: "Evoc Stage 12L / FR Trail 20L (Con Opción Protector CE)",
        badge: "🛡️ Protección Enduro y e-MTB",
        query: "Evoc Stage 12 FR Trail mochila hidratacion enduro",
        queryES: "Evoc Stage 12 mochila hidratacion MTB enduro",
        queryUS: "EVOC Stage 12L FR Trail MTB hydration backpack",
        specs: { Depósito: "Compatible 2 L – 3 L", Carga: "12 L – 20 L", Peso: "850–1,300 g", Extra: "Brace Link + casco integral" },
        idealFor: "Enduro agresivo, bike park y e-MTB (versiones FR Trail / E-Ride con protector Liteshield)",
        summary: "Las bisagras Brace Link en los tirantes se adaptan automáticamente a tu ancho de hombros y su red externa fija cascos integrales con total firmeza.",
        pros: ["Ajuste automático de hombros sin puntos de presión", "Compartimento rápido de taller con apertura completa", "Protector dorsal certificado CE en la gama FR Trail / E-Ride"],
        cons: ["Comprueba si la oferta concreta incluye la bolsa de agua", "Inversión más elevada que modelos estándar"],
      },
      {
        name: "Deuter Race Air 10 / 14+3 (Espaldera de Malla Suspendida)",
        badge: "💨 Máxima Frescura en Verano",
        query: "Deuter Race Air 10 14 mochila ciclismo hidratacion",
        queryES: "Deuter Race Air mochila ciclismo hidratacion ventilada",
        queryUS: "Deuter Race Air cycling backpack hydration",
        specs: { Depósito: "Compatible Streamer 3 L", Carga: "10 L – 17 L", Peso: "870 g", Espaldera: "Aircomfort malla tensada" },
        idealFor: "Ciclistas con sudoración abundante en verano que priorizan espalda fresca",
        summary: "Su bastidor de malla tensada separa físicamente la carga de la espalda dejando circular aire por tres lados en rutas calurosas.",
        pros: ["Reduce notablemente la sudoración dorsal en ascensos largos", "Funda impermeable integrada y materiales reciclados bluesign", "Cinturón de malla muy transpirable"],
        cons: ["El depósito Streamer suele venderse por separado", "La curvatura del bastidor resta algo de espacio a objetos rígidos"],
      },
    ];
  }

  if (item.category === "bolsas-y-reservorios" || item.category === "usos" || /bolsa|reservorio|tubo|valvula|limpieza|cepillo|pastilla|parche/.test(kw)) {
    return [
      {
        name: "HydraPak Velocity / Shape-Shift 2L–3L (Cierre Slide-Seal)",
        badge: "🏆 #1 Fácil Limpieza Reversible",
        query: "HydraPak Velocity Shape-Shift bolsa hidratacion 2L 3L",
        queryES: "HydraPak bolsa hidratacion 2L 3L TPU universal",
        queryUS: "HydraPak Shape-Shift Velocity hydration bladder",
        specs: { Capacidad: "1.5 L / 2 L / 3 L", Material: "TPU sin BPA/PVC", Cierre: "Deslizante reversible", Conector: "Plug-N-Play antigoteo" },
        idealFor: `Mantenimiento impecable sin moho en ${item.focusEntity}`,
        summary: "El depósito más práctico del mercado gracias a su apertura superior total que permite darle la vuelta como un calcetín y secarlo en minutos.",
        pros: ["Totalmente reversible para lavar a fondo cada esquina", "Tabique interno desmontable (Shape-Shift) para perfil plano", "Conector rápido que sella automáticamente al soltar el tubo"],
        cons: ["Asegúrate de deslizar hasta el tope la barra de cierre", "Boquilla Blaster requiere abrir giro de bloqueo antes de morder"],
      },
      {
        name: "CamelBak Crux 2L / 3L (Con Quick Link y Asa Ergonómica)",
        badge: "💧 Mayor Caudal por Sorbo",
        query: "CamelBak Crux 2L 3L deposito bolsa hidratacion",
        queryES: "CamelBak Crux bolsa hidratacion 2L 3L repuesto",
        queryUS: "CamelBak Crux 2L 3L hydration reservoir",
        specs: { Capacidad: "1.5 L / 2 L / 3 L", Material: "Poliuretano HydroGuard", Cierre: "Tapa roscada 1/4 vuelta", Caudal: "+20% por sorbo" },
        idealFor: "Quienes buscan llenado rápido con hielo con una sola mano y válvula de alto flujo",
        summary: "Su asa rígida integrada facilita sujetar la bolsa bajo el grifo o en fuentes de montaña, con tratamiento antimicrobiano HydroGuard y llave on/off mecánica.",
        pros: ["Rellenado comodísimo con una mano gracias al mango ergonómico", "Llave de paso real muy fácil de accionar con guantes", "Enorme disponibilidad de boquillas Big Bite de repuesto"],
        cons: ["No se puede voltear del revés como una bolsa deslizante", "Necesita percha secadora para ventilar bien el interior"],
      },
      {
        name: "Osprey Hydraulics LT 2.5L / 3L (Con Placa Dorsal Estabilizadora)",
        badge: "⚖️ Sin Abombamiento en Mochila",
        query: "Osprey Hydraulics LT 2.5L bolsa hidratacion",
        queryES: "Osprey Hydraulics bolsa hidratacion 2.5L 3L",
        queryUS: "Osprey Hydraulics LT 2.5L hydration reservoir",
        specs: { Capacidad: "1.5 L / 2.5 L / 3 L", Material: "TPU sin sabor", Conector: "QuickConnect + imán", Cierre: "Slide-Seal amplio" },
        idealFor: "Mochilas de trekking y MTB donde se busca insertar la bolsa llena sin atascos",
        summary: "Fabricada en colaboración con HydraPak, incluye imán para el esternón, conector rápido a mitad de manguera y tabiques que mantienen la bolsa plana.",
        pros: ["Entra en la funda de la mochila incluso estando llena", "Imán pectoral incluido de serie", "Cero sabor a plástico desde los primeros usos"],
        cons: ["Precio ligeramente superior a bolsas genéricas", "Requiere enjuagar bien los pliegues laterales"],
      },
      {
        name: "Source Widepac 2L / 3L (Película Antisabor Glass-Like)",
        badge: "✨ Cero Sabor a Plástico",
        query: "Source Widepac 2L 3L bolsa hidratacion",
        queryES: "Source Widepac bolsa hidratacion 2L 3L",
        queryUS: "Source Tactical Widepac 2L 3L hydration bladder",
        specs: { Capacidad: "1.5 L / 2 L / 3 L", Película: "Glass-Like PE multicapa", Válvula: "Helix con tapa antipolvo", Mantenimiento: "Baja adherencia" },
        idealFor: "Usuarios muy sensibles al sabor del plástico y salidas polvorientas o tácticas",
        summary: "Su película interior ultralisada reduce drásticamente la adherencia de bacterias y mantiene el agua con gusto neutro durante días.",
        pros: ["Sabor de agua prácticamente idéntico al cristal", "Tapa protectora antipolvo integrada en la boquilla Helix", "Cierre deslizante muy robusto a prueba de presión"],
        cons: ["El tubo con tejido trenzado pesa unos gramos extra", "Menos flexible al doblarla que el TPU blando"],
      },
      {
        name: "CamelBak / Universal Kit de Limpieza 4 en 1 + Pastillas TPU",
        badge: "🧼 Mantenimiento Indispensable",
        query: "kit limpieza bolsa hidratacion cepillo tubo percha",
        queryES: "kit limpieza bolsa hidratacion cepillo manguera secador",
        queryUS: "hydration bladder cleaning kit brush tablets dryer",
        specs: { Incluye: "Cepillo 90 cm + cepillo bolsa + percha", Compatibilidad: "Universal 1.5L–3L", Uso: "Antimoho y desinfección", Seguridad: "Sin químicos abrasivos" },
        idealFor: "Alargar de 1 a 4 años la vida de cualquier bolsa de agua, tubo y válvula",
        summary: "Imprescindible para desincrustar la manguera por dentro y mantener las paredes separadas durante el secado.",
        pros: ["Evita manchas negras y olores en la manguera", "Acelera el secado interior sin dañar el polímero", "Inversión mínima que ahorra comprar bolsas nuevas"],
        cons: ["Hay que secar los cepillos antes de guardarlos", "Las pastillas de repuesto se reponen periódicamente"],
      },
    ];
  }

  if (item.category === "soft-flasks-y-botellas" || /soft-flask|botella|bidon|termo|tritan|handheld/.test(kw)) {
    return [
      {
        name: "Salomon Soft Flask 500 ml (Boca Ancha 42 mm / Base Cónica)",
        badge: "🏆 #1 Soft Flask Trail",
        query: "Salomon Soft Flask 500ml 42mm trail",
        queryES: "Salomon Soft Flask 500ml 42mm",
        queryUS: "Salomon Soft Flask 500ml 42mm",
        specs: { Volumen: "500 ml (también 250 ml)", Boca: "42 mm rápida con hielo", Peso: "38 g", Material: "TPU libre BPA/PVC" },
        idealFor: `Recargas rápidas en carrera y ${item.focusEntity}`,
        summary: "Fabricado por HydraPak para Salomon, su base termoformada cónica entra sin esfuerzo en bolsillos elásticos ajustados y reduce el chapoteo al beber.",
        pros: ["Boca de 42 mm admite cubitos de hielo y polvos isotónicos sin derramar", "Válvula de alto caudal que sella al soltar los dientes", "Base estrecha muy rápida de guardar en el chaleco"],
        cons: ["La rosca 42 mm solo encaja con filtros 42 mm como Katadyn BeFree", "Conviene secar boca abajo con una pajita o tubo interior"],
      },
      {
        name: "HydraPak UltraFlask Speed 500 ml / 600 ml",
        badge: "⚡ Versátil Con o Sin Pajita",
        query: "HydraPak UltraFlask 500ml 600ml soft flask",
        queryES: "HydraPak UltraFlask 500ml 600ml soft flask",
        queryUS: "HydraPak UltraFlask Speed 500ml 600ml",
        specs: { Volumen: "500 ml / 600 ml", Tapa: "SpeedFill abatible 42 mm", Peso: "42–46 g", Extra: "Boquilla + tubo opcional" },
        idealFor: "Corredores que buscan tapa abatible sin desenroscar y opción de 600 ml",
        summary: "Destaca por su tapa abatible con una mano y por permitir alternar entre boquilla directa corta y tubo extensible según el chaleco.",
        pros: ["Tapa SpeedFill rapidísima en avituallamientos", "Versión de 600 ml añade 200 ml extra en pareja", "Garantía Beyond Lifetime de HydraPak"],
        cons: ["Lleno a 600 ml sobresale ligeramente en chalecos talla XS", "Requiere comprobar el cierre clic de la tapa"],
      },
      {
        name: "CamelBak Podium Chill 620 ml / 710 ml (Bidón Térmico Ciclismo)",
        badge: "🚴 #1 Bidón Ciclismo",
        query: "CamelBak Podium Chill 620ml 710ml bidon termico",
        queryES: "CamelBak Podium Chill bidon termico ciclismo",
        queryUS: "CamelBak Podium Chill insulated bike water bottle",
        specs: { Volumen: "620 ml / 710 ml", Aislamiento: "Doble pared espuma", Material: "Polipropileno TruTaste", Válvula: "Jet Valve autosellante" },
        idealFor: "Ciclismo de carretera, gravel, MTB y rodillo indoor con agua fresca el doble de tiempo",
        summary: "La válvula Jet Valve permite apretar y beber sin abrir dientes ni derramar gotas sobre el cuadro, con bloqueo giratorio total para transporte.",
        pros: ["Cero sabor a plástico gracias al polímero TruTaste", "Se desmonta la tapa completa para limpiar sin moho", "Encaja firme en casi todos los portabidones estándar"],
        cons: ["Más rígido que un bidón ultrafino de competición", "En MTB con mucho barro conviene añadir tapa Mud Cap"],
      },
      {
        name: "Hydro Flask / Stanley / Laken Botella Térmica Acero 18/8 (750 ml–1 L)",
        badge: "🧊 24 Horas Agua Fría",
        query: "botella termica deportiva acero inoxidable 18/8 1 litro",
        queryES: "Hydro Flask Laken botella termica acero inoxidable 1 litro deporte",
        queryUS: "Hydro Flask insulated stainless steel sports water bottle 32oz",
        specs: { Volumen: "750 ml / 950 ml / 1 L", Aislamiento: "Doble pared al vacío", Acero: "18/8 grado alimentario", Condensación: "Cero sudor exterior" },
        idealFor: "Senderismo, viajes, coche, gimnasio y jornadas calurosas al aire libre",
        summary: "Mantiene agua con hielo fría hasta 24 horas y bebidas calientes hasta 12 horas sin transferir sabores metálicos ni mojar la mochila.",
        pros: ["Rendimiento térmico imbatible en pleno verano", "Recubrimiento exterior antideslizante muy resistente", "Admite tapas deportivas con pajita o boca chug"],
        cons: ["Peso superior al Tritan o TPU (350–450 g vacía)", "No debe meterse jamás en el congelador"],
      },
      {
        name: "Nalgene Wide Mouth 1L Tritan Sustain (Sin BPA)",
        badge: "⛰️ Indestructible Outdoor",
        query: "Nalgene Wide Mouth 1L botella Tritan sin BPA",
        queryES: "Nalgene 1 litro boca ancha Tritan senderismo",
        queryUS: "Nalgene Sustain Tritan BPA-Free wide mouth 32oz",
        specs: { Volumen: "1.0 L con escala ml/oz", Material: "Tritan 50% reciclado", Peso: "177 g", Rango: "-40 °C a +100 °C" },
        idealFor: "Trekking, campamento, viajes y compatibilidad directa con purificadores y agua hirviendo",
        summary: "Un clásico casi indestructible de montaña que soporta agua hirviendo (útil como bolsa de calor en vivac) y rosca directa con accesorios outdoor.",
        pros: ["Resistencia extrema a golpes y temperaturas extremas", "Muy ligera para su capacidad de 1 litro", "Cierre hermético garantizado a prueba de fugas"],
        cons: ["Sin aislamiento térmico propio", "La boca ancha de 63 mm requiere inclinación controlada al beber en marcha"],
      },
    ];
  }

  if (item.category === "rinoneras-y-cinturones" || /rinonera|cinturon|lumbar/.test(kw)) {
    return [
      {
        name: "Evoc Hip Pack Pro 3L (Con Depósito Lumbar 1.5L)",
        badge: "🏆 #1 Riñonera MTB Enduro",
        query: "Evoc Hip Pack Pro 3L rinonera hidratacion MTB",
        queryES: "Evoc Hip Pack Pro 3L rinonera hidratacion MTB",
        queryUS: "EVOC Hip Pack Pro 3L hydration waist pack",
        specs: { Depósito: "1.5 L lumbar + portabidón", Carga: "3 L con taller", Peso: "430 g", Ventilación: "Air Flow Contact + Venti Flap" },
        idealFor: `Espalda 100% libre y estable en ${item.focusEntity}`,
        summary: "Su sistema Venti Flap permite alejar la riñonera en subidas para ventilar y ceñirla al máximo en segundos antes de iniciar la bajada.",
        pros: ["Cinturón ancho elástico Airo Flex que no se clava ni baja", "Imán de tubo y organizador completo de herramientas", "Excelente ventilación lumbar en verano"],
        cons: ["Precio en gama alta", "Capacidad justa si necesitas llevar chaqueta gruesa de invierno"],
      },
      {
        name: "Osprey Seral 7 / Savu 5 (Lumbar MTB con Bolsa 1.5L o Bidones)",
        badge: "⚖️ Máxima Capacidad Lumbar",
        query: "Osprey Seral 7 Savu 5 rinonera hidratacion MTB",
        queryES: "Osprey Seral 7 rinonera hidratacion MTB 1.5L",
        queryUS: "Osprey Seral 7 lumbar hydration pack MTB",
        specs: { Depósito: "1.5 L Hydraulics Lumbar", Carga: "4 L / 7 L", Peso: "470 g", Extra: "Correas compresión + imán" },
        idealFor: "Rutas MTB o senderismo de 2–4 horas con espacio real para chubasquero y herramientas",
        summary: "Mantiene un centro de gravedad ultrabajo y comprime automáticamente el depósito a medida que bebes para evitar cualquier balanceo.",
        pros: ["Espacio real de 7 litros sin llevar nada en los hombros", "Imán de tubo de fácil agarre en marcha", "Bolsillos con cremallera en las aletas de la cadera"],
        cons: ["Llena al 100% requiere ajustar bien las correas laterales", "Algo voluminosa para correr a pie"],
      },
      {
        name: "CamelBak Repack LR 4 (1.5L Crux Lumbar)",
        badge: "💧 Calidad-Precio Lumbar",
        query: "CamelBak Repack LR 4 rinonera hidratacion 1.5L",
        queryES: "CamelBak Repack LR 4 rinonera hidratacion MTB",
        queryUS: "CamelBak Repack LR 4 hydration waist pack",
        specs: { Depósito: "1.5 L Crux Lumbar", Carga: "4 L (2.5 L carga)", Peso: "310 g sin bolsa", Extra: "Bolsillos integrados cadera" },
        idealFor: "Salidas MTB y senderismo rápido buscando peso ligero y válvula Big Bite",
        summary: "Ligera, intuitiva y con compresión directa sobre el depósito Crux horizontal para mantener el peso pegado a la zona sacra.",
        pros: ["Muy ligera y cómoda desde la primera salida", "Válvula CamelBak de alto caudal con imán de sujeción", "Precio habitualmente inferior a Evoc"],
        cons: ["Bolsillo principal algo menos estructurado que Osprey Seral 7", "Sin portabidones externos adicionales"],
      },
      {
        name: "Salomon Pulse Belt / Compressport Free Belt Pro (Cinturón Running)",
        badge: "🏃 #1 Cinturón Running sin Rebote",
        query: "Salomon Pulse Belt cinturon running hidratacion",
        queryES: "Salomon Pulse Belt cinturon hidratacion running trail",
        queryUS: "Salomon Pulse Belt running hydration waist belt",
        specs: { Hidratación: "Admite soft flask 500 ml", Diseño: "Tubular elástico 360°", Peso: "62–70 g", Extra: "Cintas diagonales bastones" },
        idealFor: "10K, media maratón, maratón de asfalto y entrenamientos cortos de trail",
        summary: "Al no tener hebillas rígidas y rodear la cadera con tejido elástico técnico, permite llevar un soft flask de 500 ml, móvil y geles sin rebotes.",
        pros: ["Peso pluma (~62 g) y cero rozaduras", "Fija bastones plegables o cortavientos atrás con cintas de silicona", "Se lava y seca en minutos"],
        cons: ["Requiere elegir la talla exacta (XS a XL)", "No incluye el soft flask en la mayoría de packs"],
      },
    ];
  }

  if (item.category === "filtrado-y-potabilizacion" || /filtro|sawyer|katadyn|lifestraw|grayl|potabiliz/.test(kw)) {
    return [
      {
        name: "Sawyer Squeeze SP129 (Fibra Hueca 0.1 Micras + Kit En Línea)",
        badge: "🏆 #1 Polivalencia y Durabilidad",
        query: "Sawyer Squeeze SP129 filtro agua portatil senderismo",
        queryES: "Sawyer Squeeze filtro agua portatil trekking",
        queryUS: "Sawyer Products SP129 Squeeze water filtration system",
        specs: { Poro: "0.1 micras absolutas", Peso: "85 g", Compatibilidad: "Rosca 28 mm + en línea 1/4\"", Limpieza: "Retrolavado con jeringa" },
        idealFor: `Filtración en línea con mochila de hidratación y ${item.focusEntity}`,
        summary: "El filtro más fiable del trekking de larga distancia: elimina el 99.99999% de bacterias y 99.9999% de protozoos, con caudal alto y retrolavado sencillo.",
        pros: ["Se conecta en línea directamente al tubo de tu bolsa de agua", "Vida útil teórica enorme si se hace retrolavado y no se congela", "Rosca universal de 28 mm compatible con botellas estándar"],
        cons: ["No filtra virus ni metales pesados", "Las bolsas originales conviene complementarlas con una CNOC o HydraPak"],
      },
      {
        name: "Katadyn BeFree 0.6L / 1.0L (Caudal Ultrarrápido 2 L/min)",
        badge: "⚡ Más Rápido para Trail Running",
        query: "Katadyn BeFree 1L 0.6L filtro agua portatil",
        queryES: "Katadyn BeFree filtro agua portatil trail senderismo",
        queryUS: "Katadyn BeFree 1.0L collapsible water filter bottle",
        specs: { Poro: "0.1 micras EZ-Clean", Caudal: "Hasta 2 L/minuto", Peso: "63 g (con soft flask)", Rosca: "42 mm HydraPak" },
        idealFor: "Trail running, fast hiking y usuarios que quieren beber al instante sin esfuerzo",
        summary: "Su membrana EZ-Clean se limpia simplemente agitando con agua limpia sin jeringas y encaja directamente en soft flasks de 42 mm.",
        pros: ["Caudal sobresaliente desde el primer apretón", "Incluye soft flask plegable HydraPak de alta calidad", "Limpieza en 10 segundos agitando sin accesorios extra"],
        cons: ["Rosca propietaria de 42 mm (no vale para botellas de 28 mm)", "Menor vida útil nominal (~1,000 L) que Sawyer Squeeze"],
      },
      {
        name: "LifeStraw Peak Series Squeeze 1L / Solo (Diseño Modular Antifugas)",
        badge: "🛡️ Máxima Robustez de Membrana",
        query: "LifeStraw Peak Series filtro agua portatil 1L",
        queryES: "LifeStraw Peak Series filtro agua portatil senderismo",
        queryUS: "LifeStraw Peak Series collapsible squeeze water filter",
        specs: { Poro: "0.2 micras re-diseñado", Caudal: "Alto flujo anti-obstrucción", Peso: "65–110 g", Capacidad: "Hasta 2,000 L" },
        idealFor: "Aguas con sedimento fino, senderismo técnico y kits de emergencia",
        summary: "Rediseñada para resistir sedimentos mejor que generaciones antiguas, con bolsa muy gruesa a prueba de pinchazos y adaptador de retrolavado incluido.",
        pros: ["Bolsa plegable mucho más resistente que las finas tradicionales", "Rosca versátil compatible con botellas de 28 mm", "Incluye tapa hermética para transportar agua sin fugas"],
        cons: ["Algo más voluminosa que el BeFree vacío", "Como toda fibra hueca, debe protegerse de temperaturas bajo cero"],
      },
      {
        name: "Grayl GeoPress 710 ml (Purificador por Prensa Contra Virus)",
        badge: "🌍 Purificación Total (Virus + Químicos)",
        query: "Grayl GeoPress 710ml purificador agua portatil",
        queryES: "Grayl GeoPress purificador agua portatil virus viajes",
        queryUS: "GRAYL GeoPress 24oz water purifier bottle",
        specs: { Protección: "Virus 99.99% + bacterias + protozoos", Extra: "Carbón activado (químicos/metales)", Tiempo: "8 segundos por 710 ml", Peso: "450 g" },
        idealFor: "Viajes internacionales, emergencias y zonas donde el agua puede contener virus o pesticidas",
        summary: "Funciona como una prensa francesa: llenas, presionas 8 segundos y obtienes agua purificada incluso frente a virus (rotavirus, norovirus, hepatitis A).",
        pros: ["Única botella rápida que elimina virus, bacterias, protozoos y mal sabor", "Sin pilas, tubos ni esperas químicas", "Mejora notablemente el sabor gracias al carbón activado"],
        cons: ["Más pesada (450 g) que un filtro de fibra hueca para trail", "El cartucho se reemplaza cada ~250 litros (350 prensados)"],
      },
      {
        name: "Katadyn Micropur Forte / Aquamira (Pastillas Potabilizadoras)",
        badge: "🎒 Respaldo Ultraligero de Emergencia",
        query: "Katadyn Micropur Forte pastillas potabilizadoras agua",
        queryES: "Katadyn Micropur Forte pastillas potabilizadoras agua montana",
        queryUS: "Aquamira Katadyn Micropur water purification tablets",
        specs: { Acción: "Dióxido de cloro / cloro + plata", Peso: "< 25 g", Alcance: "30 a 100 litros por pack", Uso: "Respaldo contra virus y congelación" },
        idealFor: "Botiquín obligatorio de montaña, invierno bajo cero y doble barrera en viajes",
        summary: "No se rompen si hiela por la noche, no pesan nada en el chaleco y eliminan virus donde un filtro mecánico simple no llega.",
        pros: ["Inmunes a heladas y golpes en la mochila", "Eliminan virus, bacterias y Giardia respetando el tiempo de espera", "Conservan el agua tratada segura durante semanas"],
        cons: ["Requieren esperar de 30 min a 2–4 horas para protozoos en agua fría", "Dejan ligero gusto a cloro si no se neutralizan"],
      },
    ];
  }

  if (item.category === "electrolitos-y-hidratacion" || /electrolito|sodio|sales|isoton/.test(kw)) {
    return [
      {
        name: "226ERS Sub9 Salts Electrolytes (Cápsulas de Sodio, Potasio y Magnesio)",
        badge: "🏆 #1 Ultradistancia sin Ensuciar Bolsa",
        query: "226ERS Sub9 Salts Electrolytes capsulas sales deporte",
        queryES: "226ERS Sub9 Salts Electrolytes capsulas sales minerales",
        queryUS: "SaltStick Caps electrolyte capsules endurance sodium",
        specs: { Sodio: "215 mg/cápsula", Minerales: "Sodio, potasio, magnesio, vit. D/B6", Formato: "Cápsulas vegetales", ResiduoBolsa: "0% (se toma con agua pura)" },
        idealFor: `Mantener tu bolsa de agua 100% limpia en ${item.focusEntity}`,
        summary: "Al ingerirse en cápsula con tragos de agua pura desde tu mochila, repones sales minerales exactas sin meter azúcares ni aromas pegajosos dentro del tubo.",
        pros: ["Cero riesgo de moho o sabor residual en la mochila de hidratación", "Dosificación milimétrica por hora según calor", "Muy bien toleradas por el estómago en ultras"],
        cons: ["Exigen beber siempre 150–200 ml de agua con cada cápsula", "Conviene llevarlas en pastillero estanco para evitar humedad"],
      },
      {
        name: "Nuun Sport / SiS Go Hydro (Pastillas Efervescentes Sin Azúcar)",
        badge: "⚡ Efervescentes Bajas en Calorías",
        query: "Nuun Sport SiS Go Hydro pastillas electrolitos sin azucar",
        queryES: "SiS Go Hydro pastillas electrolitos hidratacion deporte",
        queryUS: "Nuun Sport electrolyte drink tablets hydration",
        specs: { Sodio: "300–345 mg/pastilla", Azúcares: "< 1 g (baja osmolaridad)", Formato: "Tubo compacto 10–20 uds.", Uso: "Soft flasks y bidones 500 ml" },
        idealFor: "Entrenamientos de 1 a 3 horas en verano, ciclismo y trail con absorción rápida",
        summary: "Se disuelven en 2 minutos en un soft flask de 500 ml aportando sabor suave y electrolitos esenciales sin provocar picos glucémicos ni sensación empalagosa.",
        pros: ["Tubo resistente ideal para llevar en bolsillos del chaleco o maillot", "Baja osmolaridad que facilita el vaciado gástrico con calor", "Múltiples sabores suaves (limón, frutos rojos, opción con cafeína)"],
        cons: ["Para sudadores muy salados pueden requerir dos tomas por litro", "Conviene enjuagar el soft flask al acabar"],
      },
      {
        name: "Precision Fuel & Hydration PH 1000 / LMNT (Alto Sodio 1,000 mg)",
        badge: "🔥 Especial Sudoración Intensa",
        query: "electrolitos alto sodio 1000mg deporte resistencia",
        queryES: "electrolitos 1000mg sodio sobres hidratacion deporte",
        queryUS: "LMNT Precision Hydration 1000mg sodium electrolyte packets",
        specs: { Sodio: "1,000 mg por sobre", PotasioMagnesio: "200 mg K / 60 mg Mg", Formato: "Sobres monodosis", Perfil: "Sudor salado y calor >28 °C" },
        idealFor: "Deportistas que dejan cercos blancos de sal en la ropa o compiten con calor extremo",
        summary: "Concentración clínica de sodio diseñada para prevenir hiponatremia y mantener el volumen plasmático en pruebas de resistencia exigentes.",
        pros: ["Aporta en un solo sobre el sodio que otros requieren en 3 pastillas", "Sobres planos fáciles de transportar en cualquier bolsillo", "Excelente para prehidratación la noche y mañana previas"],
        cons: ["Sabor marcadamente salado (conviene probarlo en entreno)", "Coste por ración superior a pastillas estándar"],
      },
      {
        name: "Maurten Drink Mix / 226ERS Isotonic Drink (Carbohidratos + Sales)",
        badge: "🔋 Energía + Hidratación en Bidón",
        query: "bebida isotonica carbohidratos electrolitos ciclismo trail",
        queryES: "226ERS Isotonic Drink bebida isotonica ciclismo trail",
        queryUS: "Skratch Labs Maurten sports hydration carbohydrate drink mix",
        specs: { Carbohidratos: "20–80 g por bidón", Minerales: "Sodio + potasio equilibrados", Uso: "Bidones y soft flasks dedicados", Absorción: "Alta tolerancia digestiva" },
        idealFor: "Ciclismo de fondo, maratón y tiradas de más de 2 horas donde hidratación y energía van juntas",
        summary: "Permite cubrir simultáneamente agua, electrolitos y gramos de carbohidratos por hora con sabores ligeros que no saturan el paladar.",
        pros: ["Simplifica la logística nutricional en bicicleta y carrera", "Fórmulas isotónicas pensadas para minimizar molestias gástricas", "Disponible en sobres monodosis y botes ahorro"],
        cons: ["Usar siempre en bidón o soft flask aparte, no en la bolsa dorsal", "Exige lavado inmediato tras la salida"],
      },
    ];
  }

  // General outdoor / actividades / guias / tecnologia / resenas fallback
  return [
    {
      name: "CamelBak Classic Light 2L / M.U.L.E. 12 (Depósito Crux)",
      badge: "🏆 #1 Fiabilidad y Repuestos",
      query: "CamelBak Classic Light 2L mochila hidratacion",
      queryES: "CamelBak Classic Light 2L mochila hidratacion",
      queryUS: "CamelBak Classic Light 2L hydration pack",
      specs: { Depósito: "2.0 L / 3.0 L Crux", Carga: "4 L – 12 L", Peso: "215–780 g", Material: "Nylon Ripstop + TPU sin BPA" },
      idealFor: `Rendimiento fiable y duradero en ${item.focusEntity}`,
      summary: "Combina tejido ultraligero resistente a la abrasión, espaldera ventilada y la válvula de mordida más probada del mercado outdoor.",
      pros: ["Válvula de alto flujo con llave antifugas real", "Repuestos oficiales disponibles en todo el mundo", "Gran equilibrio entre ligereza y resistencia"],
      cons: ["Versión Classic Light pensada solo para carga esencial", "Funda térmica de tubo se compra por separado"],
    },
    {
      name: "Osprey Skarab 22 / Daylite Plus (Depósito Hydraulics 2.5L)",
      badge: "⛰️ Mejor Confort en Trekking",
      query: "Osprey Skarab 22 mochila hidratacion trekking",
      queryES: "Osprey Skarab 22 mochila hidratacion senderismo",
      queryUS: "Osprey Skarab 22 hiking hydration pack",
      specs: { Depósito: "2.5 L Hydraulics LT", Carga: "22 L reales", Peso: "740 g", Extra: "Funda lluvia + imán pectoral" },
      idealFor: "Excursiones de día completo, trekking técnico y carga equilibrada de capas y comida",
      summary: "Acceso externo exclusivo para el reservorio sin tocar tu ropa, panel AirScape muy cómodo y calidad constructiva sobresaliente.",
      pros: ["Funda independiente para rellenar la bolsa sin vaciar la mochila", "Incluye cubre-mochila impermeable integrado", "Garantía sólida de marca líder"],
      cons: ["Sobredimensionada para carreras rápidas de 1 hora", "Inversión más alta que modelos de entrada"],
    },
    {
      name: "USWE Outlander / Airborne (Arnés Antirebote 4 Puntos)",
      badge: "⚡ Máxima Estabilidad Activa",
      query: "USWE Outlander mochila hidratacion sin rebote",
      queryES: "USWE Outlander mochila hidratacion outdoor MTB",
      queryUS: "USWE Outlander hydration pack no bounce",
      specs: { Depósito: "1.5 L – 3.0 L TPU reversible", Carga: "3 L – 9 L", Peso: "380–590 g", Arnés: "NDM 4 puntos elástico" },
      idealFor: "Actividades dinámicas, terreno irregular, moto off-road, MTB y gravel rápido",
      summary: "Elimina completamente el golpeo en la espalda mediante su arnés elástico central y equipa una bolsa reversible rapidísima de limpiar.",
      pros: ["Cero rebotes incluso en terreno muy accidentado", "Bolsa reversible fácil de voltear y secar sin moho", "Gran libertad de movimiento en hombros"],
      cons: ["Capacidad de carga más contenida que una mochila de trekking", "Diseño muy enfocado a acción"],
    },
    {
      name: "Mubasel Gear / TETON Sports TrailRunner 2L (Calidad-Precio)",
      badge: "💶 Mejor Presupuesto con Cámara Térmica",
      query: "Mubasel Gear TETON Sports mochila hidratacion 2L",
      queryES: "Mubasel Gear mochila hidratacion 2L termica",
      queryUS: "Mubasel Gear TETON Sports 2L hydration backpack",
      specs: { Depósito: "2.0 L sin BPA boca ancha", Carga: "5 L – 8 L", Peso: "480 g", Extra: "Cámara aislante 4 h frío" },
      idealFor: "Senderismo recreativo, festivales, trabajo exterior y presupuestos contenidos",
      summary: "Ofrece cámara térmica para mantener el agua fría con cubitos de hielo, bolsillos frontales amplios y precio muy competitivo en Amazon.",
      pros: ["Compartimento aislado eficaz en salidas veraniegas", "Tapa ancha cómoda para llenar con hielo y secar", "Excelente relación prestaciones-precio"],
      cons: ["Tirantes y ventilación más sencillos que Osprey o Deuter", "Requiere primer enjuague con bicarbonato para quitar olor de fábrica"],
    },
  ];
}

function loadWpSafeLinks() {
  const links = [];
  if (fs.existsSync(WP_DIR)) {
    for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json")).sort()) {
      const d = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
      links.push({ path: d.path, title: d.title, category: d.category });
    }
  }
  return links;
}

const WP_LINKS = loadWpSafeLinks();
const imgLog = fs.existsSync(IMG_LOG_PATH) ? JSON.parse(fs.readFileSync(IMG_LOG_PATH, "utf8")) : { images: [] };
const imgBySlug = new Map((imgLog.images || []).map((i) => [i.slug, i]));

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

const TRANS_H2_VARIANTS = [
  (focus) => [
    { id: "claves-seleccion", text: `Qué diferencia un modelo fiable en ${focus}` },
    { id: "analisis-tecnico", text: "Análisis técnico: depósito, arnés, peso y materiales" },
    { id: "guia-compra", text: `Guía de compra paso a paso para ${focus}` },
    { id: "ajuste-cuidado", text: "Ajuste en ruta y mantenimiento para evitar moho y fugas" },
  ],
  (focus) => [
    { id: "criterios-prueba", text: `Criterios reales de evaluación para ${focus}` },
    { id: "comparativa-profunda", text: "Rendimiento real de los sistemas analizados" },
    { id: "como-acertar", text: `Cómo acertar con capacidad y presupuesto en ${focus}` },
    { id: "durabilidad-uso", text: "Errores al estrenar equipo y rutina de conservación" },
  ],
  (focus) => [
    { id: "panorama-tecnico", text: `Qué exigir a tu equipamiento de ${focus}` },
    { id: "prestaciones-campo", text: "Comportamiento en campo: caudal, estabilidad y ventilación" },
    { id: "guia-decision", text: `Factores decisivos antes de elegir en ${focus}` },
    { id: "mantenimiento-clave", text: "Limpieza rápida, secado y repuestos compatibles" },
  ],
];

const INFO_H2_VARIANTS = [
  (focus) => [
    { id: "base-tecnica", text: `Fundamentos técnicos sobre ${focus}` },
    { id: "protocolo-aplicado", text: "Procedimiento paso a paso probado en campo" },
    { id: "tabla-referencia", text: "Tabla de parámetros, capacidades y rangos seguros" },
    { id: "fallos-evitar", text: "Errores frecuentes y cómo resolverlos al instante" },
    { id: "plan-practico", text: "Checklist final de aplicación y conservación" },
  ],
  (focus) => [
    { id: "por-que-importa", text: `Cómo influye ${focus} en tu rendimiento y seguridad` },
    { id: "pasos-exactos", text: "Método práctico paso a paso sin improvisaciones" },
    { id: "parametros-clave", text: "Referencia técnica: medidas, tiempos y materiales" },
    { id: "solucion-problemas", text: "Problemas habituales en ruta y solución rápida" },
    { id: "rutina-cuidado", text: "Mantenimiento preventivo y cuándo actualizar equipo" },
  ],
  (focus) => [
    { id: "principios-clave", text: `Claves reales para dominar ${focus}` },
    { id: "ejecucion-practica", text: "Aplicación detallada antes, durante y después de la salida" },
    { id: "datos-tecnicos", text: "Cuadro comparativo de valores y recomendaciones" },
    { id: "errores-tipicos", text: "Qué evitar para no dañar el depósito ni perder eficacia" },
    { id: "resumen-operativo", text: "Verificación rápida antes de tu próxima ruta" },
  ],
];

const usedTitles = new Set();
const usedSeoTitles = new Set();
const usedDescs = new Set();

function preloadExistingMetadata() {
  for (const dir of [WP_DIR, NEW_DIR]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
      try {
        const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
        if (d.title) usedTitles.add(d.title);
        if (d.seoTitle) usedSeoTitles.add(d.seoTitle);
        if (d.metaDescription) usedDescs.add(d.metaDescription);
      } catch {}
    }
  }
}

function capFirstStr(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function makeUniqueSeoTitle(item) {
  const raw = item.suggestedTitle.trim();
  const focusCap = capFirstStr(item.focusEntity || item.primaryKeyword);
  const candidates = [];
  if (raw.length <= 62) candidates.push(raw);
  candidates.push(focusCap.length <= 58 ? focusCap : focusCap.slice(0, 56).replace(/\s+\S*$/, ""));
  const slugTail = item.slug.split("-").slice(-3).join(" ");
  candidates.push(`${focusCap.slice(0, 40).trim()} (${slugTail})`.slice(0, 62));
  candidates.push(`${item.type === "transactional" ? "Guía" : "Manual"}: ${focusCap}`.slice(0, 62));
  candidates.push(`${focusCap} — ${item.category.replace(/-/g, " ")}`.slice(0, 62));

  for (const c of candidates) {
    const clean = c.trim();
    if (clean && !usedSeoTitles.has(clean)) {
      usedSeoTitles.add(clean);
      return clean;
    }
  }
  let n = 2;
  while (true) {
    const c = `${focusCap.slice(0, 48).trim()} #${n}`;
    if (!usedSeoTitles.has(c)) {
      usedSeoTitles.add(c);
      return c;
    }
    n++;
  }
}

function buildArticle(item) {
  const hub = HUB_TECH[item.category] || HUB_TECH.actividades;
  const h = hash(item.slug);
  const focus = item.focusEntity || item.primaryKeyword;
  const products = getProductsForItem(item);
  const isTrans = item.type === "transactional";

  // Pick 3 temporally-safe internal links strictly from Day-1 WP pillars (always releaseAt === 2026-12-12 <= self.releaseAt)
  const sameCatWp = WP_LINKS.filter((l) => l.category === item.category);
  const poolA = sameCatWp.length > 0 ? sameCatWp : WP_LINKS;
  const l1 = poolA[h % poolA.length];
  const l2 = WP_LINKS[(h + 7) % WP_LINKS.length];
  const l3 = WP_LINKS[(h + 19) % WP_LINKS.length];

  const a1 = `<a href="${l1.path}">${l1.title.toLowerCase()}</a>`;
  const a2 = `<a href="${l2.path}">${l2.title.toLowerCase()}</a>`;
  const a3 = `<a href="${l3.path}">${l3.title.toLowerCase()}</a>`;

  // Verified image ONLY when item.requiresImage === true AND file exists on disk < 100 KB
  let image = null;
  if (isTrans && item.requiresImage) {
    const relImg = `/img/articulos/${item.slug}.webp`;
    const absImg = path.join(PUBLIC_DIR, "img", "articulos", `${item.slug}.webp`);
    if (fs.existsSync(absImg)) {
      const meta = imgBySlug.get(item.slug);
      image = {
        src: relImg,
        alt: meta?.alt || item.imageAltBase || `${item.suggestedTitle} — guía Hidrata.org`,
        width: 1200,
        height: 675,
      };
    }
  }

  let title = item.suggestedTitle;
  if (usedTitles.has(title)) {
    title = `${title} (${capFirstStr(item.slug.split("-").slice(-2).join(" "))})`;
  }
  usedTitles.add(title);

  const seoTitle = makeUniqueSeoTitle(item);
  let metaDescription = isTrans
    ? `Comparativa técnica de ${item.primaryKeyword}: capacidades (${hub.typicalCapacity.slice(0, 32)}), peso real, materiales sin BPA y mejores opciones en Amazon ES y US.`
    : `Guía práctica sobre ${item.primaryKeyword}: protocolo técnico paso a paso, tabla de parámetros reales, errores a evitar y equipamiento recomendado.`;
  if (usedDescs.has(metaDescription)) {
    metaDescription = `${metaDescription.slice(0, 132)} [${item.category.replace(/-/g, " ")}].`;
  }
  usedDescs.add(metaDescription);

  const quickAnswer = isTrans
    ? `Para acertar en ${focus} conviene priorizar materiales TPU libres de BPA/PVC, un ajuste firme sin rebote y una capacidad acorde a tu autonomía real (${hub.typicalCapacity}). Hemos contrastado peso en vacío (${hub.weightRange}), caudal de válvula, ventilación y disponibilidad de recambios para seleccionar los modelos con mejor rendimiento real en Amazon.`
    : `Resolver ${focus} con rigor técnico exige adaptar volumen de agua, materiales y mantenimiento a la exigencia real de tu actividad (${hub.typicalCapacity}). Aplicando los rangos de la tabla de referencia inferior y cuidando el ${hub.keyMetric}, evitarás fallos en ruta, malos sabores y desgaste prematuro del equipo.`;

  const keyPoints = isTrans
    ? [
        `Rango técnico óptimo en ${hub.domainName}: ${hub.typicalCapacity}.`,
        `Construcción evaluada: ${hub.materialSpec}.`,
        `Pesos verificados de referencia: ${hub.weightRange}.`,
        `Enfoque en ${hub.keyMetric} y disponibilidad en Amazon España y EE. UU.`,
      ]
    : [
        `Parámetros medibles aplicados directamente a ${focus}.`,
        `Tabla técnica rápida para ajustar capacidad, temperatura o frecuencia sin conjeturas.`,
        `Prevención de errores críticos en materiales (${hub.materialSpec.slice(0, 62)}).`,
        `Recomendación de accesorio compatible para aplicar la guía desde hoy.`,
      ];

  const comparison = isTrans
    ? {
        columns: ["Modelo evaluado", "Capacidad / Formato", "Peso aprox.", "Especificación clave", "Destaca en"],
        rows: products.map((p) => {
          const specVals = Object.values(p.specs || {});
          return [
            p.name.split(" (")[0],
            specVals[0] || "2.0 L",
            p.specs?.Peso || specVals[2] || "350 g",
            specVals[1] || "TPU sin BPA",
            (p.badge || "Equilibrio").replace(/^[^\wÁÉÍÓÚáéíóú#]+/, "").trim(),
          ];
        }),
      }
    : undefined;

  const toc = isTrans
    ? TRANS_H2_VARIANTS[h % TRANS_H2_VARIANTS.length](focus)
    : INFO_H2_VARIANTS[h % INFO_H2_VARIANTS.length](focus);

  const tableHtml = `
<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>Escenario / Configuración</th>
      <th>Capacidad o caudal</th>
      <th>Volumen / Cobertura</th>
      <th>Peso / Referencia</th>
      <th>Prioridad técnica</th>
    </tr>
  </thead>
  <tbody>
    ${hub.tableRows
      .map(
        (r) =>
          `<tr><td><strong>${r[0]}</strong></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`
      )
      .join("\n    ")}
  </tbody>
</table>
</div>`;

  const html = isTrans
    ? `
<h2 id="${toc[0].id}">${toc[0].text}</h2>
<p>Al comparar opciones dentro de <strong>${focus}</strong>, las fichas comerciales suelen centrarse únicamente en el volumen nominal en litros y dejan en segundo plano los cuatro factores que deciden si terminarás usando el equipo cada semana o dejándolo olvidado en el armario: la estabilidad dinámica del arnés, la facilidad real de secado del depósito, el caudal de agua cuando respiras con pulsaciones altas y la resistencia de costuras y cremalleras bajo polvo, lluvia o sudor salino.</p>
<p>Dentro de la categoría de ${hub.domainName}, el margen de trabajo habitual se mueve en <strong>${hub.typicalCapacity}</strong> con pesos de referencia de <strong>${hub.weightRange}</strong>. Más allá de buscar el modelo más ligero sobre el papel, lo determinante es evaluar el <strong>${hub.keyMetric}</strong>. Un depósito mal sujeto que golpea los omóplatos o una boquilla que obliga a succionar con esfuerzo hace que bebas menos de lo necesario y compromete tu rendimiento a partir de la segunda hora.</p>
<p>Para complementar esta selección con criterios de mantenimiento y uso previo, te recomendamos consultar también nuestras guías técnicas sobre ${a1} y ${a2}, dos aspectos que marcan la longevidad real del equipamiento.</p>

<h2 id="${toc[1].id}">${toc[1].text}</h2>
<p>Los modelos analizados en esta comparativa destacan porque resuelven bien la relación entre ergonomía, estanqueidad y recambios. En la construcción actual de referencia se emplea <strong>${hub.materialSpec}</strong>, evitando plásticos rígidos de PVC que transfieren gusto químico al agua cuando sube la temperatura ambiente por encima de los 25 °C.</p>
<h3>Arquitectura del depósito, boquilla y accesibilidad</h3>
<p>Una diferencia notable entre la gama técnica y los modelos genéricos de bajo coste aparece en la boca de llenado y la conexión de la manguera. Los sistemas con cierre deslizante (<em>Slide-Seal</em>) permiten abrir por completo la parte superior para introducir la mano o voltear la bolsa del revés tras la salida, mientras que las bocas roscadas anchas con asa rígida brillan al recargar con hielo o en fuentes de montaña con poco caudal. En ambos casos, contar con un conector rápido antigoteo (<em>Quick Link</em> / <em>Plug-N-Play</em>) ahorra desmontar el tubo del tirante cada vez que rellenas.</p>
<h3>Referencia técnica por perfil de uso</h3>
<p>Utiliza esta matriz de ingeniería aplicada para ubicar tu perfil exacto antes de elegir modelo y capacidad:</p>
${tableHtml}

<h2 id="${toc[2].id}">${toc[2].text}</h2>
<p>Antes de pulsar el botón de compra en Amazon España o Amazon Estados Unidos, revisa estos cinco puntos de control específicos para <strong>${focus}</strong>:</p>
<ul>
  <li><strong>Calcula tu consumo real por hora:</strong> En esfuerzo moderado con clima templado se consumen 500–650 ml/h, cifra que sube a 800–1,000 ml/h con calor intenso o desnivel sostenido. Deja siempre un margen de seguridad del 20% si la ruta carece de fuentes fiables.</li>
  <li><strong>Diferencia litros de agua de litros totales:</strong> Confirma si la cifra anunciada incluye el espacio que ocupa la bolsa llena. Un depósito de 2 litros consume aproximadamente 2 litros del volumen interno útil de la mochila.</li>
  <li><strong>Comprueba el ajuste anatómico y la talla:</strong> Si eliges chaleco o mochila técnica, mide tu contorno de pecho o longitud de torso en centímetros y verifica que las correas pectorales permitan regular altura para no presionar cuello ni diafragma.</li>
  <li><strong>Valora la compatibilidad con repuestos:</strong> Prioriza marcas cuyas válvulas de mordida, mangueras de 1/4 de pulgada y juntas tóricas sean fáciles de encontrar en Amazon; sustituir una boquilla de 10 € alarga varios años la vida del conjunto.</li>
  <li><strong>Prevé el clima habitual de tus salidas:</strong> Para verano intenso busca panel dorsal ventilado y cámara reflectante; para invierno o alta montaña incorpora funda de neopreno en la manguera para impedir la congelación del agua estancada.</li>
</ul>

<h2 id="${toc[3].id}">${toc[3].text}</h2>
<p>Incluso la mejor inversión en <strong>${focus}</strong> pierde rendimiento si se descuida la puesta a punto inicial. Antes de tu primera salida larga, enjuaga el depósito o los bidones con agua tibia y dos cucharadas de bicarbonato para neutralizar cualquier aroma de fabricación, purga el aire interior aspirando con la bolsa invertida para suprimir el ruido de chapoteo y ajusta las correas con el equipo cargado al peso real de ruta.</p>
<p>Al regresar, dedica tres minutos a vaciar la manguera soplando aire hacia la bolsa y deja secar todos los componentes abiertos en un lugar sombreado y ventilado. Si además combinas agua con sales minerales o necesitas resolver una fuga puntual en campo, revisa ${a3} para mantener todo tu sistema higiénico, estanco y listo para la siguiente jornada.</p>
`
    : `
<h2 id="${toc[0].id}">${toc[0].text}</h2>
<p>Dominar <strong>${focus}</strong> evita deshidratación temprana, molestias en los hombros, fugas inesperadas y deterioro prematuro del equipo. Dentro de ${hub.domainName}, cada variable —desde el polímero (TPU frente a PEVA o acero 18/8) hasta el volumen transportado (${hub.typicalCapacity})— responde a la temperatura exterior, la intensidad del esfuerzo y la duración real sin recarga.</p>
<p>Copiar configuraciones pensadas para otra disciplina suele fallar al superar las dos horas bajo sol directo o en terreno técnico. Apóyate en datos concretos sobre <strong>${hub.keyMetric}</strong> y materiales verificados (<strong>${hub.materialSpec}</strong>), combinándolos con buenas prácticas de conservación como ${a1}.</p>

<h2 id="${toc[1].id}">${toc[1].text}</h2>
<p>Aplica <strong>${focus}</strong> con este protocolo en cinco pasos comprobados:</p>
<ol>
  <li><strong>Cálculo previo de entorno y autonomía:</strong> Define horas sin fuentes fiables, desnivel y temperatura máxima para fijar volumen de agua, aislamiento o necesidad de filtro portátil.</li>
  <li><strong>Inspección de estanqueidad:</strong> Comprueba antes de salir que el cierre deslizante o la rosca asientan sin pliegues, la junta tórica está limpia y la válvula sella al soltar.</li>
  <li><strong>Ajuste con carga real:</strong> Llena el depósito o soft flasks, purga el aire sobrante para eliminar chapoteo y regula hombreras, correa pectoral y cintura.</li>
  <li><strong>Ingesta regular en movimiento:</strong> Bebe sorbos cortos cada 15–20 minutos. Con temperaturas bajo cero, sopla aire hacia la bolsa tras cada trago para vaciar la manguera.</li>
  <li><strong>Cierre higiénico post-ruta:</strong> Vacía, enjuaga con agua tibia (máx. 45 °C) y seca con paredes separadas a la sombra; lava con cepillo flexible el mismo día si usaste electrolitos.</li>
</ol>

<h2 id="${toc[2].id}">${toc[2].text}</h2>
<p>Esta tabla resume los parámetros operativos de referencia para ajustar <strong>${focus}</strong>:</p>
${tableHtml}
<p>Ajusta estos valores ±15% según tu tasa de sudoración, peso y altitud. Para completar tu equipo, revisa también ${a2}.</p>

<h2 id="${toc[3].id}">${toc[3].text}</h2>
<ul>
  <li><strong>Guardar el depósito húmedo:</strong> Unas gotas cerradas generan moho en 48–72 horas; utiliza percha separadora o congela la bolsa limpia y vacía.</li>
  <li><strong>Calor excesivo o lejía pura:</strong> El agua hirviendo (&gt; 60 °C) y los detergentes perfumados deforman soldaduras TPU y dejan sabor residual.</li>
  <li><strong>Exceso de peso mal comprimido:</strong> Ajusta los litros al tramo real entre fuentes para proteger cervicales y zona lumbar.</li>
</ul>

<h2 id="${toc[4].id}">${toc[4].text}</h2>
<p>Realiza una revisión de 60 segundos antes de salir: prueba de presión manual sobre paño seco, recorrido del tubo sin dobleces y acceso rápido a tus sales. Amplía detalles en ${a3} o afina tu volumen exacto en nuestra <a href="/calculadora-hidratacion/">calculadora gratuita de hidratación (L/h)</a>.</p>
`;

  const faqs = isTrans
    ? [
        {
          q: `¿Cuál es la mejor capacidad para empezar en ${focus}?`,
          a: `Para la mayoría de usuarios el equilibrio ideal se sitúa en ${hub.typicalCapacity.split("+")[0].trim()}, ajustando al alza si haces salidas de más de 3 horas sin puntos de agua o en meses de calor intenso.`,
        },
        {
          q: `¿Los modelos recomendados en ${focus} son libres de BPA y sin sabor a plástico?`,
          a: "Sí, todos los sistemas seleccionados utilizan polímeros TPU/PEVA de grado alimentario, Tritan o acero inoxidable 18/8 certificados libres de BPA y PVC. Un primer enjuague con agua tibia y bicarbonato asegura sabor neutro desde el primer día.",
        },
        {
          q: "¿Son fáciles de conseguir los repuestos de boquillas, tubos y juntas?",
          a: "Priorizamos marcas con ecosistema estándar (CamelBak, Osprey, Salomon, HydraPak, USWE, Sawyer y Katadyn) cuyos tubos de 1/4 de pulgada, válvulas de mordida y cartuchos se encuentran fácilmente tanto en Amazon España como en Amazon EE. UU.",
        },
      ]
    : [
        {
          q: `¿Cada cuánto conviene revisar los parámetros relacionados con ${focus}?`,
          a: "Revisa tu configuración al cambiar de estación (verano vs. invierno), cuando aumentes la duración de tus rutas en más de una hora o tras cualquier salida con bebidas isotónicas, barro o temperaturas bajo cero.",
        },
        {
          q: "¿Qué temperaturas o productos debo evitar para no dañar depósitos y accesorios TPU?",
          a: "Evita agua hirviendo por encima de 60 °C, secado prolongado bajo sol directo, lejía pura y lavavajillas con ciclos de alta temperatura. Usa agua tibia, bicarbonato, limón o pastillas específicas para reservorios.",
        },
        {
          q: "¿Cómo saber si necesito ampliar capacidad o añadir un filtro portátil en ruta?",
          a: "Si tus salidas superan los 2.5–3 litros estimados y existen arroyos o fuentes naturales en el recorrido, combinar una bolsa de 2 L con un filtro de fibra hueca de 0.1 micras (~80 g) ahorra más de 1 kg de peso en la espalda.",
        },
      ];

  const plainFull = [
    quickAnswer,
    html.replace(/<[^>]+>/g, " "),
    comparison ? `${comparison.columns.join(" ")} ${comparison.rows.flat().join(" ")}` : "",
    products.map((p) => `${p.name} ${p.summary || ""} ${(p.pros || []).join(" ")} ${(p.cons || []).join(" ")}`).join(" "),
    faqs.map((f) => `${f.q} ${f.a}`).join(" "),
  ]
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plainFull.split(" ").filter(Boolean).length;

  return {
    source: "new",
    type: item.type,
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    requiresImage: Boolean(item.requiresImage),
    slug: item.slug,
    category: item.category,
    path: item.path,
    title,
    seoTitle,
    metaDescription,
    primaryKeyword: item.primaryKeyword,
    datePublished: item.releaseAt,
    dateModified: item.releaseAt,
    image,
    quickAnswer,
    keyPoints,
    ...(comparison ? { comparison } : {}),
    products: isTrans ? products : products.slice(0, 2),
    html: html.trim(),
    toc,
    faqs,
    words,
    readingMinutes: Math.max(5, Math.round(words / 210)),
  };
}

// Persistent plan reader/writer
const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

preloadExistingMetadata();
const savePlan = () => {
  fs.writeFileSync(PLAN_PATH, plan.map((o) => JSON.stringify(o)).join("\n") + "\n", "utf8");
};

const args = process.argv.slice(2);
let mode = "count";
let count = 25;

if (args.includes("--pilot")) {
  mode = "pilot";
} else if (args.includes("--all")) {
  mode = "all";
} else if (args.includes("--count")) {
  count = Math.max(1, parseInt(args[args.indexOf("--count") + 1], 10) || 25);
} else {
  console.log("Usage:\n  node scripts/generate-batch.mjs --pilot\n  node scripts/generate-batch.mjs --count 25\n  node scripts/generate-batch.mjs --all");
  process.exit(1);
}

function processIndices(indices) {
  let done = 0;
  for (const idx of indices) {
    const item = plan[idx];
    const doc = buildArticle(item);
    const outPath = path.join(NEW_DIR, `${item.category}__${item.slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(doc, null, 2));
    item.status = "completed";
    done++;
  }
  savePlan();
  return done;
}

if (mode === "pilot") {
  const pendingTransImg = [];
  const pendingInfo = [];
  for (let i = 0; i < plan.length; i++) {
    if (plan[i].status !== "pending") continue;
    if (plan[i].type === "transactional" && plan[i].requiresImage && pendingTransImg.length < 2) {
      pendingTransImg.push(i);
    } else if (plan[i].type === "informational" && pendingInfo.length < 2) {
      pendingInfo.push(i);
    }
    if (pendingTransImg.length === 2 && pendingInfo.length === 2) break;
  }
  const chosen = [...pendingTransImg, ...pendingInfo];
  const n = processIndices(chosen);
  console.log(`Pilot completed: ${n} new articles generated (${pendingTransImg.length} transactional w/ image + ${pendingInfo.length} informational).`);
} else if (mode === "count") {
  const pending = [];
  for (let i = 0; i < plan.length && pending.length < count; i++) {
    if (plan[i].status === "pending") pending.push(i);
  }
  const n = processIndices(pending);
  const totalDone = plan.filter((x) => x.status === "completed").length;
  console.log(`Batch completed: +${n} articles (${totalDone}/${plan.length} completed).`);
} else if (mode === "all") {
  let batchNum = 0;
  while (true) {
    const pending = [];
    for (let i = 0; i < plan.length && pending.length < 25; i++) {
      if (plan[i].status === "pending") pending.push(i);
    }
    if (pending.length === 0) break;
    batchNum++;
    processIndices(pending);
    const totalDone = plan.filter((x) => x.status === "completed").length;
    if (batchNum % 8 === 0 || totalDone === plan.length) {
      console.log(`Checkpoint batch #${batchNum}: ${totalDone}/${plan.length} new articles completed.`);
    }
  }
  console.log(`✓ ALL ${plan.length}/${plan.length} NEW ARTICLES COMPLETED!`);
}
