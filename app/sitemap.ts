import type { MetadataRoute } from "next";
import { artists } from "@/data/artists";
import { releases } from "@/lib/releases";
import { SITE_URL } from "@/lib/seo";
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/artists", "/music", "/videos", "/studio", "/updates", "/for-fun", "/gaming/osu", "/gaming/geometry-dash",
    ...artists.map(artist => `/artists/${artist.slug}`), ...releases.map(release => `/music/${release.slug}`)];
  return [...new Set(paths)].map(path => ({ url: SITE_URL + (path === "/" ? "" : path) }));
}
