import { buildMetaCatalogFeed } from "@/lib/meta-catalog-feed"

// Meta Commerce Manager scheduled fetch: https://vitacrux.com/feeds/meta.csv
// Built from the cached WooCommerce catalog, which /api/revalidate refreshes whenever
// products change, so the feed always matches the product pages.
export async function GET() {
  try {
    const { csv } = await buildMetaCatalogFeed()
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=900", "X-Robots-Tag": "noindex" } })
  } catch {
    // Never serve an empty feed on a backend error: Meta would remove every product.
    return new Response("Feed temporarily unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "600" } })
  }
}
