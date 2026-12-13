import ProductListImage from "@/components/product-list-image"
import { productListImages } from "@/lib/woo/list-images"
import Link from "next/link"
import { displayPrice, readProducts } from "@/lib/woo/catalog"

export const dynamic = "force-dynamic"
export default async function ShopPage({ searchParams }: { searchParams: Promise<{ after?: string }> }) {
  const { after } = await searchParams
  let page
  try { page = (await readProducts(after && after.length <= 512 ? after : null)).products } catch {
    return <main className="catalog-shell"><Link href="/">← Vitacrux home</Link><h1>Product preview</h1><p role="alert">The local WooCommerce catalog is unavailable. Check Docker and the server environment configuration, then reload.</p></main>
  }
  return <main className="catalog-shell"><Link href="/">← Vitacrux home</Link><h1>Product preview</h1><p className="catalog-note">Live data from local WooCommerce. Read-only integration; purchasing is not enabled. Test products do not establish the final collection.</p>
    <div className="catalog-grid">{page.nodes.map((product, index) => {
      const { primary: src, secondary } = productListImages(product)
      return <Link className="catalog-card" href={`/products/${encodeURIComponent(product.slug || String(product.databaseId))}`} key={product.databaseId}><div className="catalog-image">{src ? <ProductListImage eager={index < 2} src={src} secondarySrc={secondary} alt={product.image?.altText || product.name || "Product"} sizes="(max-width:650px) 45vw, 30vw" /> : "No linked image"}</div><h2>{product.name ?? "Name unavailable"}</h2><p>SKU: {product.sku ?? "Unavailable"}<br/>{displayPrice(product.price)}<br/>{product.stockStatus ?? "Stock unknown"}</p></Link>
    })}</div>{!page.nodes.length && <p>No published products returned.</p>}<nav className="catalog-page-nav" aria-label="Catalog pagination">{after && <Link href="/shop">First page</Link>}{page.pageInfo.hasNextPage && page.pageInfo.endCursor && <Link href={`/shop?after=${encodeURIComponent(page.pageInfo.endCursor)}`}>Next page →</Link>}</nav>
  </main>
}
