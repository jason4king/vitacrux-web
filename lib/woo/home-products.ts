import "server-only"
import { catalogPricePresentation, readAudienceProducts, type CatalogProduct } from "./catalog"
import { matchesAudience } from "./audience-filters"
import { productListImages } from "./list-images"
import { spotlight, spotlightFirst } from "./spotlight"

export type HomeProductStyle = "link" | "cuff" | "other"
export type HomeProduct = {
  id: number
  name: string
  slug: string
  image: string | null
  secondaryImage: string | null
  alt: string
  style: HomeProductStyle
  bracelet: boolean
  faith: boolean
  hematite: boolean
  type: string
  price: { current: string; original: string | null; from: boolean }
}
export type HomeBestSellerTab = "men" | "women" | "rosaries"
export type HomeBestSellers = Record<HomeBestSellerTab, HomeProduct[]>
export type HomeSpotlight = HomeProduct & { eyebrow: string; title: string; copy: string; cta: string }
export type HomeProducts = { bestSellers: HomeBestSellers; collection: HomeProduct[]; spotlight: HomeSpotlight | null }

const braceletCategory = "copper-magnetic-bracelets"
const cuffCategory = "cuff-bracelets"
const faithCategory = "faith-collection"
const hematiteCategory = "magnetic-hematite-bracelets"
const rosaryCategory = "rosaries"
const inCategory = (product: CatalogProduct, slug: string) => !!product.productCategories?.nodes.some(category => category.slug === slug)
// Non-magnetic copper cuffs are filed only under Cuff Bracelets, not under Copper Magnetic Bracelets.
const isCopperBracelet = (product: CatalogProduct) => inCategory(product, braceletCategory) || inCategory(product, cuffCategory)

function toHomeProduct(product: CatalogProduct): HomeProduct {
  const { primary, secondary } = productListImages(product)
  const price = catalogPricePresentation(product)
  const slugs = product.productCategories?.nodes.map(category => category.slug) ?? []
  const style: HomeProductStyle = slugs.includes("link-bracelets") ? "link" : slugs.includes(cuffCategory) ? "cuff" : "other"
  return {
    id: product.databaseId,
    name: product.name ?? "Copper bracelet",
    slug: product.slug ?? "",
    image: primary,
    secondaryImage: secondary,
    alt: product.image?.altText || product.name || "Copper bracelet",
    style,
    bracelet: isCopperBracelet(product),
    faith: slugs.includes(faithCategory),
    hematite: slugs.includes(hematiteCategory),
    type: style === "link" ? "Link bracelet" : style === "cuff" ? "Cuff bracelet" : slugs.includes("rosaries") ? "Rosary" : slugs.includes(hematiteCategory) ? "Hematite bracelet" : "Copper bracelet",
    price: { current: price.current, original: price.original, from: price.from },
  }
}

// No sales history yet: products marked "Featured" in WooCommerce lead, highest "Menu order"
// (Product data → Advanced) first, the same order the catalog query uses, then the rest of the catalog fills each tab in its default order.
// The men's and women's tabs stay copper-only; the rosaries tab lists rosaries. The collection section lists the remaining copper
// bracelets, magnetic hematite bracelets and Faith Collection pieces (including
// rosaries) so the two sections don't repeat.
export async function readHomeProducts(bestSellerLimit = 3): Promise<HomeProducts | null> {
  const catalog = await readAudienceProducts().catch(() => null)
  if (!catalog) return null
  const pool = catalog
    .filter(product => product.slug && product.stockStatus !== "OUT_OF_STOCK" && (isCopperBracelet(product) || inCategory(product, faithCategory) || inCategory(product, hematiteCategory)))
    .map((product, index) => ({ product, index }))
    .sort((a, b) => Number(!!b.product.featured) - Number(!!a.product.featured)
      || (a.product.featured && b.product.featured ? (b.product.menuOrder ?? 0) - (a.product.menuOrder ?? 0) : 0)
      || a.index - b.index)
    .map(({ product }) => product)
  const bracelets = pool.filter(isCopperBracelet)
  const pick = (audience: "men" | "women") => bracelets.filter(product => matchesAudience(product, audience)).slice(0, bestSellerLimit)
  const men = pick("men"), women = pick("women")
  // The promoted product (lib/woo/spotlight.ts) leads the rosaries tab when it is a rosary.
  const rosaries = spotlightFirst(pool.filter(product => inCategory(product, rosaryCategory))).slice(0, bestSellerLimit)
  const shown = new Set([...men, ...women, ...rosaries].map(product => product.databaseId))
  const promotedSlug = spotlight?.slug
  const promoted = promotedSlug ? catalog.find(product => product.slug === promotedSlug && product.stockStatus !== "OUT_OF_STOCK") ?? null : null
  return {
    bestSellers: { men: men.map(toHomeProduct), women: women.map(toHomeProduct), rosaries: rosaries.map(toHomeProduct) },
    collection: pool.filter(product => !shown.has(product.databaseId)).map(toHomeProduct),
    spotlight: promoted && spotlight ? { ...toHomeProduct(promoted), eyebrow: spotlight.eyebrow, title: spotlight.title, copy: spotlight.copy, cta: spotlight.cta } : null,
  }
}
