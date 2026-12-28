import Image from "next/image"
import Link from "next/link"
import { wristRange, type ProductCardRef } from "@/lib/blog-content"
import { catalogPricePresentation, publicImage, readProduct } from "@/lib/woo/catalog"
import { plainText } from "@/lib/woo/product-content"
import styles from "./blog.module.css"

const stockLabels: Record<string, string> = { IN_STOCK: "In stock", OUT_OF_STOCK: "Out of stock", ON_BACKORDER: "Available on backorder" }

// Product cards inside an article. Price, stock, image and wrist range always come from WooCommerce;
// a product that is unpublished or can't be read is left out.
export default async function ProductCards({ items }: { items: ProductCardRef[] }) {
  const loaded = await Promise.all(items.map(async item => ({ item, product: await readProduct(item.slug).catch(() => null) })))
  const cards = loaded.flatMap(({ item, product }) => product ? [{ item, product }] : [])
  if (!cards.length) return null
  return <ul className={styles.productCards}>{cards.map(({ item, product }) => {
    const name = item.label || product.name || "Vitacrux bracelet"
    const image = publicImage(product.image?.sourceUrl)
    const price = catalogPricePresentation(product)
    const wrist = wristRange(plainText(product.shortDescription))
    const stock = stockLabels[product.stockStatus ?? ""]
    return <li key={product.databaseId} className={styles.productCard}>
      <div className={styles.productCardImage}>{image && <Image src={image} alt={product.image?.altText || product.name || name} fill sizes="(max-width:650px) 90vw,240px"/>}</div>
      <h3>{name}</h3>
      <p className={styles.productCardPrice}>{price.from && <span>From</span>}<strong>{price.current}</strong>{price.original && <del>{price.original}</del>}</p>
      {wrist && <p>Fits wrists {wrist}</p>}
      {stock && <p>{stock}</p>}
      <Link href={`/products/${item.slug}`} aria-label={`View bracelet: ${name}`}>View bracelet</Link>
    </li>
  })}</ul>
}
