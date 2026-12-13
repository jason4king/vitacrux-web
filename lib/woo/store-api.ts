import "server-only"
import { contentFetchCache } from "./cache"

function storeApiUrl(path: string) {
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  if (!["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error("Local Woo Store API configuration is invalid")
  const [route, query = ""] = path.replace(/^\/+/, "").split("?", 2)
  endpoint.pathname = `/wp-json/wc/store/v1/${route}`
  endpoint.search = query ? `?${query}` : ""
  endpoint.hash = ""
  return endpoint
}

// `cached` is only for anonymous catalog reads (no cart token, GET); cart and checkout calls stay no-store.
export async function storeApiRequest(path: string, options: { method?: string; body?: unknown; cartToken?: string; cached?: boolean } = {}) {
  const url = storeApiUrl(path)
  const headers = new Headers({ Accept: "application/json" })
  if (options.cartToken) headers.set("Cart-Token", options.cartToken)
  if (options.body !== undefined) headers.set("Content-Type", "application/json")
  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    ...(options.cached && !options.cartToken && (options.method ?? "GET") === "GET" ? contentFetchCache : { cache: "no-store" as const }),
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  })
  let data: unknown
  try { data = await response.json() } catch { data = null }
  return { response, data, cartToken: response.headers.get("Cart-Token") }
}

export type StoreVariation = {
  id: number
  parent: number
  name: string
  sku: string
  is_in_stock: boolean
  is_purchasable: boolean
  prices: { price: string; regular_price: string | null; sale_price: string | null; currency_code: string; currency_minor_unit: number }
  attributes: { name: string; value: string }[]
  image: { sourceUrl: string | null; altText: string | null } | null
}

export async function readProductVariations(parentId: number, graphqlVariations: { databaseId: number; attributes: { nodes: { name: string; value: string }[] }; image: { sourceUrl: string | null; altText: string | null } | null }[] = []): Promise<StoreVariation[]> {
  if (!Number.isSafeInteger(parentId) || parentId < 1) return []
  const graphqlAttributes = new Map(graphqlVariations.map(variation => [variation.databaseId, variation.attributes.nodes]))
  const graphqlImages = new Map(graphqlVariations.map(variation => [variation.databaseId, variation.image]))
  const { response, data } = await storeApiRequest(`products?type=variation&parent=${parentId}&per_page=100`, { cached: true })
  if (!response.ok || !Array.isArray(data)) return []
  return data.flatMap((item: unknown) => {
    if (!item || typeof item !== "object") return []
    const row = item as Record<string, unknown>
    const prices = row.prices && typeof row.prices === "object" ? row.prices as Record<string, unknown> : null
    const storeAttributes = Array.isArray(row.attributes) ? row.attributes.flatMap((attribute: unknown) => {
      if (!attribute || typeof attribute !== "object") return []
      const value = attribute as Record<string, unknown>
      return typeof value.name === "string" && typeof value.value === "string" && value.value ? [{ name: value.name, value: value.value }] : []
    }) : []
    if (!Number.isSafeInteger(row.id) || row.parent !== parentId || !prices || typeof prices.price !== "string" || typeof prices.currency_code !== "string" || !Number.isInteger(prices.currency_minor_unit)) return []
    const attributes = storeAttributes.length ? storeAttributes : graphqlAttributes.get(row.id as number) ?? []
    return [{
      id: row.id as number,
      parent: parentId,
      name: typeof row.name === "string" ? row.name : "",
      sku: typeof row.sku === "string" ? row.sku : "",
      is_in_stock: row.is_in_stock === true,
      is_purchasable: row.is_purchasable === true,
      prices: {
        price: prices.price,
        regular_price: typeof prices.regular_price === "string" ? prices.regular_price : null,
        sale_price: typeof prices.sale_price === "string" ? prices.sale_price : null,
        currency_code: prices.currency_code,
        currency_minor_unit: prices.currency_minor_unit as number,
      },
      attributes,
      image: graphqlImages.get(row.id as number) ?? null,
    }]
  })
}
