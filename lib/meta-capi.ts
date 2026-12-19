import "server-only"
import { createHash } from "node:crypto"
import type { NextRequest } from "next/server"

// Server side of Meta tracking: the Conversions API sends each paid order as a Purchase
// event from the Stripe webhook, so purchases are counted even when the browser pixel is
// blocked. The browser sends the same event with the same event id (purchase-<order id>),
// and Meta keeps one of the two. See docs/META_PIXEL.md.
//
// Configuration (server .env.local): NEXT_PUBLIC_META_PIXEL_ID, META_CAPI_ACCESS_TOKEN,
// optional META_CAPI_TEST_EVENT_CODE (Events Manager → Test events) and
// META_GRAPH_API_VERSION.

export const META_ATTRIBUTION_META = "_vitacrux_meta_attribution"
export const META_OPT_OUT_META = "_vitacrux_meta_opt_out"

type Attribution = { fbp?: string; fbc?: string; ip?: string; ua?: string; url?: string }

function configuration() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? ""
  const token = process.env.META_CAPI_ACCESS_TOKEN ?? ""
  if (!/^\d{5,20}$/.test(pixelId) || token.length < 20) return null
  const version = /^v\d{2}\.\d$/.test(process.env.META_GRAPH_API_VERSION ?? "") ? process.env.META_GRAPH_API_VERSION! : "v24.0"
  const testCode = /^[A-Za-z0-9]{1,40}$/.test(process.env.META_CAPI_TEST_EVENT_CODE ?? "") ? process.env.META_CAPI_TEST_EVENT_CODE! : ""
  return { pixelId, token, version, testCode }
}

// Order meta saved when checkout starts: Meta's browser cookies and request details that
// Meta uses to match the purchase to an ad click. A Global Privacy Control signal is saved
// as an opt-out instead, and that order is never sent to Meta.
export function metaCheckoutMeta(request: NextRequest): { key: string; value: string }[] {
  if (!configuration()) return []
  if (request.headers.get("sec-gpc") === "1") return [{ key: META_OPT_OUT_META, value: "1" }]
  const cookie = (name: string) => {
    const value = request.cookies.get(name)?.value ?? ""
    return /^fb\.\d\.\d+\.[A-Za-z0-9._-]{1,200}$/.test(value) ? value : undefined
  }
  const ip = (request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0] ?? request.headers.get("x-real-ip") ?? "").trim()
  const referer = request.headers.get("referer") ?? ""
  const attribution: Attribution = {
    fbp: cookie("_fbp"),
    fbc: cookie("_fbc"),
    ip: /^[0-9a-fA-F.:]{3,45}$/.test(ip) ? ip : undefined,
    ua: request.headers.get("user-agent")?.slice(0, 500) || undefined,
    url: referer.startsWith("https://") ? referer.slice(0, 500) : undefined,
  }
  return [{ key: META_ATTRIBUTION_META, value: JSON.stringify(attribution) }]
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex")
const hashed = (value: string) => value ? [sha256(value)] : undefined

function metaValue(order: Record<string, unknown>, key: string) {
  const item = Array.isArray(order.meta_data) ? order.meta_data.find(entry => entry && typeof entry === "object" && (entry as Record<string, unknown>).key === key) as Record<string, unknown> | undefined : undefined
  return typeof item?.value === "string" ? item.value : ""
}
function text(record: unknown, key: string) {
  const value = record && typeof record === "object" ? (record as Record<string, unknown>)[key] : undefined
  return typeof value === "string" ? value.trim() : ""
}

// Normalization follows Meta's customer information parameters: lowercase, no spaces or
// punctuation where required, phone numbers with country code, U.S. ZIP codes as 5 digits.
function userData(order: Record<string, unknown>, attribution: Attribution) {
  const billing = order.billing
  const shipping = order.shipping
  const country = (text(shipping, "country") || text(billing, "country")).toLowerCase()
  let phone = (text(billing, "phone") || text(shipping, "phone")).replace(/\D/g, "")
  if (country === "us" && phone.length === 10) phone = `1${phone}`
  const zip = (text(shipping, "postcode") || text(billing, "postcode")).toLowerCase().replace(/\s/g, "")
  return {
    em: hashed(text(billing, "email").toLowerCase()),
    ph: hashed(phone),
    fn: hashed((text(billing, "first_name") || text(shipping, "first_name")).toLowerCase()),
    ln: hashed((text(billing, "last_name") || text(shipping, "last_name")).toLowerCase()),
    ct: hashed((text(shipping, "city") || text(billing, "city")).toLowerCase().replace(/[^a-z]/g, "")),
    st: hashed((text(shipping, "state") || text(billing, "state")).toLowerCase().replace(/[^a-z]/g, "")),
    zp: hashed(country === "us" ? zip.slice(0, 5) : zip),
    country: hashed(country),
    external_id: Number(order.customer_id) > 0 ? hashed(`wc-customer-${order.customer_id}`) : undefined,
    client_ip_address: attribution.ip,
    client_user_agent: attribution.ua,
    fbp: attribution.fbp,
    fbc: attribution.fbc,
  }
}

export function metaPurchaseContents(order: Record<string, unknown>) {
  const lines = Array.isArray(order.line_items) ? order.line_items as Record<string, unknown>[] : []
  return lines.flatMap(line => {
    const id = Number(line.variation_id) > 0 ? Number(line.variation_id) : Number(line.product_id)
    const quantity = Number(line.quantity)
    const total = Number(line.total)
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1) return []
    return [{ id: `wc-${id}`, quantity, item_price: Number.isFinite(total) ? Math.round(total / quantity * 100) / 100 : undefined }]
  })
}

// Sends one paid WooCommerce order (REST API shape) as a Purchase. Never throws: tracking
// must not affect payment handling.
export async function sendMetaPurchase(order: Record<string, unknown>) {
  try {
    const config = configuration()
    const orderId = Number(order.id)
    if (!config || !Number.isSafeInteger(orderId) || metaValue(order, META_OPT_OUT_META) === "1") return
    let attribution: Attribution = {}
    try { attribution = JSON.parse(metaValue(order, META_ATTRIBUTION_META) || "{}") as Attribution } catch { attribution = {} }
    const contents = metaPurchaseContents(order)
    const value = Number(order.total)
    const event = {
      event_name: "Purchase",
      event_time: Math.floor(Date.now() / 1000),
      event_id: `purchase-${orderId}`,
      action_source: "website",
      event_source_url: attribution.url,
      user_data: userData(order, attribution),
      custom_data: {
        currency: typeof order.currency === "string" ? order.currency : "USD",
        value: Number.isFinite(value) ? value : 0,
        content_type: "product",
        content_ids: contents.map(item => item.id),
        contents,
        num_items: contents.reduce((sum, item) => sum + item.quantity, 0),
        order_id: String(order.number ?? orderId),
      },
    }
    const response = await fetch(`https://graph.facebook.com/${config.version}/${config.pixelId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event], access_token: config.token, ...(config.testCode ? { test_event_code: config.testCode } : {}) }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    })
    if (!response.ok) {
      const detail = await response.json().catch(() => null) as { error?: { message?: string; code?: number } } | null
      console.error(`Meta Conversions API rejected order ${orderId}: HTTP ${response.status} ${detail?.error?.code ?? ""} ${(detail?.error?.message ?? "").slice(0, 200)}`)
    }
  } catch (error) {
    console.error(`Meta Conversions API request failed: ${error instanceof Error ? error.name : "unknown error"}`)
  }
}
