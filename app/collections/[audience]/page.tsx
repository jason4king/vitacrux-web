import type { Metadata } from "next"
import AudienceCollection, { audienceCopy, type AudienceParams } from "../audience-collection"
import ProductListImage from "@/components/product-list-image"
import { productListImages } from "@/lib/woo/list-images"
import Link from "next/link"
import { notFound } from "next/navigation"
import { collectionCopy, readCollections } from "@/lib/woo/collections"
import { catalogPricePresentation } from "@/lib/woo/catalog"
import { spotlightFirst } from "@/lib/woo/spotlight"
import { CollectionsShell } from "../shell"
import styles from "../collections.module.css"

type Props = { params: Promise<{ audience: string }>; searchParams: Promise<AudienceParams> }
function copyFor(slug: string): { title: string; description: string; seoTitle?: string; about?: { heading: string; paragraphs: string[] } } | null {
  if (slug === "men" || slug === "women") return audienceCopy[slug]
  return Object.hasOwn(collectionCopy, slug) ? collectionCopy[slug] : null
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { audience } = await params; const copy = copyFor(audience)
  if (!copy) return { title: "Collection not found", robots: { index: false, follow: false } }
  // A collection with no products yet stays reachable but is kept out of search results until it has some.
  const category = audience === "men" || audience === "women" ? null : (await readCollections().catch(() => null))?.find(item => item.slug === audience)
  const empty = !!category && category.products.nodes.length === 0
  return { ...(empty ? { robots: { index: false, follow: true } } : {}), title: copy.seoTitle ?? copy.title, description: copy.description, alternates: { canonical: `/collections/${audience}` }, openGraph: { title: `${copy.seoTitle ?? copy.title} | Vitacrux`, description: copy.description, type: "website", url: `/collections/${audience}`, siteName: "Vitacrux", images: [{ url: "/og-home.jpg", width: 1200, height: 630, alt: "Pure copper magnetic bracelets by Vitacrux" }] } }
}
export default async function CollectionPage({ params, searchParams }: Props) {
  const { audience } = await params; const copy = copyFor(audience)
  if (!copy) notFound()
  if (audience === "men" || audience === "women") return <AudienceCollection audience={audience} params={await searchParams}/>
  const categories = await readCollections().catch(() => null)
  const isAudience = audience === "men" || audience === "women"
  const category = categories?.find(item => item.slug === audience)
  if (categories && !category && !isAudience) notFound()
  const products = spotlightFirst(category?.products.nodes ?? [])
  const children = categories?.filter(item => item.parent?.node.slug === audience) ?? []
  const guides = collectionCopy[audience]?.guides
  const structured = { "@context": "https://schema.org", "@type": "CollectionPage", name: copy.title, description: copy.description }
  return <CollectionsShell title={copy.title}><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}/><section className={styles.hero}><p className={styles.eyebrow}>The Vitacrux collections</p><h1>{copy.title}</h1><p>{copy.description}</p>{(audience === "rosaries" || audience === "mens-rosaries") && <p><Link href="/pages/how-to-pray-the-rosary">New to the Rosary? Read our step-by-step guide →</Link></p>}</section><div className={styles.body}>
    {children.length > 0 && <nav className={styles.related} aria-label="Styles in this collection">{children.map(item => <Link key={item.slug} href={`/collections/${item.slug}`}>{item.name}</Link>)}</nav>}
    <div className={styles.sectionHeading}><h2>{isAudience ? "Your copper collection" : "Explore the collection"}</h2><Link href="/collections">All collections →</Link></div>
    {categories === null ? <div className={styles.empty}><h2>Catalog temporarily unavailable</h2><p>We could not load products. Please try again shortly.</p><Link href={`/collections/${audience}`} className={styles.button}>Try again</Link></div> : products.length === 0 ? <div className={styles.empty}><p className={styles.eyebrow}>A little anticipation</p><h2>{isAudience ? "A considered selection is on its way." : "This collection is taking shape."}</h2><p>{isAudience ? "Products have not yet been assigned by audience. Browse our collections without an audience filter in the meantime." : "No products are currently assigned to this collection. Check back as pieces are introduced, or explore another silhouette."}</p><Link href="/collections" className={styles.button}>Explore all collections</Link></div> : <div className={styles.grid}>{products.map((product, index) => {
      const { primary: image, secondary } = productListImages(product), price = catalogPricePresentation(product)
      return <Link key={product.databaseId} href={`/products/${product.slug}`} className={styles.card}><div className={styles.visual}>{image ? <ProductListImage eager={index < 2} src={image} secondarySrc={secondary} alt={product.image?.altText || product.name || "Copper jewelry"} sizes="(max-width:480px) 90vw,(max-width:800px) 45vw,30vw"/> : <div className={styles.placeholder}><span>V</span></div>}</div><h3>{product.name}</h3><div className={styles.productPrice}>{price.from && <span className={styles.pricePrefix}>From</span>}<span className={styles.currentPrice}>{price.current}</span>{price.original && <del>{price.original}</del>}{price.savingsPercent !== null && <span className={styles.savingsBadge}>Save {price.savingsPercent}%</span>}</div></Link>
    })}</div>}
    {category?.products.pageInfo.hasNextPage && <p className={styles.note}>Showing the first 12 products. <Link href={`/collections?category=${encodeURIComponent(audience)}`}>View the full collection →</Link></p>}
    {guides && <p className={styles.note}>{guides.map(part => typeof part === "string" ? part : <Link key={part.href} href={part.href}>{part.label}</Link>)}</p>}
    {copy.about && <section className={styles.about}><h2>{copy.about.heading}</h2>{copy.about.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</section>}
    <nav className={styles.related} aria-label="More collections">{categories?.filter(item => item.slug !== audience && !item.parent && item.products.nodes.length > 0).map(item => <Link key={item.slug} href={`/collections/${item.slug}`}>{item.name}</Link>)}</nav>
  </div></CollectionsShell>
}
