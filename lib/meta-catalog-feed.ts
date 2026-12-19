import "server-only"
import { buildFeedItems, type FeedItem } from "@/lib/google-merchant-feed"
import { siteUrl } from "@/lib/site-url"

// Meta Commerce Manager catalog feed (CSV), mapped from the same items as the Google
// Merchant feed so both channels share ids (wc-<WooCommerce id>), prices, links and
// images. Spec: docs/META_CATALOG_FEED.md and vitacrux-woo/data/feed-spec-for-vscode.md.
// Only in-stock items are listed; sold-out items drop out on the next fetch.

const COLUMNS = [
  // Column order required by the feed spec.
  "id", "title", "description", "availability", "condition", "price", "sale_price", "link", "image_link", "brand", "google_product_category",
  // Optional Meta fields: variants grouped as one product, more photos, apparel details.
  "item_group_id", "additional_image_link", "color", "size", "gender", "age_group", "material",
] as const

function field(item: FeedItem, key: string) {
  const value = item[`g:${key}`] ?? item[key]
  return Array.isArray(value) ? value : value ? [value] : []
}
function csvCell(value: string) {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}
// Meta asks for JPG or PNG images. WebP photos on the asset host are listed through
// /feeds/images, which serves a JPG copy (app/feeds/images/[...path]/route.ts).
function metaImage(url: string) {
  const parsed = new URL(url)
  const match = parsed.hostname === "woo-assets.vitacrux.com" && parsed.pathname.match(/^\/(\d{4}\/\d{2}\/[A-Za-z0-9][A-Za-z0-9._-]*)\.webp$/)
  return match ? new URL(`/feeds/images/${match[1]}.jpg`, siteUrl).href : url
}
function pictures(item: FeedItem) {
  const all = [...field(item, "image_link"), ...field(item, "additional_image_link")].map(metaImage)
  return { lead: all[0], rest: all.slice(1, 20) }
}

export async function buildMetaCatalogFeed() {
  const items = (await buildFeedItems()).filter(item => field(item, "availability")[0] === "in_stock")
  const rows = items.map(item => {
    const { lead, rest } = pictures(item)
    const values: Record<(typeof COLUMNS)[number], string> = {
      id: field(item, "id")[0] ?? "",
      title: field(item, "title")[0] ?? "",
      description: field(item, "description")[0] ?? "",
      availability: "in stock",
      condition: field(item, "condition")[0] ?? "new",
      price: field(item, "price")[0] ?? "",
      sale_price: field(item, "sale_price")[0] ?? "",
      link: field(item, "link")[0] ?? "",
      image_link: lead ?? "",
      brand: field(item, "brand")[0] ?? "",
      google_product_category: field(item, "google_product_category")[0] ?? "",
      item_group_id: field(item, "item_group_id")[0] ?? "",
      additional_image_link: rest.join(","),
      color: field(item, "color")[0] ?? "",
      size: field(item, "size")[0] ?? "",
      gender: field(item, "gender")[0] ?? "",
      age_group: field(item, "age_group")[0] ?? "",
      material: field(item, "material")[0] ?? "",
    }
    return COLUMNS.map(column => csvCell(values[column])).join(",")
  })
  return { csv: [COLUMNS.join(","), ...rows].join("\r\n") + "\r\n", count: rows.length }
}
