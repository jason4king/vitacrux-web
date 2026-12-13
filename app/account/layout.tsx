import type { Metadata } from "next"
import SiteHeader from "@/components/home/site-header"
import styles from "./account.module.css"

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: false }, referrer: "no-referrer" }
export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <><SiteHeader/><main className={styles.page}>{children}</main></>
}
