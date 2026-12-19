import type { MetadataRoute } from "next"
import { supportPages } from "@/lib/support-content"
import { readAudienceProducts } from "@/lib/woo/catalog"
import { collectionCopy, readCollections } from "@/lib/woo/collections"
import { blogTopicPath, readBlogCategories, readBlogPosts } from "@/lib/blog"
import { siteUrl } from "@/lib/site-url"

// Regenerated at most hourly so new products and posts appear without a rebuild.
export const revalidate = 3600

const url = (path: string) => new URL(path, siteUrl).href

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/collections"), changeFrequency: "weekly", priority: 0.8 },
    { url: url("/collections/men"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/collections/women"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/blog"), changeFrequency: "weekly", priority: 0.5 },
    { url: url("/pages/how-to-pray-the-rosary"), changeFrequency: "yearly", priority: 0.6 },
  ]
  // Only categories with copy and at least one product; planned empty categories stay out.
  const collections = await readCollections().catch(() => [])
  for (const collection of collections) {
    if (Object.hasOwn(collectionCopy, collection.slug) && collection.products.nodes.length > 0) entries.push({ url: url(`/collections/${collection.slug}`), changeFrequency: "weekly", priority: 0.7 })
  }
  const products = await readAudienceProducts().catch(() => [])
  for (const product of products) {
    if (product.slug) entries.push({ url: url(`/products/${product.slug}`), changeFrequency: "weekly", priority: 0.8 })
  }
  for (const [slug, page] of Object.entries(supportPages)) {
    if (!page.draft && slug !== "site-map") entries.push({ url: url(`/pages/${slug}`), changeFrequency: "monthly", priority: 0.3 })
  }
  // Blog topic pages only exist once a category has published posts.
  const topics = await readBlogCategories().catch(() => [])
  for (const topic of topics) entries.push({ url: url(blogTopicPath(topic.slug)), changeFrequency: "weekly", priority: 0.4 })
  const posts = await readBlogPosts(1, undefined, "", undefined, 100).then(result => result.posts).catch(() => [])
  for (const post of posts) entries.push({ url: url(`/blog/${post.slug}`), lastModified: post.modified, changeFrequency: "monthly", priority: 0.5 })
  return entries
}
