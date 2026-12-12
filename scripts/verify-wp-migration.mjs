#!/usr/bin/env node
/**
 * Verifies 100% of historical WordPress URLs from data/wp-migration-decisions.json
 * Static checks:
 *   - All 540 posts/pages + 10 legacy categories accounted for
 *   - 0 redirect chains or loops, 0 redirects pointing to 410
 *   - All 65 surviving WP article JSON files verified on disk
 * Live HTTP checks (--live http://localhost:3105):
 *   - Verifies all 540 WP decisions (200 / 1-hop 301 / 410), all 10 legacy categories,
 *     all 12 active Silo Hubs, legal/E-E-A-T/calculator pages, /ads.txt, /sitemap-index.xml,
 *     /robots.txt, legacy WP junk routes (410), and sample vault article (noindex, follow).
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const decisionsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migration-decisions.json"), "utf8"));
const redirects = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "redirects.json"), "utf8"));
const gone410 = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "gone-410.json"), "utf8")));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "categories.json"), "utf8"));

const { decisions, categoryDecisions, counts } = decisionsData;

console.log("=== STATIC WP MIGRATION VERIFICATION (hidrata.org) ===");
if (decisions.length !== 540) {
  throw new Error(`Expected 540 WordPress items, got ${decisions.length}`);
}
if (decisionsData.lostGscImpressions !== 0) {
  throw new Error(`Expected 0 lost GSC impressions, got ${decisionsData.lostGscImpressions}`);
}
console.log(`✓ Total audited WordPress posts & pages: ${decisions.length} (0 lost GSC impressions)`);
console.log("✓ Counts:", counts);

const redirMap = new Map(redirects.map((r) => [r.source, r.destination]));
let chains = 0;
let loops = 0;
let bad410 = 0;
for (const [src, dst] of redirMap.entries()) {
  if (src === dst) loops++;
  if (redirMap.has(dst)) chains++;
  if (gone410.has(dst)) bad410++;
}
if (chains > 0 || loops > 0 || bad410 > 0) {
  throw new Error(`Redirect integrity failure: chains=${chains}, loops=${loops}, pointsTo410=${bad410}`);
}
console.log(`✓ Redirect graph clean: ${redirects.length} direct 1-hop 301s, 0 chains, 0 loops`);

const wpFiles = new Set(fs.readdirSync(path.join(ROOT, "content", "wp")).filter((f) => f.endsWith(".json")));
const survivingPaths = decisions
  .filter((d) => d.type === "post" && (d.action === "keep_and_boost" || d.action === "change_url_301"))
  .map((d) => d.targetPath);

let missingDocs = 0;
for (const p of survivingPaths) {
  const m = p.match(/^\/([^/]+)\/([^/]+)\/$/);
  if (!m || !wpFiles.has(`${m[1]}__${m[2]}.json`)) {
    console.error("Missing WP doc for:", p);
    missingDocs++;
  }
}
if (missingDocs > 0) {
  throw new Error(`Missing ${missingDocs} surviving WP article JSON files`);
}
console.log(`✓ All ${survivingPaths.length} surviving WP article JSON files verified on disk.`);

const liveIdx = process.argv.indexOf("--live");
if (liveIdx === -1) {
  console.log("Static verification PASSED. Pass --live http://localhost:3105 to run live HTTP verification.");
  process.exit(0);
}

const base = process.argv[liveIdx + 1].replace(/\/$/, "");
console.log(`\n=== LIVE HTTP VERIFICATION AGAINST ${base} ===`);

async function checkUrl(urlPath, expectedStatus, expectedLocation = null) {
  const res = await fetch(`${base}${urlPath}`, { redirect: "manual" });
  if (res.status !== expectedStatus) {
    return `FAIL ${urlPath}: expected ${expectedStatus}, got ${res.status} (loc=${res.headers.get("location")})`;
  }
  if (expectedStatus === 301 && expectedLocation) {
    const loc = res.headers.get("location") || "";
    const normLoc = loc.replace(/^https?:\/\/[^/]+/, "");
    if (normLoc !== expectedLocation) {
      return `FAIL ${urlPath}: expected 301->${expectedLocation}, got 301->${normLoc}`;
    }
  }
  return null;
}

const failures = [];
const queue = [];

for (const d of decisions) {
  if (d.status === 200) {
    queue.push(() => checkUrl(d.sourcePath, 200));
  } else if (d.status === 301) {
    queue.push(() => checkUrl(d.sourcePath, 301, d.targetPath));
  } else if (d.status === 410) {
    queue.push(() => checkUrl(d.sourcePath, 410));
  }
}

for (const c of categoryDecisions) {
  queue.push(() => checkUrl(c.sourcePath, c.status, c.targetPath));
}

for (const c of categories) {
  queue.push(() => checkUrl(`/${c.slug}/`, 200));
}

for (const p of [
  "/sobre-nosotros/",
  "/politica-de-privacidad/",
  "/terminos-y-condiciones/",
  "/aviso-de-afiliados/",
  "/contacto/",
  "/calculadora-hidratacion/",
  "/ads.txt",
  "/sitemap-index.xml",
  "/robots.txt",
]) {
  queue.push(() => checkUrl(p, 200));
}

for (const junk of ["/wp-admin/", "/wp-login.php", "/xmlrpc.php", "/wp-json/", "/feed/", "/comments/feed/"]) {
  queue.push(() => checkUrl(junk, 410));
}
queue.push(() => checkUrl("/wp-sitemap.xml", 301, "/sitemap-index.xml"));

// Check ?p=<pruned_id> returns 410
const prunedSample = decisions.find((d) => d.status === 410);
if (prunedSample) {
  queue.push(() => checkUrl(`/?p=${prunedSample.id}`, 410));
}

// Check ads.txt exact Publisher ID & vault noindex
queue.push(async () => {
  const r = await fetch(`${base}/ads.txt`);
  const txt = await r.text();
  if (!txt.includes("pub-1070738569472471")) {
    return `FAIL /ads.txt missing pub-1070738569472471: ${txt}`;
  }
  return null;
});

const indexPath = path.join(ROOT, "data", "articles-index.json");
if (fs.existsSync(indexPath)) {
  const idx = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const today = new Date().toISOString().slice(0, 10);
  const vaultSample = idx.find((a) => a.seoStatus === "vault" && a.releaseAt > today);
  if (vaultSample) {
    queue.push(async () => {
      const r = await fetch(`${base}${vaultSample.path}`);
      if (r.status !== 200) return `FAIL vault ${vaultSample.path}: status ${r.status}`;
      const html = await r.text();
      if (!/content="noindex,\s*follow"/i.test(html)) {
        return `FAIL vault ${vaultSample.path}: missing <meta name="robots" content="noindex, follow">`;
      }
      return null;
    });
  }
  // Verify sitemap-index & sub-sitemaps do NOT contain any vault, 301, or 410 URL
  queue.push(async () => {
    const r = await fetch(`${base}/sitemap-index.xml`);
    const xml = await r.text();
    const locs = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
    if (locs.length === 0) return "FAIL /sitemap-index.xml has 0 sub-sitemaps";
    const redirSet = new Set(redirects.map((x) => `https://hidrata.org${x.source}`));
    const vaultSet = new Set(
      idx.filter((a) => a.seoStatus === "vault" && a.releaseAt > today).map((a) => `https://hidrata.org${a.path}`)
    );
    let totalUrls = 0;
    for (const loc of locs) {
      const subPath = loc.replace(/^https?:\/\/[^/]+/, "");
      const sr = await fetch(`${base}${subPath}`);
      if (sr.status !== 200) return `FAIL sub-sitemap ${subPath}: status ${sr.status}`;
      const sxml = await sr.text();
      const urls = Array.from(sxml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1]);
      totalUrls += urls.length;
      for (const u of urls) {
        if (vaultSet.has(u)) return `FAIL sitemap leaked vault URL: ${u}`;
        if (redirSet.has(u)) return `FAIL sitemap leaked 301 URL: ${u}`;
        if (gone410.has(u.replace("https://hidrata.org", ""))) return `FAIL sitemap leaked 410 URL: ${u}`;
      }
    }
    console.log(`✓ Sitemaps verified clean: ${locs.length} sub-sitemaps, ${totalUrls} active 200 OK canonical URLs (0 vault, 0 301, 0 410).`);
    return null;
  });
}

const CONCURRENCY = 20;
let checked = 0;
const workers = Array.from({ length: CONCURRENCY }, async () => {
  while (queue.length > 0) {
    const fn = queue.shift();
    if (!fn) continue;
    const err = await fn();
    checked++;
    if (err) failures.push(err);
  }
});
await Promise.all(workers);

console.log(`Checked ${checked} live URLs -> Failures: ${failures.length}`);
if (failures.length > 0) {
  console.error(failures.slice(0, 25).join("\n"));
  process.exit(1);
}
console.log("✓ 100% LIVE MIGRATION VERIFICATION PASSED (0 accidental 404s, 0 chains, exact 200/301/410)!");
