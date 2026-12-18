import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { accountCookie } from "@/lib/woo/account"
import { isAllowedOrigin } from "@/lib/allowed-origin"
import { verifyTurnstile } from "@/lib/turnstile"
import { readProductReviews, reviewRequest, ReviewError } from "@/lib/woo/reviews"

const noStore = { "Cache-Control": "no-store" }
const clientCookie = "vitacrux_account_client"
const positiveInt = (value: string | null, max: number) => value && /^\d{1,6}$/.test(value) && Number(value) >= 1 && Number(value) <= max ? Number(value) : null

// Public: one page of a product's published reviews, for the product page's filters and pagination.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const productId = positiveInt(params.get("product"), 999999999)
  if (!productId) return NextResponse.json({ message: "Product not found." }, { status: 404, headers: noStore })
  try {
    const data = await readProductReviews(productId, { page: positiveInt(params.get("page"), 500) ?? 1, rating: positiveInt(params.get("rating"), 5) ?? 0, photos: params.get("photos") === "1" })
    return NextResponse.json(data, { headers: noStore })
  } catch (error) {
    return NextResponse.json({ message: "Reviews are temporarily unavailable." }, { status: error instanceof ReviewError && error.status === 404 ? 404 : 503, headers: noStore })
  }
}

// Signed-in customers: check whether they may review a product ("status"), or submit a review ("submit").
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const requestHost = request.headers.get("host")
  let originUrl: URL | null = null
  try { if (origin) originUrl = new URL(origin) } catch { /* reject malformed origins */ }
  if (!originUrl || !requestHost || originUrl.host !== requestHost || !isAllowedOrigin(originUrl)) return NextResponse.json({ message: "Request not allowed." }, { status: 403, headers: noStore })
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ message: "Invalid request." }, { status: 415, headers: noStore })
  const raw = await request.text()
  if (raw.length > 16384) return NextResponse.json({ message: "Your review is too long." }, { status: 413, headers: noStore })
  let input: Record<string, unknown>
  try { input = JSON.parse(raw) } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400, headers: noStore }) }
  if (!input || typeof input !== "object" || Array.isArray(input) || (input.action !== "status" && input.action !== "submit") || !Number.isSafeInteger(input.productId)) return NextResponse.json({ message: "Invalid request." }, { status: 400, headers: noStore })
  const session = request.cookies.get(accountCookie)?.value
  if (!session) return NextResponse.json({ message: "Please sign in to write a review." }, { status: 401, headers: noStore })
  if (input.action === "submit" && !(await verifyTurnstile(input.turnstileToken, "review", request.headers.get("cf-connecting-ip")))) return NextResponse.json({ message: "Security check failed. Please complete the check and try again." }, { status: 400, headers: noStore })
  const client = request.cookies.get(clientCookie)?.value ?? randomUUID()
  try {
    // Only explicitly allowed fields cross the bridge; the customer is identified by the session cookie.
    const body = input.action === "status" ? { session, productId: input.productId } : { session, productId: input.productId, rating: input.rating, body: input.body }
    const data = await reviewRequest(input.action, body, client)
    const response = NextResponse.json(input.action === "status" ? { eligible: data.eligible === true, reason: typeof data.reason === "string" ? data.reason : null } : { ok: true }, { headers: noStore })
    response.cookies.set(clientCookie, client, { httpOnly: true, sameSite: "lax", secure: originUrl.protocol === "https:", path: "/", maxAge: 86400 })
    return response
  } catch (error) {
    return NextResponse.json({ message: error instanceof ReviewError ? error.message : "Reviews are temporarily unavailable. Please try again." }, { status: error instanceof ReviewError ? error.status : 503, headers: noStore })
  }
}
