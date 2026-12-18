import type { NextConfig } from "next"

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  // The early /shop catalog preview was retired; send old links to the collections page.
  async redirects() {
    return [{ source: "/shop", destination: "/collections", permanent: true }]
  },
  images: {
    // Product and blog images live on the R2 asset domain; Next resizes them per device and
    // serves WebP from /_next/image, cached on disk (and at the Cloudflare edge) for 30 days.
    remotePatterns: [new URL("https://woo-assets.vitacrux.com/**"), new URL("https://woo.vitacrux.com/wp-content/uploads/**")],
    formats: ["image/webp"],
    minimumCacheTTL: 2592000,
  },
}
export default config
