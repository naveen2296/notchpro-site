import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/features", "/developers", "/changelog", "/support", "/privacy"];
  return pages.map((p) => ({ url: `${SITE.url}${p}/`, changeFrequency: p === "/changelog" ? "weekly" : "monthly", priority: p === "" ? 1 : 0.7 }));
}
