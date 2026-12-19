import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

// The dashboard is a private workspace and is intentionally left out.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
  ];
}
