import ProductListImage from "@/components/product-list-image"
import { productListImages } from "@/lib/woo/list-images"
import Link from "next/link"
import { readAudienceProducts, catalogPricePresentation } from "@/lib/woo/catalog"
import { matchesAudience, productColors, filterAudienceProducts, sortOptions } from "@/lib/woo/audience-filters"
import { collectionCopy } from "@/lib/woo/collections"
import { CollectionsShell } from "./shell"
import AutoFilterForm from "./auto-filter-form"
import styles from "./audience.module.css"

export type AudienceParams = { [key: string]: string | string[] | undefined }
const single = (value: string | string[] | undefined) => typeof value === "string" ? value : ""
const amount = (value: string) => /^\d+(\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value)) ? Number(value) : null
const label = (value: string) => value.replace(/-/g, " ").replace(/\b\w/g, letter => letter.toUpperCase())

export default async function AudienceCollection({ audience, params }: { audience: "men" | "women"; params: AudienceParams }) {
  const title = audience === "men" ? "Men’s Copper Magnetic Jewelry" : "Women’s Copper Magnetic Jewelry"
  const base = `/collections/${audience}`
  const catalog = await readAudienceProducts().catch(() => null)
  const products = catalog?.filter(product => matchesAudience(product, audience)) ?? []
  // Product type filter lists only product-type categories, not theme collections such as Faith Collection.
  const categories = [...new Map(products.flatMap(product => product.productCategories?.nodes ?? []).filter(category => !collectionCopy[category.slug]?.theme).map(category => [category.slug, category])).values()]
  const colors = [...new Set(products.flatMap(productColors))].sort()
  const category = single(params.category)
  const selectedColors = (Array.isArray(params.color) ? params.color : params.color ? [params.color] : []).filter(color => colors.includes(color))
  const min = amount(single(params.min)), max = amount(single(params.max))
  const sort = Object.hasOwn(sortOptions, single(params.sort)) ? single(params.sort) : "featured"
  const filtered = filterAudienceProducts(products, { category, colors: selectedColors, min, max, sort })
  const parsedPage = Number(single(params.page))
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const pageSize = 12
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const visible = filtered.slice((page - 1) * pageSize, page * pageSize)
  const pageHref = (next: number) => {
    const query = new URLSearchParams()
    if (category) query.set("category", category)
    selectedColors.forEach(color => query.append("color", color))
    if (min !== null) query.set("min", String(min))
    if (max !== null) query.set("max", String(max))
    if (sort !== "featured") query.set("sort", sort)
    if (next > 1) query.set("page", String(next))
    return base + (query.size ? `?${query}` : "")
  }
  const structured = { "@context": "https://schema.org", "@type": "CollectionPage", name: title, description: `Browse Vitacrux copper magnetic jewelry for ${audience}. Compare styles, colors and prices.` }
  return <CollectionsShell title={audience === "men" ? "Men" : "Women"}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }}/>
    <section className={styles.intro}><p>THE VITACRUX COLLECTION</p><h1>{title}</h1><span>Copper pieces for your everyday style. Find your fit, finish and favorite silhouette.</span><nav aria-label="Shop by audience"><Link href="/collections/men" aria-current={audience === "men" ? "page" : undefined}>Men</Link><Link href="/collections/women" aria-current={audience === "women" ? "page" : undefined}>Women</Link><Link href="/collections">All collections</Link></nav></section>
    <div className={styles.layout}>
      <aside className={styles.sidebar}><details open><summary>Filters</summary><AutoFilterForm key={JSON.stringify(params)} action={base} names={["category", "color", "min", "max"]}>
        <fieldset><legend>Product type</legend><label><input type="radio" name="category" value="" defaultChecked={!category}/>All products <small>{products.length}</small></label>{categories.map(item => <label key={item.slug}><input type="radio" name="category" value={item.slug} defaultChecked={category === item.slug}/>{item.name}<small>{products.filter(product => product.productCategories?.nodes.some(term => term.slug === item.slug)).length}</small></label>)}</fieldset>
        {colors.length > 0 && <fieldset><legend>Color</legend>{colors.map(color => <label key={color}><input type="checkbox" name="color" value={color} defaultChecked={selectedColors.includes(color)}/>{label(color)}</label>)}</fieldset>}
        <fieldset><legend>Price (USD)</legend><div className={styles.priceFields}><label>From<input aria-label="Minimum price" type="number" name="min" min="0" step="0.01" placeholder="0" defaultValue={min ?? ""}/></label><span>–</span><label>To<input aria-label="Maximum price" type="number" name="max" min="0" step="0.01" placeholder="Any" defaultValue={max ?? ""}/></label></div></fieldset>
      </AutoFilterForm></details></aside>
      <section className={styles.results} aria-label="Products"><div className={styles.toolbar}><p aria-live="polite">{filtered.length} {filtered.length === 1 ? "product" : "products"}</p><AutoFilterForm key={JSON.stringify(params)} action={base} names={["sort"]} className={styles.sort}>
        <label htmlFor="audience-sort">Sort by</label><select id="audience-sort" name="sort" defaultValue={sort}>{Object.entries(sortOptions).map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select>
      </AutoFilterForm></div>
      {!catalog ? <div className={styles.empty}><h2>Products are temporarily unavailable</h2><p>Please try again shortly.</p><Link href={base}>Try again</Link></div> : visible.length === 0 ? <div className={styles.empty}><h2>{products.length === 0 ? "This collection is coming together." : "No products match your selection."}</h2><p>{products.length === 0 ? "Explore our available collections while new pieces are added." : "Try another product type, color or price range."}</p><Link href={products.length === 0 ? "/collections" : base}>{products.length === 0 ? "Explore all collections" : "Reset filters"}</Link></div> : <div className={styles.grid}>{visible.map((product, index) => {
        const { primary: image, secondary } = productListImages(product), price = catalogPricePresentation(product)
        return <article className={styles.product} key={product.databaseId}><Link href={`/products/${product.slug}`} className={styles.productLink}><div className={styles.image}>{image ? <ProductListImage eager={index < 2} src={image} secondarySrc={secondary} alt={product.image?.altText || product.name || "Copper jewelry"} sizes="(max-width:600px) 44vw,(max-width:1000px) 35vw,25vw"/> : <span>V</span>}</div><h2>{product.name}</h2></Link><div className={styles.price}>{price.from && <small>From</small>}<strong>{price.current}</strong>{price.original && <del>{price.original}</del>}{price.savingsPercent !== null && <span>Save {price.savingsPercent}%</span>}</div><Link className={styles.view} href={`/products/${product.slug}`}>View options <span aria-hidden="true">→</span></Link></article>
      })}</div>}
      {filtered.length > pageSize && <nav className={styles.pagination} aria-label="Product pages">{page > 1 && <Link href={pageHref(page - 1)}>← Previous</Link>}<span>Page {page} of {pageCount}</span>{page < pageCount && <Link href={pageHref(page + 1)}>Next →</Link>}</nav>}
      </section>
    </div>
  </CollectionsShell>
}
