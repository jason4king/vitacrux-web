import { NextRequest, NextResponse } from "next/server"
import { encodeGoogleState, googleAuthorizeUrl, googleConfig, googleOrigin, googleStateCookie, newGoogleState, safeNext } from "@/lib/google-auth"

export const dynamic = "force-dynamic"

// Starts Google sign-in: stores state, PKCE verifier and nonce in a short-lived cookie, then redirects to Google.
export async function GET(request: NextRequest) {
  const config = googleConfig()
  const origin = googleOrigin(request.nextUrl)
  if (!config || !origin) return NextResponse.redirect(new URL("/account/login?google=unavailable", origin ?? request.nextUrl.origin))
  const value = newGoogleState(safeNext(request.nextUrl.searchParams.get("next")))
  const response = NextResponse.redirect(googleAuthorizeUrl(config.clientId, origin, value))
  response.headers.set("Cache-Control", "no-store")
  response.cookies.set(googleStateCookie, encodeGoogleState(value), { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https:"), path: "/api/auth/google", maxAge: 600 })
  return response
}
