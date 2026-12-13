import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { blogDate, blogSiteUrl, readBlogPost, readBlogPosts } from "@/lib/blog"
import { PostCard, PostImage } from "../post-card"
import styles from "../blog.module.css"

export const dynamic = "force-dynamic"
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await readBlogPost((await params).slug)
  if (!post) return { title: "Article not found", robots: { index: false, follow: false } }
  const description = post.excerpt.slice(0, 160), url = blogSiteUrl(`/blog/${post.slug}`)
  return { title: post.title, description, alternates: { canonical: url }, openGraph: { title: post.title, description, url, type: "article", publishedTime: post.date, modifiedTime: post.modified, authors: [post.author], images: post.image ? [{ url: post.image.url, alt: post.image.alt || post.title }] : undefined }, twitter: { card: post.image ? "summary_large_image" : "summary", title: post.title, description, images: post.image ? [post.image.url] : undefined }, robots: { index: false, follow: false } }
}
export default async function ArticlePage({ params }: Props) {
  const post = await readBlogPost((await params).slug)
  if (!post) notFound()
  const related = await readBlogPosts(1, post.categories[0]?.id, "", post.id, 3).catch(() => null)
  const schema = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt.slice(0, 160), datePublished: post.date, dateModified: post.modified, author: { "@type": "Person", name: post.author }, publisher: { "@type": "Organization", name: "Vitacrux" }, mainEntityOfPage: blogSiteUrl(`/blog/${post.slug}`), image: post.image?.url }
  const breadcrumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: blogSiteUrl("/") }, { "@type": "ListItem", position: 2, name: "Journal", item: blogSiteUrl() }, { "@type": "ListItem", position: 3, name: post.title, item: blogSiteUrl(`/blog/${post.slug}`) }] }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([schema, breadcrumbs]).replace(/</g, "\\u003c") }}/>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Journal</Link><span>/</span><span aria-current="page">{post.title}</span></nav>
    <article className={styles.article}>
      <header className={styles.articleHeader}><div className={styles.articleTopics}>{post.categories.map(category => <Link key={category.id} href={`/blog?category=${encodeURIComponent(category.slug)}`}>{category.name}</Link>)}</div><h1>{post.title}</h1><div className={styles.articleMeta}><span>By {post.author}</span><span>·</span><time dateTime={post.date}>{blogDate(post.date)}</time><span>·</span><span>{post.minutes} min read</span></div>{post.excerpt && <p className={styles.dek}>{post.excerpt}</p>}</header>
      {post.image && <div className={styles.articleCover}><PostImage post={post} priority/></div>}
      <div className={styles.prose} dangerouslySetInnerHTML={{ __html: post.html }}/>
      <div className={styles.articleEnd}><Link href="/blog">← Back to the journal</Link>{post.modified !== post.date && <span>Updated {blogDate(post.modified)}</span>}</div>
    </article>
    {!!related?.posts.length && <section className={styles.related} aria-labelledby="related-stories"><div className={styles.sectionHeading}><h2 id="related-stories">Keep reading</h2><Link href="/blog">All stories ↗</Link></div><div className={styles.grid}>{related.posts.map(item => <PostCard key={item.id} post={item}/>)}</div></section>}
  </>
}
