import type { MetadataRoute } from "next"

// Preview stays excluded until a production domain and launch are approved.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } }
}
