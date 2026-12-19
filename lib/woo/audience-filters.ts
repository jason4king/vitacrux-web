import type { CatalogProduct } from "./catalog"
import { spotlightFirst } from "./spotlight"

const normalize = (value: string) => value.toLowerCase().trim().replace(/^pa_/, "").replace(/[ _]+/g, "-")
export function matchesAudience(product: CatalogProduct, audience: "men" | "women") {
  const values = (product.attributes?.nodes ?? []).filter(attribute => ["intended-for", "gender", "audience"].includes(normalize(attribute.name))).flatMap(attribute => attribute.options ?? []).map(normalize)
  const terms = [...(product.productCategories?.nodes ?? []), ...(product.productTags?.nodes ?? [])].map(term => normalize(term.slug))
  const aliases = audience === "men" ? ["men", "mens", "male", "for-men"] : ["women", "womens", "female", "for-women"]
  return [...values, ...terms].some(value => [...aliases, "unisex", "men-and-women", "men-women"].includes(value))
}
export function productColors(product: CatalogProduct) {
  return [...new Set((product.attributes?.nodes ?? []).filter(attribute => ["color", "colour"].includes(normalize(attribute.name))).flatMap(attribute => attribute.options ?? []).map(normalize))]
}
export function minimumProductPrice(product: CatalogProduct) {
  const prices = (product.price ?? "").split(",").map(value => value.trim()).filter(value => /^\d+(\.\d+)?$/.test(value)).map(Number)
  return prices.length ? Math.min(...prices) : null
}
export const sortOptions = { featured: "Featured", "name-asc": "Alphabetically, A–Z", "name-desc": "Alphabetically, Z–A", "price-asc": "Price, low to high", "price-desc": "Price, high to low" }
export function filterAudienceProducts(products: CatalogProduct[], filters: { category: string; colors: string[]; min: number | null; max: number | null; sort: string }) {
  const result = products.filter(product => {
    if (filters.category && !product.productCategories?.nodes.some(category => category.slug === filters.category)) return false
    if (filters.colors.length && !productColors(product).some(color => filters.colors.includes(color))) return false
    const price = minimumProductPrice(product)
    return (filters.min === null || (price !== null && price >= filters.min)) && (filters.max === null || (price !== null && price <= filters.max))
  })
  if (filters.sort.startsWith("name-")) result.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "") * (filters.sort === "name-desc" ? -1 : 1))
  if (filters.sort.startsWith("price-")) result.sort((a, b) => {
    const left = minimumProductPrice(a), right = minimumProductPrice(b)
    if (left === null) return right === null ? 0 : 1
    if (right === null) return -1
    return (left - right) * (filters.sort === "price-desc" ? -1 : 1)
  })
  return filters.sort === "featured" ? spotlightFirst(result) : result
}
