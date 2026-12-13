import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { blogSiteUrl, blogTopicHeading, blogTopicPath, readBlogCategories } from "@/lib/blog"
import { noIndex } from "@/lib/indexing"
import JournalList, { journalHref, parsePage } from "../../journal-list"
import styles from "../../blog.module.css"

export const dynamic = "force-dynamic"
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string | string[] }> }

// Only categories with published posts exist as topic pages (readBlogCategories hides empty ones).
async function readTopic(slug: string) {
  return (await readBlogCategories().catch(() => [])).find(item => item.slug === slug) ?? null
}
const fallbackDescription = (heading: string) => `${heading} from the Vitacrux Journal — guides and stories on copper and magnetic jewelry.`

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const topic = await readTopic((await params).slug)
  if (!topic) return { title: "Topic not found", robots: noIndex }
  const page = parsePage((await searchParams).page)
  const heading = blogTopicHeading(topic)
  const title = `${heading} | The Vitacrux Journal`
  const description = topic.description || fallbackDescription(heading)
  const canonical = blogSiteUrl(journalHref({ topic: topic.slug, page }))
  return { title: { absolute: page > 1 ? `${title} – Page ${page}` : title }, description, alternates: { canonical }, openGraph: { title, description, url: canonical, type: "website" } }
}

export default async function TopicPage({ params, searchParams }: Props) {
  const topic = await readTopic((await params).slug)
  if (!topic) notFound()
  const page = parsePage((await searchParams).page)
  const heading = blogTopicHeading(topic)
  const breadcrumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: blogSiteUrl("/") }, { "@type": "ListItem", position: 2, name: "Journal", item: blogSiteUrl() }, { "@type": "ListItem", position: 3, name: topic.name, item: blogSiteUrl(blogTopicPath(topic.slug)) }] }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, "\\u003c") }}/>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Journal</Link><span>/</span><span aria-current="page">{topic.name}</span></nav>
    <header className={styles.intro}><p className={styles.eyebrow}>THE VITACRUX JOURNAL</p><h1>{heading}<span>.</span></h1><p>{topic.description || fallbackDescription(heading)}</p></header>
    <JournalList selected={topic} search="" page={page}/>
  </>
}
