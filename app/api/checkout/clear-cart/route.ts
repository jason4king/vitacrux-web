import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import Stripe from "stripe"
import { storeApiRequest } from "@/lib/woo/store-api"
import { wooRestRequest } from "@/lib/woo/rest-api"
import { isAllowedOrigin } from "@/lib/allowed-origin"
import { metaPurchaseContents } from "@/lib/meta-capi"
import { matchesStripeMode, stripeServerKeys } from "@/lib/stripe-keys"

export const runtime = "nodejs"

const CART_COOKIE = "vitacrux_cart_token"
const CHECKOUT_SOURCE_META = "_vitacrux_checkout_source"

function json(data: Record<string, unknown>, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } })
}

function metaValue(order: Record<string, unknown>, key: string) {
  if (!Array.isArray(order.meta_data)) return ""
  const item = order.meta_data.find(value => value && typeof value === "object" && (value as Record<string, unknown>).key === key) as Record<string, unknown> | undefined
  return typeof item?.value === "string" ? item.value : ""
}

function localOriginAllowed(request: NextRequest) {
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (!origin || !host) return false
  try {
    const url = new URL(origin)
    return url.host === host && isAllowedOrigin(url)
  } catch { return false }
}

function withCartCookie(request: NextRequest, response: NextResponse, token: string | null) {
  if (token && token.length < 4096) response.cookies.set(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  })
  return response
}

async function legacyCartMatchesOrder(cart: Record<string, unknown>, order: Record<string, unknown>) {
  if (!Array.isArray(cart.items) || !Array.isArray(order.line_items) || cart.items.length !== order.line_items.length) return false
  const cartLines: string[] = []
  for (const raw of cart.items) {
    if (!raw || typeof raw !== "object") return false
    const item = raw as Record<string, unknown>
    const id = item.id
    const quantity = item.quantity
    if (!Number.isSafeInteger(id) || !Number.isSafeInteger(quantity) || Number(quantity) < 1) return false
    let productId = Number(id)
    let variationId = 0
    if (item.type === "variation") {
      const variation = await wooRestRequest(`products/${productId}`, "GET")
      if (!variation.response.ok || !variation.data || typeof variation.data !== "object") return false
      const parentId = (variation.data as Record<string, unknown>).parent_id
      if (!Number.isSafeInteger(parentId) || Number(parentId) < 1) return false
      productId = Number(parentId)
      variationId = Number(id)
    } else if (item.type !== "simple") return false
    cartLines.push(`${productId}:${variationId}:${Number(quantity)}`)
  }

  const orderLines: string[] = []
  for (const raw of order.line_items) {
    if (!raw || typeof raw !== "object") return false
    const item = raw as Record<string, unknown>
    if (!Number.isSafeInteger(item.product_id) || !Number.isSafeInteger(item.quantity)) return false
    orderLines.push(`${Number(item.product_id)}:${Number(item.variation_id) || 0}:${Number(item.quantity)}`)
  }
  return cartLines.sort().join("|") === orderLines.sort().join("|")
}

export async function POST(request: NextRequest) {
  if (!localOriginAllowed(request)) return json({ message: "Request not allowed." }, 403)

  try {
    const text = await request.text()
    if (text.length > 1024) return json({ message: "Request too large." }, 413)
    let body: unknown
    try { body = JSON.parse(text) } catch { return json({ message: "Invalid request." }, 400) }
    const input = body && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null
    const paymentIntentId = input?.paymentIntentId
    const requestedOrderId = typeof input?.orderId === "number" && Number.isSafeInteger(input.orderId) ? input.orderId : typeof input?.orderId === "string" && /^\d{1,12}$/.test(input.orderId) ? Number(input.orderId) : null
    if (!(typeof paymentIntentId === "string" && /^pi_[A-Za-z0-9]{10,}$/.test(paymentIntentId)) && (!requestedOrderId || requestedOrderId < 1)) return json({ message: "Invalid payment reference." }, 400)

    const cartToken = (await cookies()).get(CART_COOKIE)?.value
    if (!cartToken || cartToken.length > 4096) return json({ message: "The cart session is unavailable." }, 409)

    const stripeKeys = stripeServerKeys()
    if (!stripeKeys) return json({ message: "Payment verification is unavailable." }, 503)
    const stripe = new Stripe(stripeKeys.secret, { maxNetworkRetries: 2, timeout: 15000 })
    let resolvedIntentId = paymentIntentId as string | null
    if (!resolvedIntentId && requestedOrderId) {
      const legacyOrderResult = await wooRestRequest(`orders/${requestedOrderId}`, "GET")
      const legacyOrder = legacyOrderResult.data && typeof legacyOrderResult.data === "object" ? legacyOrderResult.data as Record<string, unknown> : null
      resolvedIntentId = typeof legacyOrder?.transaction_id === "string" && /^pi_[A-Za-z0-9]{10,}$/.test(legacyOrder.transaction_id) ? legacyOrder.transaction_id : null
    }
    if (!resolvedIntentId) return json({ message: "The order does not have a verifiable Stripe transaction." }, 409)
    const intent = await stripe.paymentIntents.retrieve(resolvedIntentId)
    if (!matchesStripeMode(intent.livemode, stripeKeys.mode) || intent.status !== "succeeded" || intent.metadata.checkout !== "vitacrux-headless" || !/^\d+$/.test(intent.metadata.woo_order_id ?? "")) return json({ message: "Payment has not been confirmed." }, 409)

    const orderId = Number(intent.metadata.woo_order_id)
    if (requestedOrderId && requestedOrderId !== orderId) return json({ message: "The payment reference does not match this order." }, 409)
    if (!Number.isSafeInteger(orderId) || orderId < 1) return json({ message: "The paid order could not be verified." }, 409)
    const { response: orderResponse, data: orderData } = await wooRestRequest(`orders/${orderId}`, "GET")
    if (!orderResponse.ok || !orderData || typeof orderData !== "object") return json({ message: "The WooCommerce order could not be verified." }, 502)
    const order = orderData as Record<string, unknown>
    const total = typeof order.total === "string" ? Number(order.total) : NaN
    const isPaid = ["processing", "completed"].includes(String(order.status)) && order.transaction_id === intent.id
    if (!isPaid || order.currency !== "USD" || intent.currency !== "usd" || !Number.isFinite(total) || Math.round(total * 100) !== intent.amount) {
      return json({ pending: true, message: "WooCommerce is still confirming this paid order." }, 202)
    }

    let currentToken: string | null = cartToken
    let cartResult = await storeApiRequest("cart", { cartToken: currentToken })
    if (!cartResult.response.ok || !cartResult.data || typeof cartResult.data !== "object") return json({ message: "The paid order is confirmed, but the cart could not be refreshed." }, 502)
    currentToken = cartResult.cartToken ?? currentToken
    let cart = cartResult.data as Record<string, unknown>
    const initialItems = Array.isArray(cart.items) ? cart.items : null
    if (!initialItems) return withCartCookie(request, json({ cleared: false, message: "The cart response was invalid." }, 502), currentToken)

    if (metaValue(order, CHECKOUT_SOURCE_META) !== "headless-local") {
      return json({ message: "This order was not created by the local headless checkout." }, 409)
    }
    // Store API may rotate Cart-Token while refreshing the cart after Stripe
    // returns. Bind cleanup to the verified paid order and require the live cart
    // contents to match its purchased product/variation quantities exactly.
    // An already empty cart is an idempotent success, even if its token changed.
    if (initialItems.length > 0 && !await legacyCartMatchesOrder(cart, order)) return json({ message: "The current cart does not exactly match this paid order; it has been left unchanged." }, 409)

    for (let attempt = 0; attempt < 100; attempt++) {
      const items = Array.isArray(cart.items) ? cart.items : null
      if (!items) return withCartCookie(request, json({ cleared: false, message: "The cart response was invalid." }, 502), currentToken)
      if (items.length === 0) {
        // purchase: browser copy of the Meta Purchase event (deduplicated by event id with the webhook's server event).
        const response = json({ cleared: true, orderNumber: String(order.number ?? orderId), purchase: { orderId, value: total, currency: "USD", contents: metaPurchaseContents(order) } })
        return withCartCookie(request, response, currentToken)
      }
      const firstItem = items[0] as Record<string, unknown> | undefined
      const key = firstItem?.key
      if (typeof key !== "string" || !/^[a-zA-Z0-9_-]{8,128}$/.test(key)) return withCartCookie(request, json({ cleared: false, message: "The cart item could not be safely identified." }, 502), currentToken)
      const removed = await storeApiRequest("cart/remove-item", { method: "POST", cartToken: currentToken ?? undefined, body: { key } })
      if (!removed.response.ok || !removed.data || typeof removed.data !== "object") return withCartCookie(request, json({ cleared: false, message: "The payment is confirmed, but WooCommerce could not clear the cart. Refresh the cart and retry." }, 502), currentToken)
      currentToken = removed.cartToken ?? currentToken
      cart = removed.data as Record<string, unknown>
    }

    return withCartCookie(request, json({ cleared: false, message: "The payment is confirmed, but the cart contains too many separate items to clear automatically." }, 502), currentToken)
  } catch {
    return json({ message: "We could not verify the paid order or clear the cart." }, 502)
  }
}
