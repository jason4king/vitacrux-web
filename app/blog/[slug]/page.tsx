import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { blogDate, blogSeo, blogSiteUrl, blogTopicPath, readBlogPost, readBlogPosts } from "@/lib/blog"
import { articleParts } from "@/lib/blog-content"
import { noIndex } from "@/lib/indexing"
import { PostCard, PostImage } from "../post-card"
import ProductCards from "../product-cards"
import styles from "../blog.module.css"

export const dynamic = "force-dynamic"
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await readBlogPost((await params).slug)
  if (!post) return { title: "Article not found", robots: noIndex }
  const { title, description } = blogSeo(post), url = blogSiteUrl(`/blog/${post.slug}`)
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "article", publishedTime: post.date, modifiedTime: post.modified, authors: [post.author], images: post.image ? [{ url: post.image.url, alt: post.image.alt || post.title }] : undefined }, twitter: { card: post.image ? "summary_large_image" : "summary", title, description, images: post.image ? [post.image.url] : undefined } }
}
export default async function ArticlePage({ params }: Props) {
  const post = await readBlogPost((await params).slug)
  if (!post) notFound()
  const related = await readBlogPosts(1, post.categories[0]?.id, "", post.id, 3).catch(() => null)
  const schema = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: blogSeo(post).description, datePublished: post.date, dateModified: post.modified, author: { "@type": "Organization", name: post.author, url: blogSiteUrl("/") }, publisher: { "@type": "Organization", name: "Vitacrux", url: blogSiteUrl("/"), logo: { "@type": "ImageObject", url: blogSiteUrl("/logo-512.png"), width: 512, height: 512 } }, mainEntityOfPage: blogSiteUrl(`/blog/${post.slug}`), image: post.image?.url }
  const topic = post.categories[0]
  const trail = [{ name: "Home", path: "/" }, { name: "Journal", path: "/blog" }, ...(topic ? [{ name: topic.name, path: blogTopicPath(topic.slug) }] : []), { name: post.title, path: `/blog/${post.slug}` }]
  const breadcrumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: trail.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: blogSiteUrl(item.path) })) }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([schema, breadcrumbs]).replace(/</g, "\\u003c") }}/>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/blog">Journal</Link><span>/</span>{topic && <><Link href={blogTopicPath(topic.slug)}>{topic.name}</Link><span>/</span></>}<span aria-current="page">{post.title}</span></nav>
    <article className={styles.article}>
      <header className={styles.articleHeader}><div className={styles.articleTopics}>{post.categories.map(category => <Link key={category.id} href={blogTopicPath(category.slug)}>{category.name}</Link>)}</div><h1>{post.title}</h1><div className={styles.articleMeta}><span>By {post.author}</span><span>·</span><time dateTime={post.date}>{blogDate(post.date)}</time><span>·</span><span>{post.minutes} min read</span></div>{post.excerpt && <p className={styles.dek}>{post.excerpt}</p>}</header>
      {post.image && <div className={styles.articleCover}><PostImage post={post} priority/></div>}
      {articleParts(post.html).map((part, index) => "html" in part ? <div key={index} className={styles.prose} dangerouslySetInnerHTML={{ __html: part.html }}/> : <ProductCards key={index} items={part.cards}/>)}
      <div className={styles.articleEnd}><Link href="/blog">← Back to the journal</Link>{post.modified !== post.date && <span>Updated {blogDate(post.modified)}</span>}</div>
    </article>
    {!!related?.posts.length && <section className={styles.related} aria-labelledby="related-stories"><div className={styles.sectionHeading}><h2 id="related-stories">Keep reading</h2><Link href="/blog">All stories ↗</Link></div><div className={styles.grid}>{related.posts.map(item => <PostCard key={item.id} post={item}/>)}</div></section>}
  </>
}
