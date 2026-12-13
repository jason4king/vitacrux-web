import Link from "next/link"
import Image from "next/image"
import { notFound, redirect } from "next/navigation"
import { currentCustomer, currentCustomerOrder } from "@/lib/woo/account"
import AccountNav from "../../account-nav"
import styles from "../../account.module.css"

export const dynamic = "force-dynamic"

function safeTrackingUrl(value: string) {
  try {
    const url = new URL(value)
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null
  } catch { return null }
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentCustomer()) redirect("/account/login")
  const { id } = await params
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound()
  const order = await currentCustomerOrder(Number(id))
  if (!order) notFound()
  const tracking = order.tracking
  const trackingUrl = tracking?.url ? safeTrackingUrl(tracking.url) : null
  const total = new Intl.NumberFormat("en-US", { style: "currency", currency: order.currency || "USD" }).format(Number(order.total))

  return <>
    <div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Order #{order.number}</h1><span>Order details and shipment tracking.</span></div>
    <div className={styles.accountLayout}>
      <AccountNav active="/account/orders"/>
      <div className={styles.accountContent}>
        <Link href="/account/orders" className={styles.continueLink}>← Back to orders</Link>
        <section className={styles.section} aria-labelledby="order-summary">
          <h2 id="order-summary">Order summary</h2>
          <dl className={styles.detailList}>
            <div><dt>Date placed</dt><dd>{order.date}</dd></div>
            <div><dt>Status</dt><dd>{order.status}</dd></div>
            <div><dt>Total</dt><dd>{total}</dd></div>
          </dl>
          <ul className={styles.orderItems}>{order.items.map((item, index) => {
            const image = item.image ? safeTrackingUrl(item.image) : null
            return <li key={index}>{image ? <Image className={styles.orderItemImage} src={image} alt={item.name} width={64} height={64}/> : <div className={styles.orderItemPlaceholder} aria-label="Product image unavailable">No image</div>}<div className={styles.orderItemText}>{item.name} <span>× {item.quantity}</span></div></li>
          })}</ul>
        </section>
        <section className={styles.trackingCard} aria-labelledby="shipment-tracking">
          <h2 id="shipment-tracking">Shipment tracking</h2>
          {tracking?.number ? <>
            <dl className={styles.detailList}>
              <div><dt>Carrier</dt><dd>{tracking.carrier || "—"}</dd></div>
              <div><dt>Tracking number</dt><dd>{tracking.number}</dd></div>
              {tracking.shippedDate && <div><dt>Shipped on</dt><dd>{tracking.shippedDate}</dd></div>}
            </dl>
            {trackingUrl ? <a className={styles.trackButton} href={trackingUrl} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">Track shipment <span aria-hidden="true">↗</span></a> : <p className={styles.help}>Use this tracking number on the carrier’s website.</p>}
          </> : <p className={styles.trackingEmpty}>Tracking information has not been added yet. Once your order ships, you can find the details here.</p>}
        </section>
      </div>
    </div>
  </>
}
