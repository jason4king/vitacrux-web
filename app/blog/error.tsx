"use client"
import Link from "next/link"
import styles from "./blog.module.css"
export default function BlogError({ reset }: { reset: () => void }) {
  return <div className={styles.content}><div className={styles.empty}><h2>The journal is temporarily unavailable.</h2><p>We couldn’t load this story. Please try again shortly.</p><button type="button" onClick={reset}>Try again</button><p><Link href="/blog">Back to the journal</Link></p></div></div>
}
