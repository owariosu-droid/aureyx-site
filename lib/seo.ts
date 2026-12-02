import type { Metadata } from "next";
export const SITE_URL = "https://aureyx-site.vercel.app";
export const SITE_NAME = "Aureyx Collective";
export const SITE_TITLE = "Aureyx Collective | Music, Artists & Tools";
export const SITE_DESCRIPTION = "Music and releases from Aureyx artists, plus free pitch and BPM tools.";
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title, description, alternates: { canonical: path },
    openGraph: { siteName: SITE_NAME, title, description, url: path, type: "website", images: ["/aureyx-youtube-banner.jpg"] },
    twitter: { card: "summary_large_image", title, description, images: ["/aureyx-youtube-banner.jpg"] },
  };
}
export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
