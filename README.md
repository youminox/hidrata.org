# Hidrata.org (`https://hidrata.org/`)

Migración SEO completa de WordPress hacia **Next.js 16 (App Router + Tailwind CSS v4)** lista para despliegue directo en **Vercel** con costo $0 (sin cron jobs).

## Arquitectura y monetización

- **Contenido total en repositorio:** `1,665` artículos (`65` URLs supervivientes/potenciadas de WordPress + `1,600` artículos nuevos: `800` transaccionales + `800` informativos) en `12` hubs temáticos.
- **Poda SEO y redirecciones:** `124` redirecciones `301` limpias de 1 salto (`next.config.ts`) + `386` bajas `410 Gone` (`src/proxy.ts`), auditadas contra Google Search Console (`0` impresiones perdidas).
- **Bóveda ISR ($0 Vercel):** `revalidate = 86400` en Home, categorías, artículos y sitemaps. Libera automáticamente ~160 artículos/mes (5–6/día en orden Round-Robin) desde `2026-12-13` hasta `2027-08-09` sin cron jobs. Control CLI:
  ```bash
  node scripts/manage_vault.mjs status
  node scripts/manage_vault.mjs release --count 10
  ```
- **Imágenes:** `20` fotografías flagship `.webp < 100 KB` (`gpt-image-2.5-flare`, `1200x675`, `73.7–91.1 KB`) activas en la Ola Día 1.
- **Google AdSense:** Publisher ID `ca-pub-1070738569472471` integrado en `<head>` (`src/app/layout.tsx`, con `<meta name="google-adsense-account">` y `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1070738569472471">`) y en `public/ads.txt`.
- **Amazon Afiliados geolocalizado:** USA/LatAm `charlielingan-20` (`amazon.com`) y España `charlielingan-21` (`amazon.es`).
- **Chat IA en español:** conectado a Supabase (`hidrata-chat`, modelo `gpt-4o-mini`) y administrable desde `charlielingan.com`.

## Sitemap para Google Search Console

- Índice principal: `https://hidrata.org/sitemap-index.xml`
- Sub-sitemaps dinámicos (13 en total, crecen automáticamente con el goteo ISR):
  - `https://hidrata.org/sitemaps/pages.xml`
  - `https://hidrata.org/sitemaps/actividades.xml`
  - `https://hidrata.org/sitemaps/chalecos-trail.xml`
  - `https://hidrata.org/sitemaps/ciclismo-mtb.xml`
  - `https://hidrata.org/sitemaps/bolsas-y-reservorios.xml`
  - `https://hidrata.org/sitemaps/soft-flasks-y-botellas.xml`
  - `https://hidrata.org/sitemaps/rinoneras-y-cinturones.xml`
  - `https://hidrata.org/sitemaps/filtrado-y-potabilizacion.xml`
  - `https://hidrata.org/sitemaps/electrolitos-y-hidratacion.xml`
  - `https://hidrata.org/sitemaps/resenas.xml`
  - `https://hidrata.org/sitemaps/usos.xml`
  - `https://hidrata.org/sitemaps/guias.xml`
  - `https://hidrata.org/sitemaps/tecnologia.xml`

## Despliegue en Vercel

1. Importar `youminox/hidrata.org` en Vercel (`Framework Preset: Next.js`).
2. No requiere variables de entorno obligatorias para producción (build, ISR, AdSense, Amazon y Chat funcionan directamente). Opcionalmente admite `VAULT_PAUSE_UNTIL=YYYY-MM-DD`.
3. Apuntar el dominio `hidrata.org` y enviar `sitemap-index.xml` en Google Search Console.
