"use client"

import Image from "next/image"
import Link from "next/link"
import { useCart, type CartItem } from "@/components/cart/cart-provider"
import styles from "./cart.module.css"

function formatMoney(value: string, minorUnit: number, currency: string) {
  const amount = Number(value) / (10 ** minorUnit)
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount) }
  catch { return `${currency} ${amount.toFixed(minorUnit)}` }
}

function imageUrl(item: CartItem) {
  const value = item.images?.[0]?.src
  if (!value) return null
  try { const parsed = new URL(value); return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : null }
  catch { return null }
}

function CartLine({ item }: { item: CartItem }) {
  const { busy, mutate } = useCart()
  const image = imageUrl(item)
  const maximum = Math.min(99, item.quantity_limits?.maximum || 99)
  return <article className={styles.line}>
    <div className={styles.image}>{image ? <Image src={image} alt={item.images?.[0]?.alt || item.name} fill sizes="(max-width:700px) 90px,130px"/> : <span>V</span>}</div>
    <div className={styles.product}><h2>{item.name}</h2>{item.sku && <p className={styles.sku}>SKU: {item.sku}</p>}{item.variation?.length ? <ul className={styles.variation}>{item.variation.map(option => <li key={`${option.attribute}-${option.value}`}>{option.attribute}: {option.value}</li>)}</ul> : null}<p className={styles.each}>{formatMoney(item.prices.price, item.prices.currency_minor_unit, item.prices.currency_code)} each</p>
      <div className={styles.controls}><div className={styles.quantity} aria-label={`Quantity ${item.quantity}`}><button type="button" aria-label={`Decrease quantity of ${item.name}`} disabled={busy || item.quantity <= 1} onClick={() => void mutate("update", { key: item.key, quantity: item.quantity - 1 }).catch(() => {})}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase quantity of ${item.name}`} disabled={busy || item.quantity >= maximum} onClick={() => void mutate("update", { key: item.key, quantity: item.quantity + 1 }).catch(() => {})}>+</button></div><button className={styles.remove} type="button" disabled={busy} onClick={() => void mutate("remove", { key: item.key }).catch(() => {})}>Remove</button></div>
    </div>
    <strong className={styles.lineTotal}>{formatMoney(item.totals.line_total, item.prices.currency_minor_unit, item.prices.currency_code)}</strong>
  </article>
}

export default function CartPageClient() {
  const { cart, loading, busy, error, refresh } = useCart()
  if (loading && !cart) return <div className={styles.loading} role="status">Loading your bag…</div>
  if (error && !cart) return <div className={styles.empty}><h2>Your bag is temporarily unavailable.</h2><p>{error}</p><button type="button" onClick={() => void refresh()}>Try again</button></div>
  if (!cart || !cart.items.length) return <div className={styles.empty}><span className={styles.emptyIcon} aria-hidden="true">✦</span><h2>Your bag is waiting.</h2><p>Explore the collection and add a piece that feels like you.</p><Link href="/collections">Explore collections</Link></div>

  const currency = cart.totals.currency_code || "USD"
  const minor = cart.totals.currency_minor_unit ?? 2
  return <div className={styles.layout}>
    <section className={styles.items} aria-label="Items in your bag"><div className={styles.itemsHeading}><h2>Your items</h2><span>{cart.items_count} {cart.items_count === 1 ? "item" : "items"}</span></div>{cart.items.map(item => <CartLine item={item} key={item.key}/>)}</section>
    <aside className={styles.summary}><h2>Order summary</h2><div><span>Subtotal</span><span>{formatMoney(cart.totals.total_items, minor, currency)}</span></div><div><span>Shipping</span><span>{formatMoney(cart.totals.total_shipping ?? "0", minor, currency)}</span></div>{Number(cart.totals.total_discount ?? "0") > 0 && <div><span>Discount{cart.coupons?.length ? ` (${cart.coupons.map(coupon => coupon.code.toUpperCase()).join(", ")})` : ""}</span><span>−{formatMoney(cart.totals.total_discount ?? "0", minor, currency)}</span></div>}<div><span>Taxes</span><span>{formatMoney(cart.totals.total_tax, minor, currency)}</span></div><div className={styles.total}><strong>Total</strong><strong>{formatMoney(cart.totals.total_price, minor, currency)}</strong></div><Link className={styles.checkoutLink} href="/checkout" aria-disabled={busy}>Continue to secure checkout</Link><p>Payments are processed securely by Stripe. Shipping and the final total are confirmed at checkout.</p><Link href="/collections">Continue shopping</Link>{busy && <span className={styles.updating} role="status">Updating your bag…</span>}{error && <p className={styles.error} role="alert">{error}</p>}</aside>
  </div>
}
