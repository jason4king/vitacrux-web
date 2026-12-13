import Link from "next/link"
import styles from "../blog.module.css"
export default function ArticleNotFound() {
  return <div className={styles.content}><div className={styles.empty}><p className={styles.eyebrow}>A PAGE TURNED</p><h1>This story could not be found.</h1><p>It may have moved or is no longer published.</p><Link href="/blog">Explore the journal →</Link></div></div>
}
