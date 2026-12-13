import Image from "next/image"
import Link from "next/link"
import { publicImage, readProductSeries, type CatalogProduct } from "@/lib/woo/catalog"
import styles from "./product.module.css"

function seriesHeading(name: string | null, tag: string) {
  if (tag === "style-family-3x-strength-legacy" && (!name || name === tag)) return "3X Strength: Legacy"
  return name || tag.replace(/^style-family-/, "").replace(/-/g, " ")
}

export default async function ProductSeries({ tag, label, currentSlug }: { tag: string | null; label: string | null; currentSlug: string }) {
  if (!tag || !/^style-family-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag)) return null

  let products: CatalogProduct[]
  try {
    products = await readProductSeries(tag)
  } catch {
    return <p className={styles.seriesStatus} role="status">This style collection is temporarily unavailable.</p>
  }

  if (products.length < 2) return null

  return <section className={styles.series} aria-labelledby="product-series-title">
    <h2 id="product-series-title">{seriesHeading(label, tag)}</h2>
    <div className={styles.seriesGrid}>
      {products.map(product => {
        const slug = product.slug!
        const selected = slug === currentSlug
        const imageUrl = publicImage(product.image?.sourceUrl)
        const name = product.name || "Product name unavailable"
        return <Link
          key={product.databaseId}
          className={styles.seriesItem}
          data-current={selected ? "true" : undefined}
          href={`/products/${encodeURIComponent(slug)}`}
          aria-current={selected ? "page" : undefined}
          aria-label={`${name}${selected ? ", current style" : ", view style"}`}
          title={name}
        >
          <span className={styles.seriesImage}>
            {imageUrl ? <Image src={imageUrl} alt={product.image?.altText || name} fill sizes="(max-width: 700px) 22vw, 72px" /> : <span className={styles.seriesPlaceholder}>Image unavailable</span>}
          </span>
        </Link>
      })}
    </div>
  </section>
}
