import type { MetadataRoute } from "next";
import { site } from "@/content/data/site";

// The blog's pages left the sitemap with the blog (ADR 0020).
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url, lastModified: new Date() }];
}
