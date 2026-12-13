import SiteHeader from "@/components/home/site-header"
import CartPageClient from "./page-client"
import styles from "./cart.module.css"

export const metadata = { title: "Shopping bag", robots: { index: false, follow: false } }
export default function CartPage() {
  return <><SiteHeader/><main className={styles.page}><nav aria-label="Breadcrumb" className={styles.breadcrumb}><a href="/">Home</a><span>/</span><span aria-current="page">Shopping bag</span></nav><header className={styles.heading}><p>YOUR VITACRUX BAG</p><h1>Shopping bag</h1><span>Review your selected pieces.</span></header><CartPageClient/></main></>
}
