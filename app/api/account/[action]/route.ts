import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { AccountError, accountCookie, accountRequest } from "@/lib/woo/account"
import { subscribeNewsletter } from "@/lib/newsletter"
import { isAllowedOrigin } from "@/lib/allowed-origin"
import { verifyTurnstile } from "@/lib/turnstile"

const clientCookie = "vitacrux_account_client"

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params
  const origin = request.headers.get("origin")
  const requestHost = request.headers.get("host")
  let originUrl: URL | null = null
  try { if (origin) originUrl = new URL(origin) } catch { /* reject malformed origins */ }
  if (!originUrl || !requestHost || originUrl.host !== requestHost || !isAllowedOrigin(originUrl)) return NextResponse.json({ message: "Request not allowed." }, { status: 403 })
  const secure = originUrl.protocol === "https:"
  if (!["login", "register", "logout", "forgot", "reset", "save-addresses", "update-profile", "change-password"].includes(action)) return NextResponse.json({ message: "Not found." }, { status: 404 })
  if (!request.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ message: "Invalid request." }, { status: 415 })
  try {
    const text = await request.text()
    if (text.length > 4096) return NextResponse.json({ message: "Request too large." }, { status: 413 })
    let input: Record<string, unknown>
    try { input = JSON.parse(text) } catch { return NextResponse.json({ message: "Invalid request." }, { status: 400 }) }
    if (!input || typeof input !== "object" || Array.isArray(input)) return NextResponse.json({ message: "Invalid request." }, { status: 400 })
    if (action === "register" && !(await verifyTurnstile(input.turnstileToken, "register", request.headers.get("cf-connecting-ip")))) return NextResponse.json({ message: "Security check failed. Please complete the check and try again." }, { status: 400, headers: { "Cache-Control": "no-store" } })
    const session = request.cookies.get(accountCookie)?.value ?? ""
    const client = request.cookies.get(clientCookie)?.value ?? randomUUID()
    // Only explicitly allowed fields cross the bridge. No browser-supplied session or role.
    const bridgeBody = action === "logout" ? { session } : action === "save-addresses" ? { session, addresses: input.addresses } : action === "update-profile" ? { session, firstName: input.firstName, lastName: input.lastName, email: input.email, currentPassword: input.currentPassword } : action === "change-password" ? { session, currentPassword: input.currentPassword, newPassword: input.newPassword, confirmPassword: input.confirmPassword } : { email: input.email, password: input.password, key: input.key, login: input.login }
    if (action === "register") Object.assign(bridgeBody, { newsletterConsent: input.newsletterConsent === true })
    const data = await accountRequest(action, bridgeBody, client)
    let newsletter: { ok: boolean; message: string } | undefined
    if (action === "register" && input.newsletterConsent === true && data.user?.email) {
      // Register first. An email-provider failure must never invalidate an existing account.
      try {
        const result = await subscribeNewsletter(data.user.email.trim().toLowerCase(), originUrl.origin)
        newsletter = { ok: result.ok, message: (await result.json()).message }
      } catch {
        newsletter = { ok: false, message: "Newsletter signup is temporarily unavailable. Please try the form at the bottom of the page later." }
      }
    }
    const response = NextResponse.json({ ok: true, user: data.user, newsletter }, { headers: { "Cache-Control": "no-store" } })
    response.cookies.set(clientCookie, client, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 86400 })
    if (action === "logout" || action === "reset" || action === "change-password") response.cookies.set(accountCookie, "", { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 0 })
    if (data.session && data.expires) response.cookies.set(accountCookie, data.session, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: Math.max(0, data.expires - Math.floor(Date.now() / 1000)) })
    return response
  } catch (error) {
    if (action === "logout") {
      const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } })
      response.cookies.set(accountCookie, "", { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 0 })
      return response
    }
    return NextResponse.json({ message: error instanceof AccountError ? error.message : "Account service is temporarily unavailable. Please try again." }, { status: error instanceof AccountError ? error.status : 503, headers: { "Cache-Control": "no-store" } })
  }
}
