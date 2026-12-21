import type { MetadataRoute } from "next"
import { siteIndexable } from "@/lib/indexing"
import { siteUrl } from "@/lib/site-url"

// Crawling stays blocked until launch; flip `siteIndexable` in lib/indexing.ts to open it.
export default function robots(): MetadataRoute.Robots {
  if (!siteIndexable) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    // Account, cart and checkout stay crawlable so Google can see their noindex tag; blocking them
    // in robots.txt left their URLs indexed without content ("Indexed, though blocked by robots.txt").
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  }
}
