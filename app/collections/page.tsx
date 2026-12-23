import type { Metadata } from "next"
import Link from "next/link"
import ProductListImage from "@/components/product-list-image"
import { productListImages } from "@/lib/woo/list-images"
import { collectionCopy, readCollections, readCollectionProducts } from "@/lib/woo/collections"
import { catalogPricePresentation, readProducts, currencyCode } from "@/lib/woo/catalog"
import { CollectionsShell } from "./shell"
import CategoryTree from "./category-tree"
import styles from "./collections.module.css"

type Props = { searchParams: Promise<{ category?: string | string[]; after?: string | string[] }> }
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category, after } = await searchParams
  const copy = typeof category === "string" && Object.hasOwn(collectionCopy, category) ? collectionCopy[category] : null
  return { title: copy?.seoTitle ?? copy?.title ?? "All Collections", description: copy?.description ?? "Browse every Vitacrux collection — copper magnetic bracelets, cuffs, rings, necklaces, anklets and rosaries in one catalog.", alternates: { canonical: collectionsCanonical(copy ? category as string : null, typeof after === "string" && after.length < 512 ? after : null) } }
}
// Canonical for the catalog: only content-defining parameters are kept (utm_* and the like are dropped).
// A category's first page is the same listing as its own collection page; paginated pages point to themselves.
function collectionsCanonical(category: string | null, after: string | null) {
  if (category && !after) return `/collections/${category}`
  const query = new URLSearchParams()
  if (category) query.set("category", category)
  if (after) query.set("after", after)
  return "/collections" + (query.size ? "?" + query.toString() : "")
}
export default async function CollectionsPage({ searchParams }: Props) {
  const params = await searchParams
  const selected = typeof params.category === "string" ? params.category : "all"
  const invalid = selected !== "all" && !Object.hasOwn(collectionCopy, selected)
  const after = typeof params.after === "string" && params.after.length < 512 ? params.after : null
  const collections = await readCollections().catch(() => null)
  const products = invalid ? null : await (selected === "all" ? readProducts(after).then(data => data.products) : readCollectionProducts(selected, after)).catch(() => null)
  const copy = selected !== "all" && !invalid ? collectionCopy[selected] : null
  const categoryExists = selected === "all" || collections?.some(item => item.slug === selected)
  const title = copy?.title ?? "All collections"
  const structured = { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description: copy?.description ?? "Browse Vitacrux jewelry and rosaries by collection." }
  const pageHref = (cursor: string | null) => { const query = new URLSearchParams(); if (selected !== "all") query.set("category", selected); if (cursor) query.set("after", cursor); return "/collections" + (query.size ? "?" + query.toString() : "") }
  return <CollectionsShell><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}/><section className={styles.browseIntro}><p className={styles.eyebrow}>The copper collection</p><h1>Copper magnetic jewelry</h1><p>Find your everyday piece. Explore every collection, all in one place.</p></section><div className={styles.browseLayout}>
    {collections ? <CategoryTree categories={Object.keys(collectionCopy).flatMap(slug => { const category = collections.find(item => item.slug === slug); return category && category.products.nodes.length > 0 ? [category] : [] })} selected={selected}/> : <aside className={styles.sidebar}><h2>Collections</h2><p>Categories are temporarily unavailable.</p></aside>}
    <section className={styles.results} aria-labelledby="collection-results-title"><div className={styles.resultsHeading}><p className={styles.eyebrow}>Explore your style</p><h2 id="collection-results-title">{invalid ? "Collection not found" : title}</h2><p>{copy?.description ?? "Browse our published products, or choose a category on the left to narrow your selection."}</p></div>
    {invalid || (collections && !categoryExists) ? <div className={styles.empty}><h3>This collection is not available.</h3><Link href="/collections" className={styles.button}>View all products</Link></div> : !products ? <div className={styles.empty}><h3>Catalog temporarily unavailable</h3><p>We could not load products. Please try again shortly.</p><Link href={pageHref(after)} className={styles.button}>Try again</Link></div> : products.nodes.length === 0 ? <div className={styles.empty}><p className={styles.eyebrow}>A little anticipation</p><h3>{after ? "No more products on this page." : "This collection is taking shape."}</h3><p>{after ? "Return to the beginning to browse this collection." : "No published products are currently assigned to this collection. Explore another category using the menu."}</p><Link href={after ? pageHref(null) : "/collections"} scroll={false} className={styles.button}>{after ? "Back to first page" : "View all products"}</Link></div> : <><div className={styles.resultsToolbar}><span>{products.nodes.length} {products.nodes.length === 1 ? "product" : "products"} on this page</span><span>Prices in {currencyCode()}</span></div><div className={styles.productResults}>{products.nodes.map((product, index) => {
      const { primary: image, secondary } = productListImages(product)
      const price = catalogPricePresentation(product)
      return <article key={product.databaseId} className={styles.browseProduct}><Link href={product.slug ? `/products/${product.slug}` : "/collections"} className={styles.card}><div className={styles.visual}>{image ? <ProductListImage eager={index < 2} src={image} secondarySrc={secondary} alt={product.image?.altText || product.name || "Product image"} sizes="(max-width:480px) 90vw,(max-width:1050px) 40vw,24vw"/> : <div className={styles.placeholder}><span>V</span></div>}</div><h3>{product.name || "Product name unavailable"}</h3></Link><div className={styles.productPrice}>{price.from && <span className={styles.pricePrefix}>From</span>}<span className={styles.currentPrice}>{price.current}</span>{price.original && <del>{price.original}</del>}{price.savingsPercent !== null && <span className={styles.savingsBadge}>Save {price.savingsPercent}%</span>}</div></article>
    })}</div><nav className={styles.pagination} aria-label="Product pages">{after && <Link href={pageHref(null)} scroll={false}>Back to first page</Link>}{products.pageInfo.hasNextPage && products.pageInfo.endCursor && <Link href={pageHref(products.pageInfo.endCursor)} scroll={false} className={styles.button}>Next products</Link>}</nav></>}
    </section></div></CollectionsShell>
}
