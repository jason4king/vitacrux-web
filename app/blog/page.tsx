import type { Metadata } from "next"
import Link from "next/link"
import { permanentRedirect } from "next/navigation"
import { blogSiteUrl, readBlogCategories } from "@/lib/blog"
import { searchResultsRobots } from "@/lib/indexing"
import JournalList, { journalHref, parsePage } from "./journal-list"
import styles from "./blog.module.css"

export const dynamic = "force-dynamic"
type Props = { searchParams: Promise<{ category?: string | string[]; q?: string | string[]; page?: string | string[] }> }
const single = (value: string | string[] | undefined) => typeof value === "string" ? value : ""
const title = "Copper & Magnetic Jewelry Guides | The Vitacrux Journal"
const description = "Guides and stories from Vitacrux on copper and magnetic hematite jewelry — care, sizing, faith-inspired designs and gift ideas."

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const page = parsePage(params.page)
  if (single(params.q).trim()) return { title: { absolute: "Search the journal | Vitacrux" }, alternates: { canonical: blogSiteUrl() }, robots: searchResultsRobots }
  const canonical = blogSiteUrl(journalHref({ page }))
  return { title: { absolute: page > 1 ? `${title} – Page ${page}` : title }, description, alternates: { canonical }, openGraph: { title, description, url: canonical, type: "website" } }
}

export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams
  const category = single(params.category)
  const search = single(params.q).trim().slice(0, 120)
  const page = parsePage(params.page)
  // Old ?category= links move to the topic pages; searches within a topic stay here.
  if (category && !search) permanentRedirect(journalHref({ topic: category, page }))
  const selected = category ? (await readBlogCategories().catch(() => [])).find(item => item.slug === category) ?? null : null
  return <>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Journal</span></nav>
    <header className={styles.intro}><p className={styles.eyebrow}>STORIES TO LIVE WITH</p><h1>The Vitacrux Journal<span>.</span></h1><p>Guides and stories on copper and magnetic jewelry, faith-inspired designs and the little details of everyday style.</p></header>
    <JournalList selected={selected} search={search} page={page}/>
  </>
}
