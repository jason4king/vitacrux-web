import type { MetadataRoute } from "next"
import { blogSiteUrl, readBlogPosts } from "@/lib/blog"

export const dynamic = "force-dynamic"
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [{ url: blogSiteUrl(), changeFrequency: "weekly", priority: 0.7 }]
  let page = 1, pages = 1
  do {
    const result = await readBlogPosts(page, undefined, "", undefined, 100)
    entries.push(...result.posts.map(post => ({ url: blogSiteUrl(`/blog/${post.slug}`), lastModified: post.modified, changeFrequency: "monthly" as const, priority: 0.6 })))
    pages = result.pages
    page++
  } while (page <= pages)
  return entries
}
