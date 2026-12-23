import { noIndex } from "@/lib/indexing"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { currencyCode, displayPrice, publicImage, readProduct, type CatalogProduct } from "@/lib/woo/catalog"
import { plainText, attributeLabel, optionLabel } from "@/lib/woo/product-content"
import ProductGallery from "../product-gallery"
import BundleOffer, { type BundleItem } from "../bundle-offer"
import type { StoreVariation } from "@/lib/woo/store-api"

function bundleItem(product: CatalogProduct, variations: StoreVariation[]): BundleItem | null {
  if (!product.slug || (product.__typename !== "SimpleProduct" && product.__typename !== "VariableProduct")) return null
  const url = publicImage(product.image?.sourceUrl)
  const name = product.name || "Product"
  const raw = product.price
  return {
    productId: product.databaseId, name, slug: product.slug,
    image: url ? { url, alt: product.image?.altText || name } : null,
    type: product.__typename, stockStatus: product.stockStatus ?? null,
    priceMinor: product.__typename === "SimpleProduct" && raw && /^\d+(\.\d{1,2})?$/.test(raw) ? Math.round(Number(raw) * 100) : null,
    variations,
  }
}
import ProductSeries from "../product-series"
import ProductPurchase from "../product-purchase"
import ProductPrice from "../product-price"
import { ProductConfigurationProvider } from "../product-configuration"
import { readProductVariations } from "@/lib/woo/store-api"
import styles from "../product.module.css"
import reviewStyles from "../reviews.module.css"
import ProductReviews from "../product-reviews"
import ReviewStars from "../review-stars"
import { readProductReviews } from "@/lib/woo/reviews"
import { turnstileConfig } from "@/lib/turnstile"
import { siteUrl } from "@/lib/site-url"
import { jsonLdScript, productStructuredData, productVideoStructuredData } from "@/lib/product-structured-data"

export const dynamic = "force-dynamic"
type Props = { params: Promise<{ slug: string }> }
// Lowest current price as a number (variable products list a range such as "26.99, 29.99").
function lowestPrice(raw: string | null | undefined) {
  const values = (raw ?? "").split(",").map(value => value.trim()).filter(value => /^\d+(\.\d+)?$/.test(value)).map(Number)
  return values.length ? Math.min(...values) : null
}
function priceFromVariations(variations: Awaited<ReturnType<typeof readProductVariations>>) {
  const listed = variations.filter(variation => variation.is_purchasable)
  const candidates = (listed.length ? listed : variations).flatMap(variation => {
    const minor = Number(variation.prices.price)
    const digits = variation.prices.currency_minor_unit
    if (!Number.isSafeInteger(minor) || !Number.isInteger(digits) || digits < 0 || digits > 6) return []
    try {
      const amount = minor / 10 ** digits
      const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: variation.prices.currency_code }).format(amount)
      return [{ amount, formatted }]
    } catch { return [] }
  })
  if (candidates.length === 0) return "Price unavailable"
  const lowest = candidates.reduce((best, item) => item.amount < best.amount ? item : best)
  const highest = candidates.reduce((best, item) => item.amount > best.amount ? item : best)
  return lowest.amount === highest.amount ? lowest.formatted : `From ${lowest.formatted}`
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await readProduct(slug).catch(() => null)
  return { title: product?.name || "Product unavailable", description: plainText(product?.shortDescription || product?.description).slice(0, 160) || "Explore Vitacrux copper magnetic jewelry and confirmed product details.", ...(product ? { alternates: { canonical: `/products/${product.slug || slug}` } } : { robots: noIndex }) }
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  let product
  try { product = await readProduct(slug) } catch {
    return <main className="catalog-shell"><Link href="/collections">Back to collections</Link><h1>Unable to load product</h1><p role="alert">Check the local WooCommerce service and reload.</p></main>
  }
  if (!product) notFound()
  const [variations, reviews] = await Promise.all([
    product.__typename === "VariableProduct" ? readProductVariations(product.databaseId, product.variations?.nodes ?? []) : Promise.resolve([]),
    // Reviews are optional on the page: when the review service is unavailable the section is left out.
    readProductReviews(product.databaseId).catch(() => null),
  ])
  const reviewCount = reviews?.summary.count ?? 0
  const name = product.name || "Product name unavailable"
  const allImages = [product.image, ...(product.galleryImages?.nodes ?? [])]
  const seen = new Set<string>()
  const images = allImages.flatMap(image => { const url = publicImage(image?.sourceUrl); if (!url || seen.has(url)) return []; seen.add(url); return [{ url, alt: image?.altText || name }] })
  const description = plainText(product.description)
  const short = plainText(product.shortDescription)
  const attributes = (product.attributes?.nodes ?? []).filter(item => item.options?.length)
  const categories = product.productCategories?.nodes ?? []
  // Rosaries get their own care and size copy instead of the bracelet wording (wrist size, copper patina).
  const isRosary = categories.some(category => category.slug === "rosaries")
  const seriesTag = product.productTags?.nodes?.find(tag => /^style-family-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag.slug)) ?? null
  // Free sizing tool offer only applies to removable-link bracelets (Woo product tag "Link Bracelet").
  const showSizingTool = product.productTags?.nodes?.some(tag => tag.slug === "link-bracelet") ?? false
  const status = product.stockStatus === "IN_STOCK" ? "In stock" : product.stockStatus === "OUT_OF_STOCK" ? "Out of stock" : product.stockStatus === "ON_BACKORDER" ? "Available on backorder" : "Availability not provided"
  const isSale = !!product.salePrice && /^\d+(\.\d+)?$/.test(product.salePrice) && !!product.regularPrice && /^\d+(\.\d+)?$/.test(product.regularPrice) && Number(product.salePrice) < Number(product.regularPrice)
  const price = product.__typename === "VariableProduct" ? priceFromVariations(variations) : displayPrice(product.price)
  // Pairing offer: first WooCommerce cross-sell of this product (Linked Products → Cross-sells).
  const partnerSlug = product.crossSell?.nodes?.find(node => node?.slug && node.slug !== slug)?.slug ?? null
  const partnerProduct = partnerSlug ? await readProduct(partnerSlug).catch(() => null) : null
  const partnerVariations = partnerProduct?.__typename === "VariableProduct" ? await readProductVariations(partnerProduct.databaseId, partnerProduct.variations?.nodes ?? []).catch(() => []) : []
  const bundlePartner = partnerProduct ? bundleItem(partnerProduct, partnerVariations) : null
  const bundleCurrent = bundlePartner ? bundleItem(product, variations) : null
  // Product video: an MP4 on the asset domain, set per product in WooCommerce (vitacrux-product-video mu-plugin).
  const videoUrl = publicImage(product.productVideo?.url)
  const video = videoUrl && new URL(videoUrl).hostname === "woo-assets.vitacrux.com" && /\.mp4$/i.test(new URL(videoUrl).pathname) ? { url: videoUrl, poster: publicImage(product.productVideo?.posterUrl) } : null
  const videoData = video ? productVideoStructuredData({ name, description: description || short, url: new URL(`/products/${slug}`, siteUrl).href, contentUrl: video.url, thumbnailUrl: video.poster ?? images[0]?.url ?? null, uploadDate: product.productVideo?.uploadDate ?? null }) : null
  const structuredData = productStructuredData({ product, variations, description: description || short, images: images.map(image => image.url), currency: currencyCode() })
  return <>{structuredData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData) }}/>}{videoData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(videoData) }}/>}<main className={styles.page}><nav className={styles.breadcrumb} aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li><Link href="/collections">Products</Link></li><li aria-current="page">{name}</li></ol></nav>
    <div className={styles.hero}><ProductGallery images={images} name={name} video={video}/><section className={styles.info} aria-labelledby="product-title"><ProductConfigurationProvider variations={variations}><p className={styles.eyebrow}>The Vitacrux collection</p><h1 id="product-title">{name}</h1>{reviews && reviewCount > 0 && <a className={reviewStyles.ratingLink} href="#reviews"><ReviewStars rating={reviews.summary.average}/><span>{reviews.summary.average.toFixed(1)} · {reviewCount} {reviewCount === 1 ? "review" : "reviews"}</span></a>}<div className={styles.meta}>{product.sku && <span>SKU: {product.sku}</span>}<span className={styles.stock}>{status}</span></div><ProductPrice type={product.__typename} price={price} regularPrice={displayPrice(product.regularPrice)} isSale={isSale}/>
    <ProductSeries tag={seriesTag?.slug ?? null} label={seriesTag?.name ?? null} currentSlug={slug}/>
    <ProductPurchase productId={product.databaseId} name={name} sku={product.sku} type={product.__typename} stockStatus={product.stockStatus ?? null} variations={variations} showSizingTool={showSizingTool} price={lowestPrice(product.price)}/>
    <div className={styles.benefits}><p><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M3 8h16v15H3zM19 13h5l5 6v4H19M8 23a3 3 0 1 0 0 6 3 3 0 0 0 0-6m16 0a3 3 0 1 0 0 6 3 3 0 0 0 0-6"/></svg><span><strong>Free U.S. Shipping</strong>on orders $39+</span></p><p><svg aria-hidden="true" viewBox="0 0 32 32"><path d="m16 3 11 4v9c0 7-11 13-11 13S5 23 5 16V7zM10 16l4 4 8-9"/></svg><span><strong>60-Day</strong>risk-free guarantee</span></p><p><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="12" r="8"/><path d="m12.5 12 2.5 2.5 4.5-5M11 18.5 8.5 29l7.5-4 7.5 4L21 18.5"/></svg><span><strong>1-Year</strong>warranty</span></p></div>
    {short && <p className={styles.short}>{short}</p>}
    <div className={styles.accordion}><details><summary>Description</summary><div className={styles.copy}>{description || short || name}</div></details><details><summary>Product specifications</summary><div className={styles.copy}><dl className={styles.specs}>{product.sku && <div><dt>SKU</dt><dd>{product.sku}</dd></div>}{attributes.map(item => <div key={item.name}><dt>{attributeLabel(item.name, item.label)}</dt><dd>{item.options?.map(optionLabel).join(", ")}</dd></div>)}</dl></div></details><details><summary>Shipping &amp; returns</summary><div className={styles.copy}><p>Free U.S. shipping on orders over $39.</p><p>60-day risk-free guarantee: return it within 60 days of delivery for a refund or an exchange.</p><Link href="/pages/shipping-returns#guarantee">Read our shipping &amp; returns policy</Link></div></details>{isRosary ? <details><summary>Care &amp; size</summary><div className={styles.copy}><p>Wipe your rosary with a soft, dry cloth, and let it dry completely if it gets wet. Take it off before showering, swimming or using perfume, lotions and household cleaners.</p><p>Store it on its own, laid flat or in a pouch, so the beads, chain and cord don't tangle.</p><p>See the description and specifications for this rosary's length, bead size and crucifix details.</p></div></details> : <details><summary>Care &amp; fit</summary><div className={styles.copy}><p>Wipe your piece with a soft, dry cloth after wearing, and take it off before showering, swimming or using lotions and household cleaners. Copper naturally darkens with wear; this patina is normal and can be cleaned.</p><p>Measure your wrist before you order and compare it with the length in the description.</p><Link href="/pages/care-instructions">Read the jewelry care guide</Link> <Link href="/pages/resize-bracelet">How to resize your bracelet</Link></div></details>}</div>
    {categories.length > 0 && <p className={styles.categories}>Collections: {categories.map(category => <Link key={category.slug} href={`/collections?category=${encodeURIComponent(category.slug)}`}>{category.name}</Link>)}</p>}
    {bundleCurrent && bundlePartner && <BundleOffer current={bundleCurrent} partner={bundlePartner} currency={currencyCode()}/>}</ProductConfigurationProvider></section></div>{reviews && <ProductReviews productId={product.databaseId} productName={name} initial={reviews} turnstileSiteKey={turnstileConfig()?.siteKey ?? ""}/>}<section className={styles.lower}><div><p className={styles.eyebrow}>Details make the difference</p><h2>A closer look at your piece.</h2><p>Explore the gallery for a closer view of the finish, construction and inside details. Refer to this product's description and specifications for confirmed information.</p><Link href="/collections">Explore the collections</Link></div>{isRosary ? <div><p className={styles.eyebrow}>Made for prayer</p><h2>Pray with it, wear it every day.</h2><p>New to the Rosary? Our step-by-step guide shows which prayer belongs on each bead, with every prayer in full and the mysteries for each day of the week.</p><Link href="/pages/how-to-pray-the-rosary">How to pray the Rosary</Link></div> : <div><p className={styles.eyebrow}>Before you choose</p><h2>Find the fit that feels right.</h2><p>Compare the listed measurements with your wrist size. Follow the adjustment guidance for the individual piece; different bracelet constructions fit differently.</p><Link href="/#guide">Read our care &amp; fit guide</Link></div>}</section></main></>
}
