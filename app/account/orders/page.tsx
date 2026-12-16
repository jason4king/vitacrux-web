import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { currentAccountOrders } from "@/lib/woo/account"
import { publicImage } from "@/lib/woo/catalog"
import AccountNav from "../account-nav"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
const pageHref = (page: number) => page > 1 ? `/account/orders?page=${page}` : "/account/orders"

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const requested = Number((await searchParams).page ?? "1")
  const page = Number.isInteger(requested) && requested >= 1 && requested <= 1000 ? requested : 1
  const account = await currentAccountOrders(page).catch(() => null)
  if (!account) redirect("/account/login")
  // A page past the end (for example after orders were removed) goes to the last page.
  if (account.page > account.pages) redirect(pageHref(account.pages))
  return <><div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Order history</h1><span>Review your recent purchases and order status.</span></div><div className={styles.accountLayout}><AccountNav active="/account/orders"/><div className={styles.accountContent}><section className={styles.section}><div className={styles.sectionTitle}><h2>Your orders</h2><span>{account.orderCount} total</span></div>{account.orders.length ? <><div className={styles.orderList}>{account.orders.map(order => <article className={styles.orderRow} key={order.id}><span><strong>Order #{order.number}</strong><small>{order.date} · {order.items.map(item => `${item.name} × ${item.quantity}`).join(", ") || "Order details"}</small>{order.items.some(item => publicImage(item.image)) && <span className={styles.orderThumbs}>{order.items.map((item, index) => { const image = publicImage(item.image); return image ? <Image key={index} className={styles.orderThumb} src={image} alt={item.name} width={56} height={56}/> : null })}</span>}</span><span className={styles.orderMeta}><strong>{new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency || "USD" }).format(Number(order.total))}</strong><small>{order.status}</small><Link className={styles.orderDetailLink} href={`/account/orders/${order.id}`}>View details &amp; tracking →</Link></span></article>)}</div>{account.pages > 1 && <nav className={styles.pager} aria-label="Order history pages">{account.page > 1 ? <Link href={pageHref(account.page - 1)} rel="prev">← Newer orders</Link> : <span aria-hidden="true"/>}<span>Page {account.page} of {account.pages}</span>{account.page < account.pages ? <Link href={pageHref(account.page + 1)} rel="next">Older orders →</Link> : <span aria-hidden="true"/>}</nav>}</> : <div className={styles.emptyState}><span className={styles.emptyIcon} aria-hidden="true">✦</span><div><h3>No orders yet</h3><p>Your order history will appear here after you make a purchase.</p><Link href="/collections">Browse collections</Link></div></div>}</section></div></div></>
}
