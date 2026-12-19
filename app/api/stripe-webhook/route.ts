import { NextRequest, NextResponse } from "next/server"
import Stripe from "stripe"
import { wooRestRequest } from "@/lib/woo/rest-api"
import { sendMetaPurchase } from "@/lib/meta-capi"
import { matchesStripeMode, stripeServerKeys } from "@/lib/stripe-keys"

export const runtime = "nodejs"

function stripeClient() {
  const keys = stripeServerKeys()
  if (!keys) throw new Error("Stripe keys are not configured")
  return { stripe: new Stripe(keys.secret, { maxNetworkRetries: 2, timeout: 15000 }), mode: keys.mode }
}

function metaValue(order: Record<string, unknown>, key: string) {
  if (!Array.isArray(order.meta_data)) return ""
  const item = order.meta_data.find(value => value && typeof value === "object" && (value as Record<string, unknown>).key === key) as Record<string, unknown> | undefined
  return typeof item?.value === "string" ? item.value : ""
}

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature")
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? ""
  if (!signature || !webhookSecret.startsWith("whsec_")) return NextResponse.json({ message: "Webhook is not configured." }, { status: 400 })

  let event: Stripe.Event
  let mode: "test" | "live"
  try {
    const payload = await request.text()
    const client = stripeClient()
    mode = client.mode
    event = client.stripe.webhooks.constructEvent(payload, signature, webhookSecret)
  } catch {
    return NextResponse.json({ message: "Invalid Stripe webhook signature." }, { status: 400 })
  }
  if (event.type !== "payment_intent.succeeded") return NextResponse.json({ received: true })

  const intent = event.data.object as Stripe.PaymentIntent
  if (!matchesStripeMode(intent.livemode, mode) || intent.metadata.checkout !== "vitacrux-headless" || !/^\d+$/.test(intent.metadata.woo_order_id ?? "")) return NextResponse.json({ received: true })
  const orderId = Number(intent.metadata.woo_order_id)
  if (!Number.isSafeInteger(orderId) || orderId < 1) return NextResponse.json({ received: true })

  try {
    const { response, data } = await wooRestRequest(`orders/${orderId}`, "GET")
    if (!response.ok || !data || typeof data !== "object") return NextResponse.json({ message: "WooCommerce order lookup failed." }, { status: 502 })
    const order = data as Record<string, unknown>
    const orderTotal = typeof order.total === "string" ? Number(order.total) : NaN
    const isAlreadyPaid = ["processing", "completed"].includes(String(order.status)) && order.transaction_id === intent.id
    if (isAlreadyPaid) return NextResponse.json({ received: true })
    if (metaValue(order, "vitacrux_stripe_payment_intent_id") !== intent.id) return NextResponse.json({ message: "Payment intent does not match the WooCommerce order." }, { status: 409 })
    if (intent.currency !== "usd" || order.currency !== "USD" || !Number.isFinite(orderTotal) || Math.round(orderTotal * 100) !== intent.amount) return NextResponse.json({ message: "Payment amount does not match the WooCommerce order." }, { status: 409 })
    if (order.status !== "pending") return NextResponse.json({ message: "WooCommerce order is not awaiting payment." }, { status: 409 })

    const { response: updateResponse } = await wooRestRequest(`orders/${orderId}`, "PUT", { set_paid: true, transaction_id: intent.id, payment_method: "stripe", payment_method_title: "Credit or debit card" })
    if (!updateResponse.ok) return NextResponse.json({ message: "WooCommerce could not record the successful payment." }, { status: 502 })
    // Sent only on the first successful update, so Stripe retries never repeat it.
    await sendMetaPurchase(order)
    return NextResponse.json({ received: true })
  } catch {
    return NextResponse.json({ message: "Payment order synchronization failed." }, { status: 502 })
  }
}
