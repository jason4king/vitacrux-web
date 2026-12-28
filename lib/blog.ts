import "server-only"
import { cache } from "react"
import { contentFetchCache } from "./woo/cache"
import { blogText, readingMinutes, sanitizeBlogHtml } from "./blog-content"
import { siteUrl } from "./site-url"

// Every article is credited to the brand; WordPress user names are never exposed.
export const blogAuthor = "Vitacrux Team"

export type BlogCategory = { id: number; name: string; slug: string; count: number; description: string }
export type BlogPost = { id: number; slug: string; title: string; excerpt: string; html: string; date: string; modified: string; author: string; minutes: number; categories: BlogCategory[]; image: { url: string; alt: string } | null }
type RawPost = { id: number; slug: string; status: string; date_gmt: string; modified_gmt: string; title: { rendered: string }; excerpt: { rendered: string }; content: { rendered: string }; _embedded?: { "wp:featuredmedia"?: { source_url?: string; alt_text?: string }[]; "wp:term"?: { id: number; name: string; slug: string; taxonomy: string }[][] } }
function endpoint(path: string, params: Record<string, string>) {
  const url = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || !["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error("Local WordPress configuration is invalid")
  url.pathname = `/wp-json/wp/v2/${path}`
  url.search = new URLSearchParams(params).toString()
  return url
}
async function request(path: string, params: Record<string, string>) {
  const response = await fetch(endpoint(path, params), { ...contentFetchCache, redirect: "error", signal: AbortSignal.timeout(12000), headers: { Accept: "application/json" } })
  if (!response.ok) {
    const data = await response.json().catch(() => null)
    if (response.status === 400 && data?.code === "rest_post_invalid_page_number") return { nodes: [], pages: 0, total: 0 }
    throw new Error("WordPress articles unavailable")
  }
  const nodes: unknown = await response.json()
  if (!Array.isArray(nodes)) throw new Error("Invalid articles response")
  return { nodes, pages: Number(response.headers.get("x-wp-totalpages") ?? 1), total: Number(response.headers.get("x-wp-total") ?? nodes.length) }
}
function imageUrl(value: string | undefined) {
  try { const url = new URL(value ?? ""); return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url.href : null } catch { return null }
}
function post(value: RawPost): BlogPost {
  if (!Number.isSafeInteger(value.id) || typeof value.slug !== "string" || value.status !== "publish" || typeof value.content?.rendered !== "string" || typeof value.title?.rendered !== "string") throw new Error("Invalid article")
  const media = value._embedded?.["wp:featuredmedia"]?.[0], image = imageUrl(media?.source_url)
  const categories = (value._embedded?.["wp:term"] ?? []).flat().filter(term => term.taxonomy === "category").map(term => ({ id: term.id, slug: term.slug, name: blogText(term.name), count: 0, description: "" }))
  return { id: value.id, slug: value.slug, title: blogText(value.title.rendered), excerpt: blogText(value.excerpt.rendered), html: sanitizeBlogHtml(value.content.rendered), date: `${value.date_gmt}Z`, modified: `${value.modified_gmt}Z`, author: blogAuthor, minutes: readingMinutes(value.content.rendered), categories, image: image ? { url: image, alt: blogText(media?.alt_text ?? "") } : null }
}
export const readBlogCategories = cache(async (): Promise<BlogCategory[]> => {
  const result = await request("categories", { per_page: "100", hide_empty: "true", orderby: "name", order: "asc" })
  return result.nodes.filter((value: BlogCategory) => Number.isSafeInteger(value.id) && typeof value.slug === "string").map((value: BlogCategory) => ({ id: value.id, slug: value.slug, name: blogText(value.name), count: value.count, description: blogText(typeof value.description === "string" ? value.description : "") }))
})
export const readBlogPosts = cache(async (page = 1, categoryId?: number, search = "", exclude?: number, perPage = 9) => {
  const params: Record<string, string> = { status: "publish", per_page: String(perPage), page: String(page), orderby: "date", order: "desc", _embed: "wp:featuredmedia,wp:term" }
  if (categoryId) params.categories = String(categoryId)
  if (search) params.search = search.slice(0, 120)
  if (exclude) params.exclude = String(exclude)
  const result = await request("posts", params)
  return { posts: result.nodes.map(post), pages: result.pages, total: result.total }
})
export const readBlogPost = cache(async (slug: string) => {
  if (!slug || slug.length > 200 || /[/?#\x00-\x1f]/.test(slug)) return null
  const result = await request("posts", { slug, status: "publish", per_page: "1", _embed: "wp:featuredmedia,wp:term" })
  return result.nodes.length ? post(result.nodes[0]) : null
})
export function blogSiteUrl(path = "/blog") {
  return new URL(path, siteUrl).href
}
// Category ("topic") landing pages live at their own path so each can rank on its own.
export function blogTopicPath(slug: string) {
  return `/blog/topic/${encodeURIComponent(slug)}`
}
// H1 and SEO title per topic; falls back to the WordPress category name.
const topicHeadings: Record<string, string> = {
  "copper-guide": "Copper Jewelry Guides",
  "magnetic-jewelry": "Magnetic Jewelry Guides",
  "faith-meaning": "Faith & Meaning",
  "style-gifts": "Style & Gift Ideas",
}
export function blogTopicHeading(category: BlogCategory) {
  return topicHeadings[category.slug] ?? category.name
}
// Search title and description for articles whose H1 or excerpt doesn't suit search results.
// Everything else falls back to the article title and the first 160 characters of the excerpt.
const articleSeo: Record<string, { title: string; description: string }> = {
  "which-wrist-to-wear-copper-bracelet": {
    title: "Copper Bracelet: Left or Right Wrist? (Men & Women)",
    description: "Left or right? Most people wear a copper bracelet on their non-dominant wrist, but there is no rule. Tips for men, women, watches and magnetic styles.",
  },
}
export function blogSeo(post: BlogPost) {
  return Object.hasOwn(articleSeo, post.slug) ? articleSeo[post.slug] : { title: post.title, description: post.excerpt.slice(0, 160) }
}
export function blogDate(date: string) {
  return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date))
}
