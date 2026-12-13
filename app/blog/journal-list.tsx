import Link from "next/link"
import { blogDate, blogSiteUrl, blogTopicPath, readBlogCategories, readBlogPosts, type BlogCategory } from "@/lib/blog"
import { PostCard, PostImage } from "./post-card"
import styles from "./blog.module.css"

// Listing shared by /blog and /blog/topic/[slug].
// Browsing uses clean paths (/blog, /blog/topic/x?page=2); searching stays on /blog?q=…
// (with an optional category), which is noindex.
export function journalHref({ topic, search, page }: { topic?: string; search?: string; page?: number }) {
  const query = new URLSearchParams()
  if (search) {
    if (topic) query.set("category", topic)
    query.set("q", search)
  }
  if (page && page > 1) query.set("page", String(page))
  const base = topic && !search ? blogTopicPath(topic) : "/blog"
  return `${base}${query.size ? `?${query}` : ""}`
}

export function parsePage(value: string | string[] | undefined) {
  const page = typeof value === "string" ? Number(value) : 1
  return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export default async function JournalList({ selected, search, page }: { selected: BlogCategory | null; search: string; page: number }) {
  const categories = await readBlogCategories().catch(() => null)
  const result = await readBlogPosts(page, selected?.id, search).catch(() => null)
  const posts = result?.posts ?? []
  const topic = selected?.slug
  const featured = !topic && !search && page === 1 ? posts[0] : null
  const cards = featured ? posts.slice(1) : posts
  const filtered = !!(search || topic)
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Blog", name: "The Vitacrux Journal", url: blogSiteUrl(), blogPost: posts.map(post => ({ "@type": "BlogPosting", headline: post.title, url: blogSiteUrl(`/blog/${post.slug}`), datePublished: post.date })) }).replace(/</g, "\\u003c") }}/>
    <div className={styles.content}>
      <div className={styles.toolbar}><nav className={styles.categories} aria-label="Article categories"><Link href={journalHref({ search })} aria-current={!topic ? "page" : undefined}>All stories</Link>{categories?.map(item => <Link key={item.id} href={journalHref({ topic: item.slug, search })} aria-current={topic === item.slug ? "page" : undefined}>{item.name}</Link>)}</nav><form action="/blog" role="search" className={styles.search}>{topic && <input type="hidden" name="category" value={topic}/>}<label htmlFor="journal-search" className={styles.srOnly}>Search the journal</label><input id="journal-search" name="q" type="search" placeholder="Search stories" defaultValue={search} maxLength={120}/><button aria-label="Search articles" type="submit">⌕</button></form></div>
      {search && <p className={styles.searchSummary}>Results for “{search}” <Link href={journalHref({ topic })}>Clear search</Link></p>}
      {!result ? <div className={styles.empty}><h2>The journal is temporarily unavailable.</h2><p>Please try again shortly.</p><Link href="/blog">Try again →</Link></div> : !posts.length ? <div className={styles.empty}><p className={styles.eyebrow}>A LITTLE PAUSE</p><h2>{filtered ? "No stories match your selection." : "Our next chapter is on its way."}</h2><p>{filtered ? "Explore another topic or try a different search." : "Come back for new stories on copper, care and everyday style."}</p><Link href={filtered ? "/blog" : "/collections"}>{filtered ? "View all stories" : "Explore the collection"} →</Link></div> : <>
        {featured && <article className={styles.featured}><Link href={`/blog/${featured.slug}`} aria-label={featured.title}><PostImage post={featured} priority/></Link><div className={styles.featuredCopy}><p className={styles.eyebrow}>LATEST STORY · {featured.categories[0]?.name ?? "JOURNAL"}</p><h2><Link href={`/blog/${featured.slug}`}>{featured.title}</Link></h2><p>{featured.excerpt}</p><div className={styles.articleMeta}><time dateTime={featured.date}>{blogDate(featured.date)}</time><span>·</span><span>{featured.minutes} min read</span></div><Link className={styles.readLink} href={`/blog/${featured.slug}`}>Read the story <span aria-hidden="true">↗</span></Link></div></article>}
        {cards.length > 0 && <section aria-labelledby="more-stories"><div className={styles.sectionHeading}><h2 id="more-stories">{search ? "Search results" : selected ? "Latest stories" : "More from the journal"}</h2><span>{result.total} {result.total === 1 ? "story" : "stories"}</span></div><div className={styles.grid}>{cards.map(post => <PostCard key={post.id} post={post}/>)}</div></section>}
        {result.pages > 1 && <nav className={styles.pagination} aria-label="Article pages">{page > 1 && <Link href={journalHref({ topic, search, page: page - 1 })}>← Previous</Link>}<span>Page {page} of {result.pages}</span>{page < result.pages && <Link href={journalHref({ topic, search, page: page + 1 })}>Next →</Link>}</nav>}
      </>}
    </div>
  </>
}
