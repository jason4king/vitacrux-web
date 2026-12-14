import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { AccountError, accountCookie, accountRequest } from "@/lib/woo/account"
import { exchangeGoogleCode, googleConfig, googleOrigin, googleStateCookie, readGoogleState, sameSecret } from "@/lib/google-auth"

export const dynamic = "force-dynamic"
const clientCookie = "vitacrux_account_client"

// Google redirects here with ?code&state. On success the normal storefront session cookie is set.
export async function GET(request: NextRequest) {
  const origin = googleOrigin(request.nextUrl)
  const base = origin ?? request.nextUrl.origin
  const secure = base.startsWith("https:")
  const fail = (reason: string) => {
    const response = NextResponse.redirect(new URL(`/account/login?google=${reason}`, base))
    response.headers.set("Cache-Control", "no-store")
    response.cookies.set(googleStateCookie, "", { httpOnly: true, sameSite: "lax", secure, path: "/api/auth/google", maxAge: 0 })
    return response
  }
  const config = googleConfig()
  if (!config || !origin) return fail("unavailable")
  const params = request.nextUrl.searchParams
  if (params.get("error")) return fail("cancelled")
  const saved = readGoogleState(request.cookies.get(googleStateCookie)?.value)
  const state = params.get("state") ?? "", code = params.get("code") ?? ""
  if (!saved || !state || !sameSecret(state, saved.state) || !code || code.length > 2048) return fail("expired")
  try {
    const identity = await exchangeGoogleCode(code, origin, saved, config)
    if (!identity.emailVerified) return fail("unverified")
    const client = request.cookies.get(clientCookie)?.value ?? randomUUID()
    const data = await accountRequest("google", { googleSub: identity.sub, email: identity.email, emailVerified: true, firstName: identity.firstName, lastName: identity.lastName }, client)
    if (!data.session || !data.expires) return fail("failed")
    const response = NextResponse.redirect(new URL(saved.next, base))
    response.headers.set("Cache-Control", "no-store")
    response.cookies.set(googleStateCookie, "", { httpOnly: true, sameSite: "lax", secure, path: "/api/auth/google", maxAge: 0 })
    response.cookies.set(clientCookie, client, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: 86400 })
    response.cookies.set(accountCookie, data.session, { httpOnly: true, sameSite: "lax", secure, path: "/", maxAge: Math.max(0, data.expires - Math.floor(Date.now() / 1000)) })
    return response
  } catch (error) {
    if (error instanceof AccountError) {
      if (error.status === 403) return fail("staff")
      if (error.status === 409) return fail("conflict")
      if (error.status === 429) return fail("limited")
    }
    console.error("Google sign-in failed:", error instanceof Error ? error.message : error)
    return fail("failed")
  }
}
