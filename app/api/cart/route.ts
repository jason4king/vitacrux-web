import { NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { storeApiRequest } from "@/lib/woo/store-api"
import { isAllowedOrigin } from "@/lib/allowed-origin"

const cartCookie = "vitacrux_cart_token"

function messageFrom(data: unknown) {
  if (data && typeof data === "object" && "message" in data && typeof data.message === "string") return data.message.slice(0, 300)
  return "The WooCommerce cart could not be updated. Please try again."
}

function setCartCookie(response: NextResponse, token: string | null, secure: boolean) {
  if (token && token.length < 4096) response.cookies.set(cartCookie, token, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 60 * 60 * 24 * 30 })
}

export async function GET(request: NextRequest) {
  try {
    const token = (await cookies()).get(cartCookie)?.value
    const result = await storeApiRequest("cart", { cartToken: token })
    const response = NextResponse.json(result.data, { status: result.response.status, headers: { "Cache-Control": "no-store" } })
    setCartCookie(response, result.cartToken, request.nextUrl.protocol === "https:")
    return response
  } catch {
    return NextResponse.json({ message: "The local WooCommerce cart is unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const requestHost = request.headers.get("host")
  let originUrl: URL | null = null
  try { if (origin) originUrl = new URL(origin) } catch { /* reject malformed origins */ }
  if (!originUrl || !requestHost || originUrl.host !== requestHost || !isAllowedOrigin(originUrl)) return NextResponse.json({ message: "Request not allowed." }, { status: 403 })

  try {
    const text = await request.text()
    if (text.length > 8192) return NextResponse.json({ message: "Request too large." }, { status: 413 })
    let input: Record<string, unknown>
    try { input = JSON.parse(text) } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400 }) }
    if (!input || typeof input !== "object" || Array.isArray(input)) return NextResponse.json({ message: "Invalid request." }, { status: 400 })

    let path: string
    let body: Record<string, unknown>
    if (input.action === "add") {
      if (!Number.isSafeInteger(input.productId) || (input.productId as number) < 1 || !Number.isInteger(input.quantity) || (input.quantity as number) < 1 || (input.quantity as number) > 99) return NextResponse.json({ message: "Choose a valid product and quantity." }, { status: 400 })
      const variation = input.variation === undefined ? [] : input.variation
      if (!Array.isArray(variation) || variation.length > 20 || variation.some(item => !item || typeof item !== "object" || typeof item.attribute !== "string" || item.attribute.length > 100 || typeof item.value !== "string" || item.value.length > 100)) return NextResponse.json({ message: "Choose valid product options." }, { status: 400 })
      path = "cart/add-item"
      body = { id: input.productId, quantity: input.quantity, variation }
    } else if (input.action === "update") {
      if (typeof input.key !== "string" || !/^[a-zA-Z0-9_-]{8,128}$/.test(input.key) || !Number.isInteger(input.quantity) || (input.quantity as number) < 1 || (input.quantity as number) > 99) return NextResponse.json({ message: "Choose a valid item quantity." }, { status: 400 })
      path = "cart/update-item"
      body = { key: input.key, quantity: input.quantity }
    } else if (input.action === "remove") {
      if (typeof input.key !== "string" || !/^[a-zA-Z0-9_-]{8,128}$/.test(input.key)) return NextResponse.json({ message: "Choose a valid cart item." }, { status: 400 })
      path = "cart/remove-item"
      body = { key: input.key }
    } else {
      return NextResponse.json({ message: "Unsupported cart action." }, { status: 400 })
    }

    const token = (await cookies()).get(cartCookie)?.value
    const result = await storeApiRequest(path, { method: "POST", body, cartToken: token })
    const response = NextResponse.json(result.response.ok ? result.data : { message: messageFrom(result.data) }, { status: result.response.status, headers: { "Cache-Control": "no-store" } })
    setCartCookie(response, result.cartToken, originUrl.protocol === "https:")
    return response
  } catch {
    return NextResponse.json({ message: "The local WooCommerce cart is unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
