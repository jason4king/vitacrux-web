import { buildGoogleMerchantFeed } from "@/lib/google-merchant-feed"

// Google Merchant Center scheduled fetch: https://vitacrux.com/google-merchant-feed.xml
// Product data comes from the cached WooCommerce catalog, which /api/revalidate refreshes
// whenever products change, so the feed always matches the product pages.
export async function GET() {
  try {
    const { xml } = await buildGoogleMerchantFeed()
    return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=900", "X-Robots-Tag": "noindex" } })
  } catch {
    // Never serve an empty feed on a backend error: Merchant Center would drop every product.
    return new Response("Feed temporarily unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "600" } })
  }
}
