import "server-only"
import { catalogPricePresentation, readAudienceProducts, type CatalogProduct } from "./catalog"
import { matchesAudience } from "./audience-filters"
import { productListImages } from "./list-images"

export type HomeProductStyle = "link" | "cuff" | "other"
export type HomeProduct = {
  id: number
  name: string
  slug: string
  image: string | null
  secondaryImage: string | null
  alt: string
  style: HomeProductStyle
  type: string
  price: { current: string; original: string | null; from: boolean }
}
export type HomeBestSellers = Record<"men" | "women", HomeProduct[]>
export type HomeProducts = { bestSellers: HomeBestSellers; collection: HomeProduct[] }

const braceletCategory = "copper-magnetic-bracelets"

function toHomeProduct(product: CatalogProduct): HomeProduct {
  const { primary, secondary } = productListImages(product)
  const price = catalogPricePresentation(product)
  const slugs = product.productCategories?.nodes.map(category => category.slug) ?? []
  const style: HomeProductStyle = slugs.includes("link-bracelets") ? "link" : slugs.includes("cuff-bracelets") ? "cuff" : "other"
  return {
    id: product.databaseId,
    name: product.name ?? "Copper bracelet",
    slug: product.slug ?? "",
    image: primary,
    secondaryImage: secondary,
    alt: product.image?.altText || product.name || "Copper bracelet",
    style,
    type: style === "link" ? "Link bracelet" : style === "cuff" ? "Cuff bracelet" : "Copper bracelet",
    price: { current: price.current, original: price.original, from: price.from },
  }
}

// No sales history yet: products marked "Featured" in WooCommerce lead,
// then the rest of the catalog fills each tab in its default order.
// The collection section lists the remaining bracelets so the two sections don't repeat.
export async function readHomeProducts(bestSellerLimit = 3): Promise<HomeProducts | null> {
  const catalog = await readAudienceProducts().catch(() => null)
  if (!catalog) return null
  const bracelets = catalog
    .filter(product => product.slug && product.stockStatus !== "OUT_OF_STOCK" && product.productCategories?.nodes.some(category => category.slug === braceletCategory))
    .map((product, index) => ({ product, index }))
    .sort((a, b) => Number(!!b.product.featured) - Number(!!a.product.featured) || a.index - b.index)
    .map(({ product }) => product)
  const pick = (audience: "men" | "women") => bracelets.filter(product => matchesAudience(product, audience)).slice(0, bestSellerLimit)
  const men = pick("men"), women = pick("women")
  const shown = new Set([...men, ...women].map(product => product.databaseId))
  return {
    bestSellers: { men: men.map(toHomeProduct), women: women.map(toHomeProduct) },
    collection: bracelets.filter(product => !shown.has(product.databaseId)).map(toHomeProduct),
  }
}
