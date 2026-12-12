#!/usr/bin/env node
/**
 * Image Generation Pipeline with HARD CAP = 20 images (hidrata.org)
 * - Only items in data/seo-plan.json with requiresImage === true
 * - Calls Supabase Edge Function hidrata-images (gpt-image-2.5-flare, quality: "low", output_format: "webp")
 * - Local + remote hard safety lock: NEVER generates more than 20 images
 * - Compresses with sharp to 1200x675 .webp < 95 KB in public/img/articulos/{slug}.webp
 * - Logs prompts and anti-similarity visual signatures in data/used-image-prompts.json
 *
 * Usage:
 *   node scripts/generate-image.mjs --pilot   (first 2 requiresImage items)
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/hidrata-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });

const envFile = path.join(ROOT, ".env.local");
const env = fs.existsSync(envFile)
  ? Object.fromEntries(
      fs
        .readFileSync(envFile, "utf8")
        .split("\n")
        .filter((l) => l.includes("="))
        .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
    )
  : {};

const TOKEN = process.env.HIDRATA_IMG_TOKEN || env.HIDRATA_IMG_TOKEN || "hidrata-img-2026";

const log = fs.existsSync(LOG_PATH)
  ? JSON.parse(fs.readFileSync(LOG_PATH, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };

const saveLog = () => fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const flagged = plan.filter((i) => i.requiresImage === true);
if (flagged.length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca ${flagged.length} imágenes, excediendo el tope de ${MAX_TOTAL_IMAGES}`);
}

const SETTINGS = [
  "a rugged Pyrenees granite mountain ridge overlooking an alpine valley",
  "a sunlit pine-needle forest singletrack trail in crisp morning air",
  "a weathered cedar trailhead bench beside a clear mountain creek",
  "a high-altitude rocky mountain pass with distant snow-dusted peaks",
  "a red sandstone desert canyon overlook in warm late-afternoon light",
  "a mossy alpine boulder next to a winding MTB forest descent",
  "a gravel mountain fire-road shoulder with misty evergreen slopes behind",
  "a snowy winter Dolomite ridge with bright blue sky and clean powder",
  "a natural timber lookout platform overlooking a glacial mountain lake",
  "a coastal Mediterranean trail with limestone rocks and aromatic pines",
  "a clean river-stone bank beside fast-flowing transparent creek water",
  "a sunlit Andean highland trail with dry golden grass and dramatic clouds",
  "a shady beechwood trail clearing with dappled natural sunbeams",
  "a quiet mountain refuge wooden table with panoramic ridge views",
  "a volcanic rock ridge trail in soft golden sunrise light",
  "a dry oak-forest footpath overlooking rolling green sierra hills",
  "a lakeside gravel camp clearing at dawn with calm reflective water",
  "a sunlit sandstone ledge along an exposed endurance trail",
  "a mossy stone bridge edge over a crisp forest stream",
  "an open alpine meadow trail in clear diffused mountain daylight",
];

const LIGHT = [
  "crisp morning alpine sunlight",
  "warm golden-hour side light",
  "clean overcast diffused outdoor daylight",
  "natural sunlit highlights with soft shadows",
  "fresh early-morning directional mountain light",
];

const ANGLES = [
  "three-quarter editorial perspective showing full pack geometry and hose routing",
  "low-angle outdoor hero shot emphasizing rugged materials and mountain depth",
  "clean 30-degree side-front angle highlighting ergonomic straps and hydration details",
  "close-up lifestyle flat-lay framing showing textures, zippers and valves",
  "slightly elevated three-quarter composition with shallow background bokeh",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSettings = new Set(log.images.map((i) => i.setting));
  const usedSigs = new Set(log.images.map((i) => i.signature));
  let h = hash(item.slug);
  for (let k = 0; k < 200; k++, h++) {
    const setting = SETTINGS[h % SETTINGS.length];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLES[(h >>> 5) % ANGLES.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      `a realistic technical outdoor hydration backpack designed for ${item.primaryKeyword}`;
    const prompt = `Editorial outdoor sports photograph of ${subject}, set on ${setting}, ${angle}, ${light}`;
    const alt = item.imageAltBase || `${item.suggestedTitle} — equipamiento de hidratación outdoor`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function compressUnderLimit(rawBuf, outPath) {
  for (const q of [76, 68, 60, 52, 44, 38]) {
    const buf = await sharp(rawBuf)
      .resize(1200, 675, { fit: "cover", position: "center" })
      .webp({ quality: q, effort: 6 })
      .toBuffer();
    if (buf.length <= MAX_BYTES) {
      fs.writeFileSync(outPath, buf);
      return { bytes: buf.length, quality: q };
    }
  }
  const buf = await sharp(rawBuf)
    .resize(1024, 576, { fit: "cover", position: "center" })
    .webp({ quality: 45, effort: 6 })
    .toBuffer();
  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, quality: 45 };
}

async function generateOne(item) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < 100 * 1024) {
    console.log(`  = Skip existing ${item.slug}.webp (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return;
  }

  const existingFiles = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp"));
  if (existingFiles.length >= MAX_TOTAL_IMAGES || log.apiCalls >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingFiles.length} files / ${log.apiCalls} API calls (max ${MAX_TOTAL_IMAGES})`);
  }

  const spec = buildPrompt(item);
  console.log(`  → Generating [${log.apiCalls + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}.webp ...`);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-hidrata-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt: spec.prompt }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.b64) {
    throw new Error(`Image API failed for ${item.slug}: HTTP ${res.status} ${JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64, "base64");
  const { bytes, quality } = await compressUnderLimit(rawBuf, outPath);

  log.apiCalls += 1;
  log.images.push({
    slug: item.slug,
    category: item.category,
    file: `/img/articulos/${item.slug}.webp`,
    alt: spec.alt,
    bytes,
    quality,
    model: data.model || "gpt-image-2.5-flare",
    setting: spec.setting,
    light: spec.light,
    angle: spec.angle,
    signature: spec.signature,
    prompt: spec.prompt,
    createdAt: new Date().toISOString(),
  });
  saveLog();
  console.log(`  ✓ Saved ${item.slug}.webp (${(bytes / 1024).toFixed(1)} KB, q=${quality})`);
}

const args = process.argv.slice(2);
let targets = [];
if (args.includes("--pilot")) {
  targets = flagged.slice(0, 2);
} else if (args.includes("--all")) {
  targets = flagged;
} else if (args.includes("--slug")) {
  const slug = args[args.indexOf("--slug") + 1];
  const found = flagged.find((i) => i.slug === slug);
  if (!found) throw new Error(`Slug ${slug} not found or does not have requiresImage=true`);
  targets = [found];
} else {
  console.log("Usage:\n  node scripts/generate-image.mjs --pilot\n  node scripts/generate-image.mjs --slug <slug>\n  node scripts/generate-image.mjs --all");
  process.exit(1);
}

for (const item of targets) {
  await generateOne(item);
}
console.log(`Done. Total generated images on disk: ${fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length}/${MAX_TOTAL_IMAGES}`);
