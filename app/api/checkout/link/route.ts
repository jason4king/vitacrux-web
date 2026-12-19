import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { storeApiRequest } from "@/lib/woo/store-api"
import { siteOrigin } from "@/lib/allowed-origin"

// Checkout links from Instagram/Facebook Shop (Meta's checkout URL format):
//   /checkout?products=wc-71:1,wc-85:2&coupon=CODE
// /checkout forwards those links here. The bag is replaced with exactly the linked items:
// existing items and coupons are removed first, so opening the same link again never
// stacks quantities. Ids are the catalog feed ids (wc-<product or variation id>); unknown,
// unpublished or sold-out items are skipped and the rest are still added. The coupon is
// applied when WooCommerce accepts it for this bag. Then the visitor lands on /checkout.
// See docs/META_CHECKOUT_LINK.md.

export const runtime = "nodejs"

const CART_COOKIE = "vitacrux_cart_token"
const MAX_LINES = 20

function parseCheckoutProducts(raw: string) {
  const quantities = new Map<number, number>()
  for (const part of raw.split(",").slice(0, MAX_LINES)) {
    const match = part.trim().match(/^(?:wc-)?(\d{1,12}):?(\d{1,3})?$/i)
    if (!match) continue
    const id = Number(match[1])
    const quantity = match[2] === undefined ? 1 : Number(match[2])
    if (!Number.isSafeInteger(id) || id < 1 || quantity < 1) continue
    quantities.set(id, Math.min(99, (quantities.get(id) ?? 0) + quantity))
  }
  return [...quantities].map(([id, quantity]) => ({ id, quantity }))
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const items = parseCheckoutProducts(params.get("products") ?? "")
  const coupon = (params.get("coupon") ?? "").trim()
  const notices: string[] = []
  let token = (await cookies()).get(CART_COOKIE)?.value
  if (token && token.length > 4096) token = undefined
  const remember = (next: string | null) => { if (next && next.length < 4096) token = next }

  try {
    // A first-time visitor has no cart yet: Store API issues a Cart-Token on the first read,
    // and later changes must carry it.
    if (!token) remember((await storeApiRequest("cart", {})).cartToken)
    if (items.length) {
      remember((await storeApiRequest("cart/items", { method: "DELETE", cartToken: token })).cartToken)
      remember((await storeApiRequest("cart/coupons", { method: "DELETE", cartToken: token })).cartToken)
      let skipped = 0
      for (const item of items) {
        const result = await storeApiRequest("cart/add-item", { method: "POST", cartToken: token, body: { id: item.id, quantity: item.quantity } })
        remember(result.cartToken)
        if (!result.response.ok) skipped++
      }
      if (skipped) notices.push("unavailable")
    }
    if (coupon) {
      const valid = /^[\p{L}\p{N} _.-]{1,50}$/u.test(coupon)
      const result = valid ? await storeApiRequest("cart/apply-coupon", { method: "POST", cartToken: token, body: { code: coupon } }) : null
      if (result) remember(result.cartToken)
      if (!result?.response.ok) notices.push("coupon")
    }
  } catch {
    notices.push("error")
  }

  const destination = new URL("/checkout", siteOrigin() ?? request.nextUrl.origin)
  if (notices.length) destination.searchParams.set("notice", notices.join(","))
  const response = NextResponse.redirect(destination, { status: 303, headers: { "Cache-Control": "no-store" } })
  if (token) response.cookies.set(CART_COOKIE, token, { httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 30 })
  return response
}
