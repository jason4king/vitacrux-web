import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createHash } from "node:crypto"
import Stripe from "stripe"
import { storeApiRequest } from "@/lib/woo/store-api"
import { wooRestRequest } from "@/lib/woo/rest-api"
import { accountCookie, currentCustomer } from "@/lib/woo/account"
import { isAllowedOrigin } from "@/lib/allowed-origin"
import { BLOCKED_US_STATES_NOTE, isShippingAddress, isShippingCountry } from "@/lib/countries"
import { stripeServerKeys } from "@/lib/stripe-keys"
import { metaCheckoutMeta } from "@/lib/meta-capi"

export const runtime = "nodejs"

const CART_COOKIE = "vitacrux_cart_token"
const ORDER_PI_META = "vitacrux_stripe_payment_intent_id"
const ORDER_ATTEMPT_META = "vitacrux_stripe_attempt_key"

type AddressInput = {
  firstName: string
  lastName: string
  email: string
  phone: string
  address1: string
  address2: string
  city: string
  state: string
  postcode: string
  country: string
}

type ShippingRate = { package_id: number; rate_id: string }

type ShippingChoice = { packageId: number; packageName: string; rateId: string; name: string; price: string; selected: boolean }

function shippingChoices(cart: Record<string, unknown>): ShippingChoice[] {
  if (!Array.isArray(cart.shipping_rates)) return []
  return cart.shipping_rates.flatMap((group: unknown, index: number) => {
    if (!group || typeof group !== "object") return []
    const item = group as Record<string, unknown>
    const packageId = Number.isSafeInteger(item.package_id) ? item.package_id as number : index
    const packageName = typeof item.package_name === "string" ? item.package_name : `Delivery ${index + 1}`
    if (!Array.isArray(item.shipping_rates)) return []
    return item.shipping_rates.flatMap((rate: unknown) => {
      if (!rate || typeof rate !== "object") return []
      const value = rate as Record<string, unknown>
      if (typeof value.rate_id !== "string" || !value.rate_id || typeof value.name !== "string") return []
      const nestedPrice = value.price && typeof value.price === "object" ? value.price as Record<string, unknown> : null
      const price = typeof value.price === "string" ? value.price : nestedPrice?.value
      if (typeof price !== "string" || !/^\d+$/.test(price)) return []
      return [{ packageId, packageName, rateId: value.rate_id, name: value.name, price, selected: value.selected === true }]
    })
  })
}

function jsonError(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } })
}


function stripeConfig() {
  // Respect TLS certificate validation for Stripe even if the parent Windows shell disables it.
  if (process.env.NODE_TLS_REJECT_UNAUTHORIZED === "0") process.env.NODE_TLS_REJECT_UNAUTHORIZED = "1"
  const keys = stripeServerKeys()
  if (!keys || !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) throw new Error("Stripe keys are not configured")
  return new Stripe(keys.secret, { maxNetworkRetries: 2, timeout: 15000 })
}

function metaValue(order: Record<string, unknown>, name: string) {
  if (!Array.isArray(order.meta_data)) return ""
  const item = order.meta_data.find(value => value && typeof value === "object" && (value as Record<string, unknown>).key === name) as Record<string, unknown> | undefined
  return typeof item?.value === "string" ? item.value : ""
}

function minorToDecimal(value: unknown, minorUnit: number): string | null {
  if (typeof value !== "string" || !/^\d+$/.test(value) || !Number.isInteger(minorUnit) || minorUnit < 0 || minorUnit > 6) return null
  const amount = BigInt(value)
  const divisor = BigInt(10) ** BigInt(minorUnit)
  const whole = amount / divisor
  if (minorUnit === 0) return whole.toString()
  return `${whole}.${(amount % divisor).toString().padStart(minorUnit, "0")}`
}

function minorValue(value: unknown): number | null {
  return typeof value === "string" && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null
}

async function orderLinesFromCart(cart: Record<string, unknown>, minorUnit: number) {
  if (!Array.isArray(cart.items) || cart.items.length === 0) return null
  const lines: Record<string, unknown>[] = []
  for (const raw of cart.items) {
    if (!raw || typeof raw !== "object") return null
    const item = raw as Record<string, unknown>
    const id = item.id
    const quantity = item.quantity
    const itemTotals = item.totals && typeof item.totals === "object" ? item.totals as Record<string, unknown> : null
    const subtotal = minorToDecimal(itemTotals?.line_subtotal, minorUnit)
    const lineTotal = minorToDecimal(itemTotals?.line_total, minorUnit)
    const subtotalTax = minorValue(itemTotals?.line_subtotal_tax)
    const lineTax = minorValue(itemTotals?.line_total_tax)
    if (!Number.isSafeInteger(id) || Number(id) < 1 || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || !subtotal || !lineTotal || subtotalTax === null || lineTax === null || subtotalTax !== 0 || lineTax !== 0) return null

    const line: Record<string, unknown> = { quantity, subtotal, total: lineTotal }
    if (item.type === "variation") {
      const parentResult = await wooRestRequest(`products/${Number(id)}`, "GET")
      if (!parentResult.response.ok || !parentResult.data || typeof parentResult.data !== "object") return null
      const variationData = parentResult.data as Record<string, unknown>
      // WooCommerce REST exposes this as `parent_id`; Store API uses `parent`.
      const parent = variationData.parent_id ?? variationData.parent
      if (!Number.isSafeInteger(parent) || Number(parent) < 1) return null
      line.product_id = parent
      line.variation_id = id
    } else if (item.type === "simple") {
      line.product_id = id
    } else {
      return null
    }
    lines.push(line)
  }
  return lines
}

function orderShippingLines(cart: Record<string, unknown>, minorUnit: number, selections: ShippingRate[]) {
  const groups = Array.isArray(cart.shipping_rates) ? cart.shipping_rates : []
  const result: Record<string, unknown>[] = []
  for (const [index, rawGroup] of groups.entries()) {
    if (!rawGroup || typeof rawGroup !== "object") return null
    const group = rawGroup as Record<string, unknown>
    const packageId = Number.isSafeInteger(group.package_id) ? group.package_id as number : index
    const selection = selections.find(rate => rate.package_id === packageId)
    const selected = selection ? shippingChoices({ shipping_rates: [group] }).find(rate => rate.rateId === selection.rate_id) : undefined
    if (!selected) return null
    const [methodId, instanceId] = selected.rateId.split(":", 2)
    const total = minorToDecimal(selected.price, minorUnit)
    if (!methodId || !total) return null
    // WooCommerce REST schema defines instance_id as a string, even when numeric.
    result.push({ method_id: methodId, method_title: selected.name, instance_id: /^\d+$/.test(instanceId ?? "") ? instanceId : undefined, total })
  }
  return result
}

function validDraftOrder(data: unknown): data is Record<string, unknown> {
  return Boolean(data && typeof data === "object" && Number.isSafeInteger((data as Record<string, unknown>).id) && Number((data as Record<string, unknown>).id) > 0)
}

function safeWooErrorCode(data: unknown) {
  if (!data || typeof data !== "object") return "unavailable"
  const code = (data as Record<string, unknown>).code
  return typeof code === "string" && /^[a-z0-9_-]{1,80}$/i.test(code) ? code : "unavailable"
}

function parseAddress(value: unknown): AddressInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const input = value as Record<string, unknown>
  const names = ["firstName", "lastName", "email", "phone", "address1", "address2", "city", "state", "postcode"] as const
  if (names.some(name => typeof input[name] !== "string" || (input[name] as string).length > (name === "address2" ? 100 : 120))) return null
  const address = Object.fromEntries(names.map(name => [name, (input[name] as string).trim()])) as AddressInput
  // Older clients sent no country: those were always U.S. addresses.
  const country = input.country === undefined ? "US" : typeof input.country === "string" ? input.country.trim().toUpperCase() : ""
  if (!isShippingCountry(country)) return null
  if (!address.firstName || !address.lastName || !/^\S+@\S+\.\S+$/.test(address.email) || address.phone.replace(/\D/g, "").length < 7 || !address.address1 || !address.city) return null
  if (country === "US") {
    if (!/^[A-Za-z]{2}$/.test(address.state) || !/^\d{5}(?:-\d{4})?$/.test(address.postcode)) return null
  } else {
    // WooCommerce checks state and postcode rules for each country when the cart address is updated.
    if (address.state.length > 100 || address.postcode.length > 20 || !/^[\p{L}\p{N} .'-]*$/u.test(address.state) || !/^[A-Za-z0-9 -]*$/.test(address.postcode)) return null
  }
  return { ...address, country }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  let originUrl: URL
  try { if (!origin) return jsonError("Request not allowed.", 403); originUrl = new URL(origin) } catch { return jsonError("Request not allowed.", 403) }
  if (!host || originUrl.host !== host || !isAllowedOrigin(originUrl)) return jsonError("Request not allowed.", 403)

  try {
    const text = await request.text()
    if (text.length > 8192) return jsonError("Request is too large.", 413)
    let input: unknown
    try { input = JSON.parse(text) } catch { return jsonError("Invalid checkout details.", 400) }
    const body = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : null
    const address = body ? parseAddress(body.address) : null
    const action = body?.action === "prepare" ? "prepare" : body?.action === "payment" ? "payment" : ""
    if (!action) return jsonError("Invalid checkout action.", 400)
    if (!address) return jsonError("Enter a valid shipping and billing address.", 400)
    if (!isShippingAddress(address.country, address.state)) return jsonError(BLOCKED_US_STATES_NOTE, 422)
    // Resolve ownership only from the authenticated, server-side account session.
    // Store API carts use a separate guest session and do not attach this customer.
    const cookieStore = await cookies()
    const customer = cookieStore.has(accountCookie) ? await currentCustomer() : null
    if (cookieStore.has(accountCookie) && !customer) return jsonError("Your account session expired. Sign in again before checkout.", 401)
    const customerId = customer?.id ?? 0
    const stripe = stripeConfig()

    const token = (await cookies()).get(CART_COOKIE)?.value
    if (!token || token.length > 4096) return jsonError("Your cart session expired. Return to your bag and try again.", 409)

    const wcAddress = {
      first_name: address.firstName,
      last_name: address.lastName,
      address_1: address.address1,
      address_2: address.address2,
      city: address.city,
      state: address.country === "US" ? address.state.toUpperCase() : address.state,
      postcode: address.postcode.toUpperCase(),
      country: address.country,
    }
    let updatedCart = await storeApiRequest("cart/update-customer", {
      method: "POST",
      cartToken: token,
      body: { billing_address: { ...wcAddress, email: address.email, phone: address.phone }, shipping_address: wcAddress },
    })
    if (!updatedCart.response.ok || !updatedCart.data || typeof updatedCart.data !== "object") {
      // WooCommerce explains address problems (for example an unknown state or postcode format).
      // The specific reason is in data.params (e.g. "The provided state (XX) is not valid. Must be one of: …").
      const wooError = updatedCart.data && typeof updatedCart.data === "object" ? updatedCart.data as { message?: unknown; data?: { params?: Record<string, unknown> } } : undefined
      const wooMessage = Object.values(wooError?.data?.params ?? {}).find(value => typeof value === "string") ?? wooError?.message
      return jsonError(typeof wooMessage === "string" && wooMessage.length < 300 ? wooMessage.replace(/<[^>]*>/g, "") : "We couldn’t use this delivery address. Please check it and try again.", 422)
    }
    let cart = updatedCart.data as Record<string, unknown> & { items_count?: unknown; needs_shipping?: unknown; totals?: { total_price?: unknown; currency_code?: unknown; currency_minor_unit?: unknown } }
    const currentChoices = shippingChoices(cart)
    if (action === "prepare") {
      const response = NextResponse.json({ shippingRequired: cart.needs_shipping === true, shippingChoices: currentChoices }, { headers: { "Cache-Control": "no-store" } })
      const nextToken = updatedCart.cartToken
      if (nextToken && nextToken.length < 4096) response.cookies.set(CART_COOKIE, nextToken, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 30 })
      return response
    }
    let selectedShippingRates: ShippingRate[] = []
    if (cart.needs_shipping === true) {
      const rawSelections = body?.shippingRates
      if (!Array.isArray(rawSelections)) return jsonError("Choose a delivery option to continue.", 400)
      const selections = rawSelections.flatMap((selection: unknown) => selection && typeof selection === "object" && Number.isSafeInteger((selection as Record<string, unknown>).packageId) && typeof (selection as Record<string, unknown>).rateId === "string" ? [{ package_id: (selection as Record<string, unknown>).packageId as number, rate_id: (selection as Record<string, unknown>).rateId as string }] : []) as ShippingRate[]
      const groups = Array.isArray(cart.shipping_rates) ? cart.shipping_rates as Record<string, unknown>[] : []
      if (selections.length !== groups.length || groups.some((group, index) => {
        const packageId = Number.isSafeInteger(group.package_id) ? group.package_id as number : index
        const selection = selections.find(item => item.package_id === packageId)
        return !selection || !shippingChoices({ shipping_rates: [group] }).some(choice => choice.rateId === selection.rate_id)
      })) return jsonError("A selected delivery option is no longer available. Refresh delivery options and try again.", 409)
      selectedShippingRates = selections
      for (const selection of selections) {
        const selected = await storeApiRequest("cart/select-shipping-rate", { method: "POST", cartToken: updatedCart.cartToken ?? token, body: selection })
        if (!selected.response.ok || !selected.data || typeof selected.data !== "object") return jsonError("WooCommerce could not apply the selected delivery option.", 422)
        updatedCart = selected
        cart = selected.data as typeof cart
      }
    }
    const total = cart.totals
    if (!Number.isInteger(cart.items_count) || Number(cart.items_count) < 1 || !total || typeof total.total_price !== "string" || !/^\d+$/.test(total.total_price) || !Number.isInteger(total.currency_minor_unit) || Number(total.currency_minor_unit) < 0 || Number(total.currency_minor_unit) > 6 || typeof total.currency_code !== "string" || !/^[A-Z]{3}$/.test(total.currency_code)) return jsonError("Your cart is empty or its total is not available.", 409)
    const amount = Number(total.total_price)
    if (total.currency_code !== "USD" || total.currency_minor_unit !== 2 || !Number.isSafeInteger(amount) || amount < 50 || amount > 99999999) return jsonError("Local Stripe checkout currently supports U.S. dollar orders from $0.50 to $999,999.99.", 422)

    // WooCommerce 10.8 defers draft creation: GET /checkout returns order_id=0.
    // Create a local checkout-draft through the authenticated REST API from the
    // server-verified Store API cart, then verify its amount before Stripe is called.
    const coupons = Array.isArray(cart.coupons) ? cart.coupons : []
    const fees = Array.isArray(cart.fees) ? cart.fees : []
    const cartTotals = cart.totals as Record<string, unknown>
    const shippingTax = minorValue(cartTotals.total_shipping_tax)
    // Coupons are copied to the order by code; WooCommerce recalculates the discount, and the
    // order total must still equal the cart total below before Stripe is called.
    const couponLines = coupons.flatMap((coupon: unknown) => coupon && typeof coupon === "object" && typeof (coupon as Record<string, unknown>).code === "string" ? [{ code: (coupon as Record<string, unknown>).code as string }] : [])
    if (couponLines.length !== coupons.length || fees.length || shippingTax === null || shippingTax !== 0 || minorValue(cartTotals.total_tax) !== 0) {
      return jsonError("This checkout currently cannot safely map fees or taxes to a WooCommerce order. Please contact us to complete your order.", 422)
    }
    const lineItems = await orderLinesFromCart(cart, Number(total.currency_minor_unit))
    const shippingLines = cart.needs_shipping === true ? orderShippingLines(cart, Number(total.currency_minor_unit), selectedShippingRates) : []
    if (!lineItems || !shippingLines) return jsonError("WooCommerce could not safely map the current cart items or shipping selection to an order.", 422)
    const checkoutCartToken = updatedCart.cartToken ?? token
    const cartFingerprint = createHash("sha256").update(checkoutCartToken).digest("hex")

    const draftResult = await wooRestRequest("orders", "POST", {
      status: "checkout-draft",
      customer_id: customerId,
      currency: total.currency_code,
      billing: { ...wcAddress, email: address.email, phone: address.phone, company: "" },
      shipping: { ...wcAddress, phone: address.phone, company: "" },
      line_items: lineItems,
      shipping_lines: shippingLines,
      ...(couponLines.length ? { coupon_lines: couponLines } : {}),
      created_via: "vitacrux-headless",
      meta_data: [
        { key: "_vitacrux_checkout_source", value: "headless-local" },
        { key: "vitacrux_cart_fingerprint", value: cartFingerprint },
        ...metaCheckoutMeta(request),
      ],
    })
    if (!draftResult.response.ok) {
      return jsonError(`WooCommerce order creation failed (HTTP ${draftResult.response.status}; code: ${safeWooErrorCode(draftResult.data)}). Check the local REST API key permissions and WooCommerce logs.`, 502)
    }
    if (!validDraftOrder(draftResult.data)) {
      const fields = draftResult.data && typeof draftResult.data === "object" ? Object.keys(draftResult.data).filter(key => /^[A-Za-z0-9_]+$/.test(key)).slice(0, 12).join(", ") : "none"
      return jsonError(`WooCommerce created no usable order ID (HTTP ${draftResult.response.status}; fields: ${fields || "none"}).`, 502)
    }
    const order = draftResult.data
    if (order.customer_id !== customerId) return jsonError("WooCommerce could not link this order to your account. No payment was started.", 502)
    const orderId = Number(order.id)
    const orderCurrency = typeof order.currency === "string" ? order.currency.toUpperCase() : ""
    const orderTotal = typeof order.total === "string" ? Number(order.total) : NaN
    const orderMinor = Math.round(orderTotal * 10 ** Number(total.currency_minor_unit))
    if (orderCurrency !== total.currency_code || !Number.isSafeInteger(orderMinor) || orderMinor !== amount) return jsonError("The WooCommerce checkout total changed. Refresh your cart and try again.", 409)
    if (order.status !== "checkout-draft" && order.status !== "pending") return jsonError("WooCommerce created an order in an unexpected status; no payment was started.", 409)

    if (action !== "payment") return jsonError("Invalid checkout action.", 400)

    const currency = total.currency_code.toLowerCase()
    const previousIntentId = metaValue(order, ORDER_PI_META)
    const previousAttempt = metaValue(order, ORDER_ATTEMPT_META)
    let intent: Stripe.PaymentIntent | null = null
    if (/^pi_[A-Za-z0-9]+$/.test(previousIntentId)) {
      try { intent = await stripe.paymentIntents.retrieve(previousIntentId) } catch { intent = null }
    }
    if (intent?.status === "succeeded") return jsonError("This order has already been paid.", 409)
    if (intent && intent.amount === amount && intent.currency === currency && intent.client_secret && intent.status === "requires_payment_method") {
      await stripe.paymentIntents.update(intent.id, { receipt_email: address.email })
      return NextResponse.json({ clientSecret: intent.client_secret, orderNumber: String(order.number ?? orderId), amount, currency }, { headers: { "Cache-Control": "no-store" } })
    }
    if (intent && intent.status !== "canceled") {
      try { await stripe.paymentIntents.cancel(intent.id) } catch { return jsonError("A previous payment attempt is still active. Wait a moment and retry.", 409) }
    }

    const attemptKey = previousIntentId && previousAttempt ? crypto.randomUUID() : previousAttempt || crypto.randomUUID()
    const savedAttempt = await wooRestRequest(`orders/${orderId}`, "PUT", { meta_data: [{ key: ORDER_ATTEMPT_META, value: attemptKey }] })
    if (!savedAttempt.response.ok) return jsonError("WooCommerce could not prepare a secure payment attempt.", 502)

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
      receipt_email: address.email,
      description: `Vitacrux order ${String(order.number ?? orderId)}`,
      metadata: { woo_order_id: String(orderId), checkout: "vitacrux-headless" },
    }, { idempotencyKey: `woo-order-${orderId}-${attemptKey}` })

    const savedPayment = await wooRestRequest(`orders/${orderId}`, "PUT", {
      status: "pending",
      payment_method: "stripe",
      payment_method_title: "Credit or debit card",
      meta_data: [{ key: ORDER_PI_META, value: paymentIntent.id }],
    })
    if (!savedPayment.response.ok) {
      await stripe.paymentIntents.cancel(paymentIntent.id).catch(() => undefined)
      return jsonError("WooCommerce could not link the payment to its order. No charge was taken.", 502)
    }
    if (!paymentIntent.client_secret) return jsonError("Stripe did not return a secure payment session.", 502)

    const response = NextResponse.json({ clientSecret: paymentIntent.client_secret, orderNumber: String(order.number ?? orderId), amount, currency }, { headers: { "Cache-Control": "no-store" } })
    const nextToken = updatedCart.cartToken
    if (nextToken && nextToken.length < 4096) response.cookies.set(CART_COOKIE, nextToken, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 30 })
    return response
  } catch (error) {
    if (error instanceof Error && (error.message.includes("keys are not configured") || error.message.includes("credentials") || error.message.includes("endpoint is invalid"))) return jsonError("Payments are temporarily unavailable. Please try again later.", 503)
    return jsonError("We could not prepare payment. Your card has not been charged.", 502)
  }
}
