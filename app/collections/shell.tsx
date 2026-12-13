import Link from "next/link"
import SiteHeader from "@/components/home/site-header"
import styles from "./collections.module.css"

export function CollectionsShell({ children, title }: { children: React.ReactNode; title?: string }) {
  return <div className={styles.page}><SiteHeader/><nav className={styles.crumb} aria-label="Breadcrumb"><ol><li><Link href="/">Home</Link></li><li>{title ? <Link href="/collections">Collections</Link> : <span aria-current="page">Collections</span>}</li>{title && <li aria-current="page">{title}</li>}</ol></nav><main>{children}</main></div>
}
