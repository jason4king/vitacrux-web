import "server-only"
import { currencyCode, publicImage, readFeedProducts, type FeedProduct, type FeedVariation } from "@/lib/woo/catalog"
import { optionLabel, plainText } from "@/lib/woo/product-content"
import { siteUrl } from "@/lib/site-url"

// Google Merchant Center product feed (RSS 2.0 with the g: namespace), built from WooCommerce.
// Spec: https://support.google.com/merchants/answer/7052112
// Variable products become one item per variation, grouped by item_group_id; each variation
// links to its product page with ?variant=<id>, which preselects that option on the page.

const BRAND = "Vitacrux"
export type FeedItem = Record<string, string | string[]>
type Item = FeedItem

function escapeXml(value: string) {
  // Drop characters XML 1.0 does not allow, then escape markup.
  return value.replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
}
function clip(value: string, max: number) {
  const chars = Array.from(value)
  return chars.length <= max ? value : chars.slice(0, max - 1).join("").trimEnd() + "…"
}
function amount(raw: string | null | undefined) {
  if (!raw) return null
  const values = raw.split(",").map(value => value.trim())
  if (values.some(value => !/^\d+(\.\d+)?$/.test(value))) return null
  const lowest = Math.min(...values.map(Number))
  return Number.isFinite(lowest) && lowest > 0 ? lowest : null
}
function priceFields(price: string | null | undefined, regular: string | null | undefined, currency: string): Item | null {
  const current = amount(price)
  if (current === null) return null
  const original = amount(regular)
  const format = (value: number) => `${value.toFixed(2)} ${currency}`
  return original !== null && original > current ? { "g:price": format(original), "g:sale_price": format(current) } : { "g:price": format(current) }
}
function availability(stockStatus: string | null | undefined) {
  // Backorders would need an availability_date, so they are listed as out of stock.
  return stockStatus === "IN_STOCK" ? "in_stock" : "out_of_stock"
}
function attributeOptions(product: FeedProduct, name: string) {
  return product.attributes?.nodes.find(attribute => attribute.name === name)?.options ?? []
}
function gender(product: FeedProduct) {
  const audience = new Set(attributeOptions(product, "pa_intended-for").map(value => value.toLowerCase()))
  if (audience.has("unisex") || (audience.has("men") && audience.has("women"))) return "unisex"
  if (audience.has("men")) return "male"
  if (audience.has("women")) return "female"
  const name = (product.name ?? "").toLowerCase()
  const men = /\bmen\b/.test(name), women = /\bwomen\b/.test(name)
  return men && !women ? "male" : women && !men ? "female" : "unisex"
}
function material(product: FeedProduct) {
  const known: Record<string, string> = { "pure-copper": "Copper", "stainless-steel": "Stainless Steel", hematite: "Hematite" }
  const values = attributeOptions(product, "pa_material").map(value => known[value] ?? optionLabel(value))
  return values.length ? clip(values.slice(0, 3).join("/"), 200) : null
}
function productColor(product: FeedProduct) {
  const colors = attributeOptions(product, "pa_color").map(optionLabel)
  if (colors.length) return colors.slice(0, 3).join("/")
  return attributeOptions(product, "pa_material").includes("pure-copper") ? "Copper" : null
}
const JEWELRY = "Apparel & Accessories > Jewelry"
function googleCategory(product: FeedProduct) {
  const slugs = new Set(product.productCategories?.nodes.map(category => category.slug) ?? [])
  if (slugs.has("copper-magnetic-rings")) return `${JEWELRY} > Rings`
  if (slugs.has("rosaries")) return `${JEWELRY} > Necklaces`
  if (["copper-magnetic-bracelets", "link-bracelets", "cuff-bracelets", "magnetic-hematite-bracelets"].some(slug => slugs.has(slug))) return `${JEWELRY} > Bracelets`
  // Faith-collection extras that are not worn, such as commemorative coins.
  if (/\bcoins?\b/i.test(product.name ?? "")) return "Arts & Entertainment > Hobbies & Creative Arts > Collectibles > Collectible Coins & Currency"
  return JEWELRY
}
function productType(product: FeedProduct, apparel: boolean) {
  const name = (product.productCategories?.nodes ?? []).map(category => category.name).find(Boolean)
  const root = apparel ? "Jewelry" : "Gifts"
  return clip(name ? `${root} > ${name}` : root, 750)
}
function images(product: FeedProduct, lead: string | null) {
  const seen = new Set<string>()
  const urls: string[] = []
  for (const url of [lead, publicImage(product.image?.sourceUrl), ...(product.galleryImages?.nodes ?? []).map(image => publicImage(image.sourceUrl))]) {
    if (url && !seen.has(url)) { seen.add(url); urls.push(url) }
  }
  return urls
}

function baseItem(product: FeedProduct): Item | null {
  if (!product.slug || !product.name) return null
  const description = plainText(product.description) || plainText(product.shortDescription) || product.name
  const category = googleCategory(product)
  const apparel = category.startsWith(JEWELRY)
  const shared: Item = {
    "g:description": clip(description, 5000),
    "g:brand": BRAND,
    "g:condition": "new",
    "g:identifier_exists": "no",
    "g:google_product_category": category,
    "g:product_type": productType(product, apparel),
    // Google requires age group, gender and color for apparel and accessories only.
    ...(apparel ? { "g:age_group": "adult", "g:gender": gender(product) } : {}),
  }
  const productMaterial = material(product)
  if (productMaterial) shared["g:material"] = productMaterial
  return shared
}

function simpleItem(product: FeedProduct, currency: string): Item | null {
  const shared = baseItem(product)
  const prices = priceFields(product.price, product.regularPrice, currency)
  const pictures = images(product, null)
  if (!shared || !prices || !pictures.length) return null
  const color = shared["g:google_product_category"].toString().startsWith(JEWELRY) ? productColor(product) : null
  return {
    "g:id": `wc-${product.databaseId}`,
    "g:title": clip(product.name!, 150),
    link: new URL(`/products/${product.slug}`, siteUrl).href,
    "g:image_link": pictures[0],
    "g:additional_image_link": pictures.slice(1, 11),
    "g:availability": availability(product.stockStatus),
    ...prices,
    ...(color ? { "g:color": color } : {}),
    ...shared,
  }
}

function variationItem(product: FeedProduct, variation: FeedVariation, currency: string): Item | null {
  const shared = baseItem(product)
  const prices = priceFields(variation.price, variation.regularPrice, currency)
  const pictures = images(product, publicImage(variation.image?.sourceUrl))
  if (!shared || !prices || !pictures.length || !Number.isSafeInteger(variation.databaseId)) return null
  const options = (variation.attributes?.nodes ?? []).filter(attribute => attribute.value)
  const colorValue = options.find(attribute => attribute.name === "pa_color")?.value
  const color = colorValue ? optionLabel(colorValue) : productColor(product)
  const labels = options.map(attribute => optionLabel(attribute.value)).filter(label => !product.name!.toLowerCase().includes(label.toLowerCase()))
  const link = new URL(`/products/${product.slug}`, siteUrl)
  link.searchParams.set("variant", String(variation.databaseId))
  const size = options.find(attribute => attribute.name === "pa_size")?.value
  return {
    "g:id": `wc-${variation.databaseId}`,
    "g:item_group_id": `wc-${product.databaseId}`,
    "g:title": clip(labels.length ? `${product.name} - ${labels.join(" / ")}` : product.name!, 150),
    link: link.href,
    "g:image_link": pictures[0],
    "g:additional_image_link": pictures.slice(1, 11),
    "g:availability": availability(variation.stockStatus),
    ...prices,
    ...(color ? { "g:color": color } : {}),
    ...(size ? { "g:size": clip(optionLabel(size), 100) } : {}),
    ...shared,
  }
}

// Every feed item, in Google's field names. Other feeds (Meta) map from these so all
// channels list the same ids, prices, links and images.
export async function buildFeedItems() {
  const currency = currencyCode()
  const products = await readFeedProducts()
  const items: Item[] = []
  for (const product of products) {
    const variations = product.__typename === "VariableProduct" ? product.variations?.nodes ?? [] : []
    if (variations.length) {
      for (const variation of variations) { const item = variationItem(product, variation, currency); if (item) items.push(item) }
    } else if (product.__typename === "SimpleProduct") {
      const item = simpleItem(product, currency); if (item) items.push(item)
    }
  }
  return items
}

function renderItem(item: Item) {
  const lines = Object.entries(item).flatMap(([key, value]) => (Array.isArray(value) ? value : [value]).map(entry => `      <${key}>${escapeXml(entry)}</${key}>`))
  return `    <item>\n${lines.join("\n")}\n    </item>`
}

export async function buildGoogleMerchantFeed() {
  const items = await buildFeedItems()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>${escapeXml(BRAND)}</title>
    <link>${escapeXml(siteUrl.href)}</link>
    <description>${escapeXml(`${BRAND} copper magnetic jewelry`)}</description>
${items.map(renderItem).join("\n")}
  </channel>
</rss>
`
  return { xml, count: items.length }
}
