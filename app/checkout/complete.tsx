"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { loadStripe } from "@stripe/stripe-js"
import { useCart } from "@/components/cart/cart-provider"
import { stripePublishableMode } from "@/lib/stripe-keys"
import styles from "./checkout.module.css"
import { trackMeta } from "@/lib/meta-pixel"

const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
const stripePromise = stripePublishableMode(key) ? loadStripe(key) : null

type Props = { clientSecret: string; orderId?: number; signedIn: boolean }

// Meta Purchase from the browser, once per order on this device. The Stripe webhook sends
// the same event server-side with the same event id; Meta counts it once.
function trackPurchase(purchase: unknown) {
  if (!purchase || typeof purchase !== "object") return
  const { orderId, value, currency, contents } = purchase as { orderId?: unknown; value?: unknown; currency?: unknown; contents?: unknown }
  if (!Number.isSafeInteger(orderId) || typeof value !== "number" || typeof currency !== "string" || !Array.isArray(contents)) return
  const key = `vitacrux_meta_purchase_${orderId}`
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1") } catch { /* storage unavailable: send anyway, Meta deduplicates by event id */ }
  const items = contents as { id: string; quantity: number; item_price?: number }[]
  trackMeta("Purchase", { value, currency, content_type: "product", content_ids: items.map(item => item.id), contents: items, num_items: items.reduce((sum, item) => sum + item.quantity, 0) }, `purchase-${orderId}`)
}

export default function CheckoutComplete({ clientSecret, orderId, signedIn }: Props) {
  const [message, setMessage] = useState("Verifying your payment with Stripe…")
  const [confirmed, setConfirmed] = useState(false)
  const { refresh: refreshCart } = useCart()

  useEffect(() => {
    let active = true
    async function verifyAndClear() {
      let paymentIntentId = ""
      if (clientSecret) {
        if (!stripePromise) { setMessage("Payment is temporarily unavailable. Please contact us if you were charged."); return }
        const stripe = await stripePromise
        if (!stripe) { setMessage("Payment is temporarily unavailable. Please contact us if you were charged."); return }
        const { paymentIntent, error } = await stripe.retrievePaymentIntent(clientSecret)
        if (!active) return
        if (error || !paymentIntent) { setMessage("We could not verify the payment. Please contact us before trying again so you are not charged twice."); return }
        if (paymentIntent.status === "processing") { setMessage("Your payment is processing. We’ll update your order as soon as it’s confirmed."); return }
        if (paymentIntent.status === "requires_payment_method") { setMessage("Payment was not completed. Return to checkout and try another payment method."); return }
        if (paymentIntent.status !== "succeeded") { setMessage("Your payment needs another step. Return to checkout to continue."); return }
        paymentIntentId = paymentIntent.id
      } else if (!orderId) {
        setMessage("We could not verify the payment return. Contact support before retrying.")
        return
      }

      setMessage("Payment succeeded. Confirming your order…")
      for (let attempt = 0; attempt < 12 && active; attempt++) {
        try {
          const response = await fetch("/api/checkout/clear-cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(paymentIntentId ? { paymentIntentId } : { orderId }),
          })
          const result = await response.json()
          if (response.ok && result.cleared === true) {
            trackPurchase(result.purchase)
            await refreshCart()
            if (active) { setMessage(`Payment received. Your bag is clear. We’re confirming order #${result.orderNumber}.`); setConfirmed(true) }
            return
          }
          if (response.status !== 202 && response.status < 500) {
            if (active) setMessage(result.message || "Payment succeeded, but the bag could not be cleared automatically. Do not pay again; contact support.")
            return
          }
        } catch { /* Retry transient local sync failures without repeating payment. */ }
        await new Promise(resolve => setTimeout(resolve, 1500))
      }
      if (active) setMessage("Payment succeeded, but your order is still being confirmed. Please don’t pay again — reload this page in a moment.")
    }
    void verifyAndClear()
    return () => { active = false }
  }, [clientSecret, orderId, refreshCart])

  return <main className={styles.page}><header className={styles.heading}><p>VITACRUX CHECKOUT</p><h1>Payment update</h1></header><section className={styles.message}><p role="status">{message}</p>{confirmed && !signedIn && <p className={styles.guestNote}>Your order confirmation is on its way to your email, with your order number and details. Want to keep track of future orders? Create an account; if you sign in with Google using the same email, this order will appear in your account.</p>}<div className={styles.messageLinks}><Link href="/collections">Continue shopping</Link>{signedIn ? <Link href="/account/orders">View your orders</Link> : <Link href="/account/register">Create an account</Link>}</div></section></main>
}
