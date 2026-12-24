import type { NextConfig } from "next"

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  // The whole stylesheet is small (~11 KiB compressed), so ship it inside the HTML instead of as
  // render-blocking <link> requests; this speeds up first paint on mobile.
  experimental: { inlineCss: true },
  // The early /shop catalog preview was retired; send old links to the collections page.
  async redirects() {
    return [
      { source: "/shop", destination: "/collections", permanent: true },
      // URLs from the previous store that search engines and old links still point to.
      { source: "/products/matthew-19-26-copper-magnetic-bracelet", destination: "/products/matthew-1926-bible-verse-engraved-cross-link-copper-magnetic-bracelet-for-men", statusCode: 301 },
      { source: "/products/simple-link-copper-magnetic-bracelet", destination: "/products/simple-link-copper-magnetic-bracelet-for-men", statusCode: 301 },
      { source: "/products/centered-cross-copper-bracelet", destination: "/products/2x-cross-centered-copper-magnetic-bracelet-for-men", statusCode: 301 },
      { source: "/products/square-link-pure-copper-bracelet", destination: "/products/square-link-copper-magnetic-bracelet-for-men", statusCode: 301 },
      { source: "/products/hammered-pure-copper-magnetic-cuff", destination: "/products/hammered-textured-copper-magnetic-cuff-bracelet-for-women", statusCode: 301 },
      { source: "/products/blue-stone-leaf-copper-bracelet", destination: "/products/blue-turquoise-leaf-design-copper-magnetic-bracelet-for-women", statusCode: 301 },
      { source: "/products/catholic-rosary", destination: "/collections/rosaries", statusCode: 301 },
      { source: "/products/crystal-leaf-pure-copper-bracelet", destination: "/products/sculpted-leaf-link-design-copper-magnetic-bracelet-for-women", statusCode: 301 },
      { source: "/products/fold-over-clasp-pure-copper-bracelet", destination: "/products/3x-triple-power-copper-magnetic-bracelet-for-men", statusCode: 301 },
      { source: "/categories/bracelets", destination: "/collections/copper-magnetic-bracelets", statusCode: 301 },
      { source: "/categories/necklaces", destination: "/collections/rosaries", statusCode: 301 },
      // The blog copy of the rosary guide was merged into the guide page (2026-12-21).
      { source: "/blog/how-to-pray-the-rosary", destination: "/pages/how-to-pray-the-rosary", statusCode: 301 },
      // Any other old category page goes to the collections overview.
      { source: "/categories/:path*", destination: "/collections", statusCode: 301 },
    ]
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
