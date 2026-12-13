import type { MetadataRoute } from "next"
import { siteIndexable } from "@/lib/indexing"
import { siteUrl } from "@/lib/site-url"

// Crawling stays blocked until launch; flip `siteIndexable` in lib/indexing.ts to open it.
export default function robots(): MetadataRoute.Robots {
  if (!siteIndexable) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/account", "/cart", "/checkout", "/api/"] },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  }
}
