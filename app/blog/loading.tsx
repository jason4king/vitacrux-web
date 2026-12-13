import styles from "./blog.module.css"
export default function BlogLoading() {
  return <div className={styles.intro} role="status"><p className={styles.eyebrow}>THE VITACRUX JOURNAL</p><p>Loading stories…</p></div>
}
