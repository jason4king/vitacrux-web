import "server-only"
import { cache } from "react"
import { contentFetchCache } from "./cache"

type Media = { sourceUrl: string | null; altText: string | null }
export type CatalogProduct = {
  __typename: string; databaseId: number; name: string | null; slug: string | null; sku: string | null
  image: Media | null; galleryImages: { nodes: Media[] | null } | null
  price?: string | null; stockStatus?: string | null
  featured?: boolean | null
  menuOrder?: number | null
  description?: string | null; shortDescription?: string | null
  regularPrice?: string | null; salePrice?: string | null
  attributes?: { nodes: { name: string; label?: string | null; options: string[] | null; variation?: boolean }[] }
  productCategories?: { nodes: { name: string; slug: string }[] }
  productTags?: { nodes: { name: string; slug: string }[] }
  variations?: { nodes: { databaseId: number; attributes: { nodes: { name: string; value: string }[] }; image: Media | null }[] }
  crossSell?: { nodes: ({ slug: string | null } | null)[] | null } | null
  productVideo?: { url: string; posterUrl: string | null; uploadDate: string | null } | null
}
type Page = { products: { nodes: CatalogProduct[]; pageInfo: { hasNextPage: boolean; endCursor: string | null } } }
const fields = `__typename databaseId name slug sku image { sourceUrl altText }
  galleryImages(first: 50) { nodes { sourceUrl altText } }
  ... on SimpleProduct { price(format: RAW) regularPrice(format: RAW) salePrice(format: RAW) stockStatus }
  ... on VariableProduct { price(format: RAW) regularPrice(format: RAW) salePrice(format: RAW) stockStatus }`

function configuration() {
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  // This initial application is only approved to read the local Woo backend.
  if (!["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error("Local Woo configuration is invalid")
  const currency = process.env.WOO_STORE_CURRENCY?.toUpperCase()
  if (!currency || !Intl.supportedValuesOf("currency").includes(currency)) throw new Error("Store currency is not configured")
  return { endpoint: endpoint.href, currency }
}
async function requestData(query: string, variables: Record<string, unknown>) {
  const { endpoint } = configuration()
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }), ...contentFetchCache, redirect: "error", signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error("Woo HTTP request failed")
  const result = await response.json()
  if (result.errors?.length || !result.data || typeof result.data !== "object") throw new Error("Woo query failed")
  return result.data as Record<string, any>
}
async function request(query: string, variables: Record<string, unknown>): Promise<Page> {
  const data = await requestData(query, variables)
  if (!Array.isArray(data.products?.nodes)) throw new Error("Woo query failed")
  for (const product of data.products.nodes) {
    if (!product || !Number.isInteger(product.databaseId) || typeof product.__typename !== "string") throw new Error("Invalid product response")
  }
  return data as unknown as Page
}
export function currencyCode() { return configuration().currency }
export function readProducts(after: string | null = null) {
  return request(`query Catalog($after: String) { products(first:12,after:$after) { nodes { ${fields} } pageInfo { hasNextPage endCursor } } }`, { after })
}
export const readAudienceProducts = cache(async () => {
  const products: CatalogProduct[] = []
  const seen = new Set<string>()
  let after: string | null = null
  do {
    const page = await request(`query AudienceCatalog($after:String) { products(first:100,after:$after) { nodes { ${fields} featured menuOrder productCategories(first:100) { nodes { name slug } } productTags(first:100) { nodes { name slug } } ... on ProductWithAttributes { attributes { nodes { name options } } } } pageInfo { hasNextPage endCursor } } }`, { after })
    products.push(...page.products.nodes)
    if (!page.products.pageInfo.hasNextPage) break
    const cursor = page.products.pageInfo.endCursor
    if (!cursor || seen.has(cursor)) throw new Error("Catalog pagination failed")
    seen.add(cursor)
    after = cursor
  } while (true)
  return products
})
export const readProduct = cache(async (slug: string) => {
  const result = await request(`query Product($slug: String!) { products(first:1,where:{slugIn:[$slug]}) { nodes { ${fields} description shortDescription productCategories { nodes { name slug } } productTags { nodes { name slug } } ... on ProductWithAttributes { attributes { nodes { name label options variation } } } ... on SimpleProduct { regularPrice(format: RAW) salePrice(format: RAW) crossSell { nodes { slug } } productVideo { url posterUrl uploadDate } } ... on VariableProduct { regularPrice(format: RAW) salePrice(format: RAW) crossSell { nodes { slug } } productVideo { url posterUrl uploadDate } variations(first:100) { nodes { databaseId attributes { nodes { name value } } image { sourceUrl altText } } } } } pageInfo { hasNextPage endCursor } } }`, { slug })
  return result.products.nodes[0] ?? null
})
export const readProductSeries = cache(async (tag: string) => {
  // Series are curated in Woo with a shared product tag named style-family-<slug>.
  // Query only after validating the exact tag convention, so ordinary tags never
  // accidentally turn into a product selector.
  if (!/^style-family-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tag)) return []
  const data = await requestData(`query ProductSeries($slug: ID!) { productTag(id:$slug,idType:SLUG) { products(first:50) { nodes { __typename databaseId name slug image { sourceUrl altText } } pageInfo { hasNextPage endCursor } } } }`, { slug: tag })
  const products = data.productTag?.products?.nodes
  if (!Array.isArray(products)) return []
  for (const product of products) {
    if (!product || !Number.isInteger(product.databaseId) || typeof product.__typename !== "string") throw new Error("Invalid product series response")
  }
  return products.filter((product: CatalogProduct) => typeof product.slug === "string" && !!product.slug) as CatalogProduct[]
})
export type FeedVariation = {
  databaseId: number; sku: string | null; price: string | null; regularPrice: string | null; salePrice: string | null
  stockStatus: string | null; image: Media | null; attributes: { nodes: { name: string; value: string }[] } | null
}
export type FeedProduct = Omit<CatalogProduct, "variations"> & { variations?: { nodes: FeedVariation[] } }
// Every published product with what the Google Merchant Center feed needs.
export async function readFeedProducts() {
  const products: FeedProduct[] = []
  const seen = new Set<string>()
  let after: string | null = null
  do {
    const page = await request(`query FeedCatalog($after:String) { products(first:100,after:$after) { nodes { ${fields} description shortDescription productCategories(first:100) { nodes { name slug } } ... on ProductWithAttributes { attributes { nodes { name options variation } } } ... on VariableProduct { variations(first:100) { nodes { databaseId sku price(format: RAW) regularPrice(format: RAW) salePrice(format: RAW) stockStatus image { sourceUrl altText } attributes { nodes { name value } } } } } } pageInfo { hasNextPage endCursor } } }`, { after })
    products.push(...page.products.nodes as FeedProduct[])
    if (!page.products.pageInfo.hasNextPage) break
    const cursor = page.products.pageInfo.endCursor
    if (!cursor || seen.has(cursor)) throw new Error("Catalog pagination failed")
    seen.add(cursor)
    after = cursor
  } while (true)
  return products
}
export function publicImage(url: string | null | undefined) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash) return null
    return parsed.href
  } catch { return null }
}
export function displayPrice(raw: string | null | undefined) {
  return raw && /^\d+(\.\d+)?$/.test(raw) ? `${currencyCode()} ${raw}` : "Price unavailable"
}
export function displayCatalogPrice(raw: string | null | undefined) {
  if (!raw) return "Price unavailable"
  const values = raw.split(",").map(value => value.trim())
  if (values.some(value => !/^\d+(\.\d+)?$/.test(value))) return "Price unavailable"
  const amount = Math.min(...values.map(Number))
  if (!Number.isFinite(amount)) return "Price unavailable"
  const formatted = new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode() }).format(amount)
  return values.length > 1 ? `From ${formatted}` : formatted
}
export function catalogPricePresentation(product: Pick<CatalogProduct, "price" | "regularPrice">) {
  const values = (raw: string | null | undefined) => {
    if (!raw) return null
    const parsed = raw.split(",").map(value => value.trim())
    if (parsed.some(value => !/^\d+(\.\d+)?$/.test(value))) return null
    return parsed.map(Number)
  }
  const prices = values(product.price)
  if (!prices?.length) return { current: "Price unavailable", original: null, savingsPercent: null, from: false }
  const index = prices.indexOf(Math.min(...prices))
  const amount = prices[index]
  const currency = currencyCode()
  const format = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value)
  const regularPrices = values(product.regularPrice)
  const regular = regularPrices?.[index] ?? (regularPrices?.length === 1 ? regularPrices[0] : null)
  const onSale = regular !== null && regular !== undefined && regular > amount
  return {
    current: format(amount),
    original: onSale ? format(regular) : null,
    savingsPercent: onSale ? Math.round((regular - amount) / regular * 100) : null,
    from: prices.length > 1,
  }
}
