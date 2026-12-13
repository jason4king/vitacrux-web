import type { Metadata } from "next"
import Link from "next/link"
import { blogDate, blogSiteUrl, readBlogCategories, readBlogPosts } from "@/lib/blog"
import { PostCard, PostImage } from "./post-card"
import styles from "./blog.module.css"

export const dynamic = "force-dynamic"
type Props = { searchParams: Promise<{ category?: string | string[]; q?: string | string[]; page?: string | string[] }> }
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams
  const category = typeof params.category === "string" ? params.category : ""
  const selected = category ? (await readBlogCategories().catch(() => [])).find(item => item.slug === category) : null
  const title = selected ? `${selected.name} | The Vitacrux Journal` : "The Vitacrux Journal — Copper, Care & Everyday Style"
  const description = "Explore the Vitacrux journal for copper jewelry care, fit guides, styling ideas and stories behind everyday pieces."
  const query = new URLSearchParams()
  if (selected) query.set("category", selected.slug)
  const page = typeof params.page === "string" ? Number(params.page) : 1
  if (Number.isSafeInteger(page) && page > 1) query.set("page", String(page))
  const canonical = blogSiteUrl(`/blog${query.size ? `?${query}` : ""}`)
  return { title, description, alternates: { canonical }, openGraph: { title, description, url: canonical, type: "website" }, robots: { index: false, follow: false } }
}
export default async function BlogPage({ searchParams }: Props) {
  const params = await searchParams
  const category = typeof params.category === "string" ? params.category : ""
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 120) : ""
  const parsedPage = typeof params.page === "string" ? Number(params.page) : 1
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1
  const categories = await readBlogCategories().catch(() => null)
  const selected = categories?.find(item => item.slug === category)
  const unknownCategory = category !== "" && categories !== null && !selected
  const result = unknownCategory ? { posts: [], pages: 0, total: 0 } : await readBlogPosts(page, selected?.id, search).catch(() => null)
  const posts = result?.posts ?? []
  const featured = !category && !search && page === 1 ? posts[0] : null
  const cards = featured ? posts.slice(1) : posts
  const href = (nextPage: number, slug = category) => {
    const query = new URLSearchParams()
    if (slug) query.set("category", slug)
    if (search) query.set("q", search)
    if (nextPage > 1) query.set("page", String(nextPage))
    return `/blog${query.size ? `?${query}` : ""}`
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Blog", name: "The Vitacrux Journal", url: blogSiteUrl(), blogPost: posts.map(post => ({ "@type": "BlogPosting", headline: post.title, url: blogSiteUrl(`/blog/${post.slug}`), datePublished: post.date })) }).replace(/</g, "\\u003c") }}/>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Journal</span></nav>
    <header className={styles.intro}><p className={styles.eyebrow}>STORIES TO LIVE WITH</p><h1>The Vitacrux Journal<span>.</span></h1><p>Thoughtful stories on copper, care and the little details of everyday style.</p></header>
    <div className={styles.content}>
      <div className={styles.toolbar}><nav className={styles.categories} aria-label="Article categories"><Link href={href(1, "")} aria-current={!category ? "page" : undefined}>All stories</Link>{categories?.map(item => <Link key={item.id} href={href(1, item.slug)} aria-current={category === item.slug ? "page" : undefined}>{item.name}</Link>)}</nav><form action="/blog" role="search" className={styles.search}>{category && <input type="hidden" name="category" value={category}/>}<label htmlFor="journal-search" className={styles.srOnly}>Search the journal</label><input id="journal-search" name="q" type="search" placeholder="Search stories" defaultValue={search} maxLength={120}/><button aria-label="Search articles" type="submit">⌕</button></form></div>
      {search && <p className={styles.searchSummary}>Results for “{search}” <Link href={category ? `/blog?category=${encodeURIComponent(category)}` : "/blog"}>Clear search</Link></p>}
      {!result ? <div className={styles.empty}><h2>The journal is temporarily unavailable.</h2><p>Please try again shortly.</p><Link href="/blog">Try again →</Link></div> : !posts.length ? <div className={styles.empty}><p className={styles.eyebrow}>A LITTLE PAUSE</p><h2>{search || category ? "No stories match your selection." : "Our next chapter is on its way."}</h2><p>{search || category ? "Explore another topic or try a different search." : "Come back for new stories on copper, care and everyday style."}</p><Link href={search || category ? "/blog" : "/collections"}>{search || category ? "View all stories" : "Explore the collection"} →</Link></div> : <>
        {featured && <article className={styles.featured}><Link href={`/blog/${featured.slug}`} aria-label={featured.title}><PostImage post={featured} priority/></Link><div className={styles.featuredCopy}><p className={styles.eyebrow}>LATEST STORY · {featured.categories[0]?.name ?? "JOURNAL"}</p><h2><Link href={`/blog/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.excerpt}</p><div className={styles.articleMeta}><time dateTime={featured.date}>{blogDate(featured.date)}</time><span>·</span><span>{featured.minutes} min read</span></div><Link className={styles.readLink} href={`/blog/${featured.slug}`}>Read the story <span aria-hidden="true">↗</span></Link></div></article>}
        {cards.length > 0 && <section aria-labelledby="more-stories"><div className={styles.sectionHeading}><h2 id="more-stories">{selected?.name ?? (search ? "Search results" : "More from the journal")}</h2><span>{result.total} {result.total === 1 ? "story" : "stories"}</span></div><div className={styles.grid}>{cards.map(post => <PostCard key={post.id} post={post}/>)}</div></section>}
        {result.pages > 1 && <nav className={styles.pagination} aria-label="Article pages">{page > 1 && <Link href={href(page - 1)}>← Previous</Link>}<span>Page {page} of {result.pages}</span>{page < result.pages && <Link href={href(page + 1)}>Next →</Link>}</nav>}
      </>}
    </div>
  </>
}
