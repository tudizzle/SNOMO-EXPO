import type { MetadataRoute } from "next";
import { publicPagePaths, siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPagePaths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    lastModified: new Date(
      path === "/snow-stakes" ? "2026-11-28T00:00:00.000Z" :
      path === "/exhibitors" ? "2026-09-23T00:00:00.000Z" : "2026-07-04T00:00:00.000Z",
    ),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
