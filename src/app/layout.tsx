import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import {
  ADSENSE_CLIENT,
  LEGAL_EMAIL,
  LEGAL_OWNER,
  OG_DEFAULT_IMAGE,
  SITE_LANG,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import AmazonClickTracker from "./AmazonClickTracker";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Mochilas de Hidratación, Chalecos Trail, Bolsas TPU y Filtros Outdoor`,
    template: "%s",
  },
  description: SITE_TAGLINE,
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Equipamiento Técnico de Hidratación Deportiva y Outdoor`,
    description: SITE_TAGLINE,
    images: [
      {
        url: `${SITE_URL}${OG_DEFAULT_IMAGE}`,
        width: 1200,
        height: 675,
        alt: `${SITE_NAME} — Mochilas de Hidratación, Chalecos Trail y Equipamiento Outdoor`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Equipamiento Técnico de Hidratación Deportiva y Outdoor`,
    description: SITE_TAGLINE,
    images: [`${SITE_URL}${OG_DEFAULT_IMAGE}`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "es",
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        founder: { "@id": `${SITE_URL}/#author` },
        email: LEGAL_EMAIL,
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#author`,
        name: LEGAL_OWNER,
        alternateName: "Charlie Lingan",
        url: `${SITE_URL}/carlos-eden-lingan-borja/`,
      },
    ],
  };

  return (
    <html lang={SITE_LANG} className={`${outfit.variable} ${inter.variable}`}>
      <head>
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <script
          async
          src="https://fundingchoicesmessages.google.com/i/pub-1070738569472471?ers=1"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){function signalGooglefcPresent(){if(!window.frames['googlefcPresent']){if(document.body){var i=document.createElement('iframe');i.style.cssText='width:0;height:0;border:none;z-index:-1000;left:-1000px;top:-1000px;display:none;';i.name='googlefcPresent';document.body.appendChild(i);}else{setTimeout(signalGooglefcPresent,0);}}}signalGooglefcPresent();})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body className="antialiased">
        {children}
        <ChatWidgetLoader />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
