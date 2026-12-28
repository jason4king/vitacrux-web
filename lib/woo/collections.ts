import "server-only"
import { cache } from "react"
import { contentFetchCache } from "./cache"
import type { CatalogProduct } from "./catalog"

export type Collection = { databaseId: number; name: string; slug: string; productCount?: number; productCountMore?: boolean; image: { sourceUrl: string | null; altText: string | null } | null; parent: { node: { slug: string } } | null; products: { nodes: CatalogProduct[]; pageInfo: { hasNextPage: boolean } } }
// seoTitle: optional browser/search title when it should differ from the on-page title.
// theme: cross-cutting collections (e.g. Faith) that are not a product type; excluded from "Product type" filters.
// guides: optional line of text and article links shown under the products.
// about: optional buying-guide copy shown below the products.
export const collectionCopy: Record<string, { title: string; description: string; short: string; symbol: string; crop?: string; seoTitle?: string; theme?: boolean; guides?: (string | { href: string; label: string })[]; about?: { heading: string; paragraphs: string[] } }> = {
  "copper-magnetic-bracelets": { title: "Copper Magnetic Bracelets", description: "Copper magnetic bracelets for men and women — link bracelets, open cuffs, cross and Bible verse designs set with neodymium magnets. Free U.S. shipping over $39 and a 60-day guarantee.", short: "Find your everyday copper silhouette.", symbol: "01", crop: "0% 0%", guides: ["New to copper? See ", { href: "/blog/which-wrist-to-wear-copper-bracelet", label: "which wrist to wear a copper bracelet on" }, " and ", { href: "/blog/how-to-tell-if-copper-is-real", label: "how to tell if copper is real" }, "."] },
  "link-bracelets": { title: "Link Bracelets", description: "Copper magnetic link bracelets for men and women — bold hexagon, sculpted leaf, cross and Bible verse link designs in copper and two-tone black. Free U.S. shipping over $39.", short: "Connected links. Considered details.", symbol: "02", crop: "0% 0%" },
  "cuff-bracelets": { title: "Cuff Bracelets", description: "Open copper magnetic cuff bracelets for men and women — hammered, heart, cross, Celtic Tree of Life and Serenity Prayer designs that slip on easily. Free U.S. shipping over $39.", short: "An open silhouette with character.", symbol: "03", crop: "100% 0%" },
  "copper-magnetic-rings": { title: "Copper Magnetic Rings", description: "Copper magnetic rings for men and women, starting with our engraved vintage Tree of Life ring. Free U.S. shipping over $39 and a 60-day guarantee.", short: "A smaller expression of copper.", symbol: "04" },
  "copper-magnetic-necklaces": { title: "Copper Magnetic Necklaces", description: "Copper magnetic necklaces from Vitacrux are coming soon. In the meantime, browse our rosary necklaces and copper magnetic bracelets.", short: "Copper, close to your everyday.", symbol: "05" },
  "copper-magnetic-anklets": { title: "Magnetic Anklets", description: "Magnetic anklets for women, including our adjustable stainless steel heart ankle bracelet in silver or silver and gold. Free U.S. shipping over $39.", short: "A finishing touch in warm copper.", symbol: "06" },
  "rosaries": { title: "Rosaries", seoTitle: "Catholic Rosary Necklaces for Men & Women", description: "Catholic rosary necklaces for men and women — Saint Michael paracord rosaries, silver-tone crucifix rosaries and pearl-look prayer beads for daily prayer, Confirmation and First Communion gifts.", short: "Prayer, held in your hands.", symbol: "07" },
  "mens-rosaries": { title: "Men's Rosaries", seoTitle: "Men's Rosaries – Saint Michael & Combat Rosary Necklaces", description: "Rosaries for men, built for everyday carry — Saint Michael paracord combat rosaries with 10 mm stainless steel beads and a Saint Benedict crucifix, and a silver-tone Saint Michael rosary. Free U.S. shipping over $39.", short: "Rugged rosaries for everyday carry.", symbol: "07", theme: true, about: { heading: "Choosing a rosary for men", paragraphs: [
    "Many men want a rosary they can carry every day — in a pocket, on a truck mirror or around the neck — without worrying about breaking it. That is why our men's rosaries use tough materials: knotted paracord, stainless steel beads and metal crucifixes, with beads large enough to count easily by touch.",
    "Saint Michael the Archangel is the patron saint of soldiers, police officers and first responders, which makes a Saint Michael rosary a popular choice for men who serve and a meaningful gift for Confirmation, Father's Day or a deployment.",
    "Combat rosaries take their name from the rugged rosaries carried by Catholic soldiers. Our paracord rosary follows that tradition: 53 Hail Mary beads in 10 mm stainless steel, six shield cross Our Father beads, a Saint Michael centerpiece and a Saint Benedict crucifix, about 22 inches long.",
  ] } },
  "magnetic-hematite-bracelets": { title: "Magnetic Hematite Bracelets", seoTitle: "Hematite Bracelets for Men & Women – Magnetic Hematite", description: "Shop hematite bracelets for men and women — polished dark-gray magnetic hematite (haematite) beads in classic, double-row and copper-accent designs. Free U.S. shipping over $39 and a 60-day guarantee.", short: "Polished hematite, everyday shine.", symbol: "09", guides: ["Not sure about bead size or fit? Read ", { href: "/blog/hematite-bracelets-guide", label: "how to choose a hematite bracelet" }, "."] },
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
