import Link from "next/link"
import SiteHeader from "@/components/home/site-header"
import styles from "./blog.module.css"
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className={styles.page}><SiteHeader/><main>{children}</main><section className={styles.shopBanner}><div><p>MADE FOR YOUR EVERYDAY</p><h2>Find your next copper ritual.</h2><span>Explore pieces with character, from linked bracelets to open cuffs.</span></div><Link href="/collections">Explore the collection <span aria-hidden="true">↗</span></Link></section></div>
}
