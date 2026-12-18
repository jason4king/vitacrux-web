import "server-only"
import { contentFetchCache } from "./cache"

// Product reviews are native WooCommerce reviews served by the vitacrux-reviews mu-plugin through the
// keyed server-to-server bridge (/wp-json/vitacrux-local/, blocked publicly by Nginx).
export type ReviewPhoto = { url: string; width: number; height: number; thumb: string; thumbWidth: number; thumbHeight: number }
export type Review = { id: number; rating: number; body: string; date: string; author: string; verified: boolean; source: "tiktok" | "site"; photos: ReviewPhoto[]; reply: { body: string; date: string } | null }
export type ReviewSummary = { average: number; count: number; histogram: Record<"1" | "2" | "3" | "4" | "5", number>; tiktokCount: number; photoCount: number }
export type ReviewPage = { summary: ReviewSummary; reviews: Review[]; page: number; pages: number; total: number }
export type ReviewFilters = { page?: number; rating?: number; photos?: boolean }
export class ReviewError extends Error { constructor(message: string, public status: number) { super(message) } }

function bridge(path: string) {
  const endpoint = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  const key = process.env.WOO_ACCOUNT_BRIDGE_KEY
  if (!key || key.length < 64 || !["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname) || !["http:", "https:"].includes(endpoint.protocol) || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new ReviewError("Reviews are not configured.", 503)
  endpoint.pathname = `/wp-json/vitacrux-local/v1/${path}`
  return { endpoint, key }
}

const httpsUrl = (value: unknown) => {
  if (typeof value !== "string") return null
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash ? url.href : null } catch { return null }
}
const count = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0 ? value as number : 0
const text = (value: unknown, max: number) => typeof value === "string" ? value.slice(0, max) : ""
const date = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ""

// Keep only the expected fields, in the expected shape; photos must be HTTPS asset URLs.
function parsePage(data: any): ReviewPage {
  if (!data || typeof data !== "object" || !Array.isArray(data.reviews) || !data.summary) throw new ReviewError("Invalid reviews response.", 502)
  const histogram = data.summary.histogram ?? {}
  const summary: ReviewSummary = {
    average: typeof data.summary.average === "number" && data.summary.average >= 0 && data.summary.average <= 5 ? data.summary.average : 0,
    count: count(data.summary.count),
    histogram: { "5": count(histogram["5"]), "4": count(histogram["4"]), "3": count(histogram["3"]), "2": count(histogram["2"]), "1": count(histogram["1"]) },
    tiktokCount: count(data.summary.tiktokCount),
    photoCount: count(data.summary.photoCount),
  }
  const reviews = data.reviews.flatMap((item: any): Review[] => {
    if (!item || !Number.isSafeInteger(item.id) || !Number.isInteger(item.rating) || item.rating < 1 || item.rating > 5) return []
    const photos = (Array.isArray(item.photos) ? item.photos : []).flatMap((photo: any): ReviewPhoto[] => {
      const url = httpsUrl(photo?.url), thumb = httpsUrl(photo?.thumb)
      return url && thumb ? [{ url, thumb, width: count(photo.width) || 1000, height: count(photo.height) || 1000, thumbWidth: count(photo.thumbWidth) || 300, thumbHeight: count(photo.thumbHeight) || 300 }] : []
    }).slice(0, 6)
    const reply = item.reply && typeof item.reply.body === "string" && item.reply.body ? { body: text(item.reply.body, 2000), date: date(item.reply.date) } : null
    return [{ id: item.id, rating: item.rating, body: text(item.body, 3000), date: date(item.date), author: text(item.author, 30) || "Verified buyer", verified: item.verified === true, source: item.source === "tiktok" ? "tiktok" : "site", photos, reply }]
  })
  return { summary, reviews, page: count(data.page) || 1, pages: count(data.pages) || 1, total: count(data.total) }
}

export async function readProductReviews(productId: number, filters: ReviewFilters = {}): Promise<ReviewPage> {
  if (!Number.isSafeInteger(productId) || productId < 1) throw new ReviewError("Product not found.", 404)
  const { endpoint, key } = bridge("reviews")
  endpoint.searchParams.set("product", String(productId))
  const page = Number.isSafeInteger(filters.page) && filters.page! >= 1 && filters.page! <= 500 ? filters.page! : 1
  endpoint.searchParams.set("page", String(page))
  if (Number.isInteger(filters.rating) && filters.rating! >= 1 && filters.rating! <= 5) endpoint.searchParams.set("rating", String(filters.rating))
  if (filters.photos) endpoint.searchParams.set("photos", "1")
  // Cached with the rest of the store content; WordPress revalidates when a review changes.
  const response = await fetch(endpoint, { headers: { Accept: "application/json", "X-Vitacrux-Key": key }, ...contentFetchCache, redirect: "error", signal: AbortSignal.timeout(10000) })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ReviewError(typeof data?.message === "string" ? data.message : "Reviews are unavailable.", response.status)
  return parsePage(data)
}

export type ReviewEligibility = { eligible: boolean; reason: "not_found" | "closed" | "not_purchased" | "already_reviewed" | null }

export async function reviewRequest(action: "status" | "submit", body: Record<string, unknown>, client: string) {
  const { endpoint, key } = bridge(`reviews/${action}`)
  const response = await fetch(endpoint, { method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json", "X-Vitacrux-Key": key, "X-Vitacrux-Client": client }, body: JSON.stringify(body) })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new ReviewError(typeof data?.message === "string" ? data.message : "Reviews are temporarily unavailable.", response.status)
  return data as Record<string, unknown>
}
