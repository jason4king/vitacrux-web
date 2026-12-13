import Image from "next/image"
import Link from "next/link"
import { blogDate, type BlogPost } from "@/lib/blog"
import styles from "./blog.module.css"
export function PostImage({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return <div className={styles.postImage}>{post.image ? <Image src={post.image.url} alt={post.image.alt || post.title} fill sizes="(max-width:650px) 90vw,(max-width:1000px) 45vw,40vw" priority={priority}/> : <div className={styles.coverFallback} aria-hidden="true"><span>THE VITACRUX JOURNAL</span><strong>Copper.<br/>Character.<br/>Connection.</strong><i>Thoughtfully, every day.</i></div>}</div>
}
export function PostCard({ post }: { post: BlogPost }) {
  return <article className={styles.card}><Link href={`/blog/${post.slug}`} aria-label={post.title}><PostImage post={post}/></Link><div className={styles.cardMeta}><span>{post.categories[0]?.name ?? "Journal"}</span><span>{post.minutes} min read</span></div><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.excerpt}</p><div className={styles.cardBottom}><time dateTime={post.date}>{blogDate(post.date)}</time><Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`}>Read story <span aria-hidden="true">↗</span></Link></div></article>
}
