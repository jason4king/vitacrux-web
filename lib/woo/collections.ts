import "server-only"
import { cache } from "react"
import { contentFetchCache } from "./cache"
import type { CatalogProduct } from "./catalog"

export type Collection = { databaseId: number; name: string; slug: string; productCount?: number; productCountMore?: boolean; image: { sourceUrl: string | null; altText: string | null } | null; parent: { node: { slug: string } } | null; products: { nodes: CatalogProduct[]; pageInfo: { hasNextPage: boolean } } }
// seoTitle: optional browser/search title when it should differ from the on-page title.
// theme: cross-cutting collections (e.g. Faith) that are not a product type; excluded from "Product type" filters.
export const collectionCopy: Record<string, { title: string; description: string; short: string; symbol: string; crop?: string; seoTitle?: string; theme?: boolean }> = {
  "copper-magnetic-bracelets": { title: "Copper Magnetic Bracelets", description: "Explore the Vitacrux copper magnetic bracelet collection, from linked silhouettes to open cuffs. Check each product for confirmed materials, wrist measurements and magnetic details.", short: "Find your everyday copper silhouette.", symbol: "01", crop: "0% 0%" },
  "link-bracelets": { title: "Link Bracelets", description: "Discover copper magnetic link bracelets with articulated silhouettes. Compare wearable lengths, clasp details and confirmed product specifications when available.", short: "Connected links. Considered details.", symbol: "02", crop: "0% 0%" },
  "cuff-bracelets": { title: "Cuff Bracelets", description: "Explore copper magnetic cuff bracelets, including clean and textured open silhouettes. Check individual fit and adjustment guidance before choosing a piece.", short: "An open silhouette with character.", symbol: "03", crop: "100% 0%" },
  "copper-magnetic-rings": { title: "Copper Magnetic Rings", description: "Explore the planned Vitacrux copper magnetic ring collection. Product availability, ring sizes and verified specifications will be published as pieces are added.", short: "A smaller expression of copper.", symbol: "04" },
  "copper-magnetic-necklaces": { title: "Copper Magnetic Necklaces", description: "Explore the planned Vitacrux copper magnetic necklace collection. Chain lengths, materials and magnetic details will be available with each published product.", short: "Copper, close to your everyday.", symbol: "05" },
  "copper-magnetic-anklets": { title: "Copper Magnetic Anklets", description: "Explore the planned Vitacrux copper magnetic anklet collection. Confirmed sizing, materials and availability will be listed when products are introduced.", short: "A finishing touch in warm copper.", symbol: "06" },
  "rosaries": { title: "Rosaries", seoTitle: "Catholic Rosary Necklaces for Men & Women", description: "Catholic rosary necklaces for men and women — Saint Michael paracord rosaries, silver-tone crucifix rosaries and pearl-look prayer beads for daily prayer, Confirmation and First Communion gifts.", short: "Prayer, held in your hands.", symbol: "07" },
  "magnetic-hematite-bracelets": { title: "Magnetic Hematite Bracelets", seoTitle: "Hematite Bracelets for Men & Women – Magnetic Hematite", description: "Shop hematite bracelets for men and women — polished dark-gray magnetic hematite (haematite) beads in classic, double-row and copper-accent designs. Free U.S. shipping over $39 and a 60-day guarantee.", short: "Polished hematite, everyday shine.", symbol: "09" },
  "faith-collection": { title: "Faith Collection", seoTitle: "Christian Jewelry & Rosaries", description: "Christian jewelry and rosaries from Vitacrux — cross bracelets, engraved scripture designs and prayer beads to keep your faith close every day.", short: "Keep your faith close.", symbol: "08", theme: true },
}

export const readCollections = cache(async (): Promise<Collection[]> => {
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  if (!["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error("Invalid local endpoint")
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, ...contentFetchCache, redirect: "error", signal: AbortSignal.timeout(10000), body: JSON.stringify({ query: `{ productCategories(first:100,where:{hideEmpty:false}) { nodes { databaseId name slug productIds: products(first:100) { nodes { databaseId } pageInfo { hasNextPage } } image { sourceUrl altText } parent { node { slug } } products(first:12) { nodes { __typename databaseId name slug sku image { sourceUrl altText } galleryImages(first:2) { nodes { sourceUrl altText } } ... on SimpleProduct { price(format:RAW) regularPrice(format:RAW) salePrice(format:RAW) stockStatus } ... on VariableProduct { price(format:RAW) regularPrice(format:RAW) salePrice(format:RAW) stockStatus } } pageInfo { hasNextPage } } } } }` }) })
  if (!response.ok) throw new Error("Categories unavailable")
  const result = await response.json()
  if (result.errors?.length || !Array.isArray(result.data?.productCategories?.nodes)) throw new Error("Invalid categories response")
  // productCount mirrors what the category page lists (includes products of child categories); capped at 100.
  return result.data.productCategories.nodes.filter((node: Collection) => node && Number.isInteger(node.databaseId) && Object.hasOwn(collectionCopy, node.slug) && Array.isArray(node.products?.nodes))
    .map(({ productIds, ...node }: Collection & { productIds?: { nodes?: unknown[]; pageInfo?: { hasNextPage?: boolean } } }) => ({ ...node, productCount: Array.isArray(productIds?.nodes) ? productIds.nodes.length : undefined, productCountMore: productIds?.pageInfo?.hasNextPage === true }))
})

export async function readCollectionProducts(slug: string, after: string | null = null) {
  if (!Object.hasOwn(collectionCopy, slug)) throw new Error("Unknown category")
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  if (!["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error("Invalid local endpoint")
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, ...contentFetchCache, redirect: "error", signal: AbortSignal.timeout(10000), body: JSON.stringify({ query: `query CollectionProducts($slug:ID!,$after:String) { productCategory(id:$slug,idType:SLUG) { products(first:12,after:$after) { nodes { __typename databaseId name slug sku image { sourceUrl altText } galleryImages(first:2) { nodes { sourceUrl altText } } ... on SimpleProduct { price(format:RAW) regularPrice(format:RAW) salePrice(format:RAW) stockStatus } ... on VariableProduct { price(format:RAW) regularPrice(format:RAW) salePrice(format:RAW) stockStatus } } pageInfo { hasNextPage endCursor } } } }`, variables: { slug, after } }) })
  if (!response.ok) throw new Error("Products unavailable")
  const result = await response.json()
  const products = result.data?.productCategory?.products
  if (result.errors?.length || !Array.isArray(products?.nodes) || typeof products.pageInfo?.hasNextPage !== "boolean") throw new Error("Invalid products response")
  return products as { nodes: CatalogProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } }
}
