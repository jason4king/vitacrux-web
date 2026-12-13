import Link from "next/link"
import { redirect } from "next/navigation"
import { currentAccountOverview } from "@/lib/woo/account"
import AccountLogout from "./logout"
import AccountNav from "./account-nav"
import styles from "./account.module.css"

export const dynamic = "force-dynamic"
export default async function AccountPage() {
  let account
  try { account = await currentAccountOverview() } catch { return <><div className={styles.heading}><p>VITACRUX ACCOUNT</p><h1>Account unavailable</h1><span>We couldn’t load your account right now. Please try again shortly.</span></div><div className={styles.card}><Link href="/account/login">Try signing in again</Link></div></> }
  if (!account) redirect("/account/login")
  const savedAddresses = Number(account.addresses.billing.hasAddress) + Number(account.addresses.shipping.hasAddress)
  return <>
    <div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Welcome, {account.user.name}.</h1><span>Manage your orders, addresses and account details.</span></div>
    <div className={styles.accountLayout}><AccountNav active="/account"/><div className={styles.accountContent}>
      <div className={styles.accountTop}><div><p className={styles.eyebrow}>ACCOUNT OVERVIEW</p><h2>Good to see you again.</h2><span>{account.user.email}</span></div><AccountLogout/></div>
      <div className={styles.statGrid}><Link href="/account/orders" className={styles.statCard}><span>Orders</span><strong>{account.orderCount}</strong><small>View your purchase history →</small></Link><Link href="/account/addresses" className={styles.statCard}><span>Saved addresses</span><strong>{savedAddresses}</strong><small>Billing and shipping details →</small></Link></div>
      <section className={styles.section}><div className={styles.sectionTitle}><h2>Recent orders</h2><Link href="/account/orders">View all</Link></div>
        {account.orders.length ? <div className={styles.orderList}>{account.orders.slice(0, 3).map(order => <Link className={styles.orderRow} key={order.id} href={`/account/orders/${order.id}`}><span><strong>Order #{order.number}</strong><small>{order.date} · {order.items.map(item => `${item.name} × ${item.quantity}`).join(", ")}</small></span><span className={styles.orderMeta}><strong>{new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency || "USD" }).format(Number(order.total))}</strong><small>{order.status}</small></span></Link>)}</div> : <div className={styles.emptyState}><span className={styles.emptyIcon} aria-hidden="true">✦</span><div><h3>Your order history starts here.</h3><p>You have no orders yet. When you place an order, you can track its status and review its details here.</p><Link href="/collections">Explore the collection</Link></div></div>}
      </section>
      <section className={styles.section}><div className={styles.sectionTitle}><h2>Account details</h2><Link href="/account/details">View details</Link></div><div className={styles.detailStrip}><div><small>Full name</small><strong>{account.user.name}</strong></div><div><small>Email address</small><strong>{account.user.email}</strong></div></div></section>
      <Link href="/collections" className={styles.continueLink}>Continue shopping →</Link>
    </div></div>
  </>
}
