import { getCategories, getCategory, getPublishedByCategory } from "@/lib/content";
import { LAUNCH_DATE, PER_PAGE, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _request: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const clean = name.replace(/\.xml$/i, "");
  const todayIso = new Date().toISOString().slice(0, 10);

  let urls: { loc: string; lastmod: string; priority: string }[] = [];

  if (clean === "pages") {
    const staticPages = [
      { path: "/", priority: "1.0" },
      { path: "/calculadora-hidratacion/", priority: "0.9" },
      { path: "/sobre-nosotros/", priority: "0.6" },
      { path: "/carlos-eden-lingan-borja/", priority: "0.7" },
      { path: "/contacto/", priority: "0.5" },
      { path: "/aviso-legal/", priority: "0.3" },
      { path: "/politica-de-privacidad/", priority: "0.3" },
      { path: "/politica-de-cookies/", priority: "0.3" },
      { path: "/terminos-y-condiciones/", priority: "0.3" },
      { path: "/aviso-de-afiliados/", priority: "0.3" },
    ];
    urls = staticPages.map((p) => ({
      loc: `${SITE_URL}${p.path}`,
      lastmod: todayIso,
      priority: p.priority,
    }));

    for (const c of getCategories()) {
      const pub = getPublishedByCategory(c.slug);
      urls.push({ loc: `${SITE_URL}/${c.slug}/`, lastmod: todayIso, priority: "0.85" });
      const totalPages = Math.ceil(pub.length / PER_PAGE);
      for (let p = 2; p <= totalPages; p++) {
        urls.push({ loc: `${SITE_URL}/${c.slug}/page/${p}/`, lastmod: todayIso, priority: "0.6" });
      }
    }
  } else {
    const cat = getCategory(clean);
    if (!cat) {
      return new Response("Not Found", { status: 404 });
    }
    const published = getPublishedByCategory(cat.slug);
    urls = published.map((a) => ({
      loc: `${SITE_URL}${a.path}`,
      lastmod: a.seoStatus === "vault" ? a.releaseAt : a.dateModified || LAUNCH_DATE,
      priority: a.type === "transactional" ? "0.8" : "0.7",
    }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
