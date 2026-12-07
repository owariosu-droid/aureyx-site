import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Orbitron, Pirata_One, UnifrakturCook, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import "./gothic.css";
import "./visitor-themes.css";
import "./performance.css";
import "./preview-player.css";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, serializeJsonLd } from "@/lib/seo";
import { themeBootstrap } from "@/lib/visitor-theme";
import ImageProtection from "@/components/ImageProtection";
import InteractionSounds from "@/components/InteractionSounds";
import SiteAtmosphere from "@/components/SiteAtmosphere";
import SiteOpening from "@/components/SiteOpening";
import SiteCompanions from "@/components/SiteCompanions";
import AudioPlayerProvider from "@/components/AudioPlayerProvider";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  preload: false,
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  preload: false,
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: "variable",
});

const pirataOne = Pirata_One({
  preload: false,
  variable: "--font-pirata-one",
  subsets: ["latin"],
  weight: "400",
});

const blackletter = UnifrakturCook({ subsets: ["latin"], weight: "700", variable: "--font-blackletter", display: "swap" });
const editorial = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-editorial", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  openGraph: { url:SITE_URL, siteName:SITE_NAME, title:SITE_TITLE, description:"Independent electronic music and artist projects.", images:["/aureyx-youtube-banner.jpg"], type:"website" },
  twitter: { card:"summary_large_image", title:SITE_TITLE, description:"Independent electronic music and artist projects.", images:["/aureyx-youtube-banner.jpg"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0d0f",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${orbitron.variable} ${pirataOne.variable} ${blackletter.variable} ${editorial.variable} h-full antialiased`}
    >
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({ "@context": "https://schema.org", "@graph": [{ "@type": "Organization", "@id": SITE_URL + "/#organization", name: SITE_NAME, alternateName: "Aureyx", url: SITE_URL, description: SITE_DESCRIPTION }, { "@type": "WebSite", "@id": SITE_URL + "/#website", name: SITE_NAME, alternateName: "Aureyx", url: SITE_URL, publisher: { "@id": SITE_URL + "/#organization" } }] }) }} /></head>
      <body className="aureyx-gothic-theme min-h-full flex flex-col"><AudioPlayerProvider><a className="skip-link" href="#main-content">Skip to content</a><SiteOpening /><ImageProtection /><InteractionSounds /><SiteAtmosphere /><SiteCompanions /><div id="main-content">{children}</div></AudioPlayerProvider><Analytics /></body>
    </html>
  );
}
