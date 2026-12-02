import type { MetadataRoute } from "next";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/seo";
export default function manifest(): MetadataRoute.Manifest {
  return { name: SITE_NAME, short_name: "Aureyx", description: SITE_DESCRIPTION, start_url: "/", display: "browser", background_color: "#0d0d0f", theme_color: "#0d0d0f", icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }] };
}
