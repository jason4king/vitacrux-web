"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { loadStripe } from "@stripe/stripe-js"
import { useCart } from "@/components/cart/cart-provider"
import styles from "./checkout.module.css"

const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
const stripePromise = key.startsWith("pk_test_") ? loadStripe(key) : null

type Props = { clientSecret: string; orderId?: number }

export default function CheckoutComplete({ clientSecret, orderId }: Props) {
  const [message, setMessage] = useState("Verifying your payment with Stripe…")
  const { refresh: refreshCart } = useCart()

  useEffect(() => {
    let active = true
    async function verifyAndClear() {
      let paymentIntentId = ""
      if (clientSecret) {
        if (!stripePromise) { setMessage("Stripe is not configured in this local preview."); return }
        const stripe = await stripePromise
        if (!stripe) { setMessage("Stripe is not configured in this local preview."); return }
        const { paymentIntent, error } = await stripe.retrievePaymentIntent(clientSecret)
        if (!active) return
        if (error || !paymentIntent) { setMessage("We could not verify the payment. Check your Stripe test dashboard before trying again."); return }
        if (paymentIntent.status === "processing") { setMessage("Your payment is processing. WooCommerce will update the order when Stripe confirms it."); return }
        if (paymentIntent.status === "requires_payment_method") { setMessage("Payment was not completed. Return to checkout and try another payment method."); return }
        if (paymentIntent.status !== "succeeded") { setMessage("Your payment needs another step. Return to checkout to continue."); return }
        paymentIntentId = paymentIntent.id
      } else if (!orderId) {
        setMessage("We could not verify the payment return. Contact support before retrying.")
        return
      }

      setMessage("Payment succeeded. Confirming your WooCommerce order and clearing your bag…")
      for (let attempt = 0; attempt < 12 && active; attempt++) {
        try {
          const response = await fetch("/api/checkout/clear-cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(paymentIntentId ? { paymentIntentId } : { orderId }),
          })
          const result = await response.json()
          if (response.ok && result.cleared === true) {
            await refreshCart()
            if (active) setMessage(`Payment received. Your bag is clear. WooCommerce is confirming order #${result.orderNumber}.`)
            return
          }
          if (response.status !== 202 && response.status < 500) {
            if (active) setMessage(result.message || "Payment succeeded, but the bag could not be cleared automatically. Do not pay again; contact support.")
            return
          }
        } catch { /* Retry transient local sync failures without repeating payment. */ }
        await new Promise(resolve => setTimeout(resolve, 1500))
      }
      if (active) setMessage("Payment succeeded, but WooCommerce is still syncing. Do not pay again; reload this page shortly to retry bag cleanup.")
    }
    void verifyAndClear()
    return () => { active = false }
  }, [clientSecret, orderId, refreshCart])

  return <main className={styles.page}><header className={styles.heading}><p>VITACRUX CHECKOUT</p><h1>Payment update</h1></header><section className={styles.message} role="status"><p>{message}</p><Link href="/collections">Continue shopping</Link></section></main>
}
