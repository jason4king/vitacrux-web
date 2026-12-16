import "server-only"
import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { siteOrigin } from "@/lib/allowed-origin"

// Google sign-in with the OAuth 2.0 authorization code flow (PKCE, state and nonce).
// Only the openid, email and profile scopes are requested: name and email address.
export const googleStateCookie = "vitacrux_google_oauth"
const authorizeEndpoint = "https://accounts.google.com/o/oauth2/v2/auth"
const tokenEndpoint = "https://oauth2.googleapis.com/token"
const issuers = new Set(["https://accounts.google.com", "accounts.google.com"])
const loopbackHosts = new Set(["localhost", "127.0.0.1", "[::1]"])

export type GoogleState = { state: string; verifier: string; nonce: string; next: string }
export type GoogleIdentity = { sub: string; email: string; emailVerified: boolean; firstName: string; lastName: string }

export function googleConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID ?? ""
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET ?? ""
  if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(clientId) || clientSecret.length < 16) return null
  return { clientId, clientSecret }
}

/**
 * Public origin used in the redirect URI. SITE_URL wins whenever it is set, because behind the
 * reverse proxy the request host is the loopback upstream (localhost:3200), not the public site.
 * Without SITE_URL (local development) the loopback request origin is used.
 */
export function googleOrigin(requestUrl: URL) {
  const configured = siteOrigin()
  if (configured) return configured
  return loopbackHosts.has(requestUrl.hostname) ? requestUrl.origin : null
}
export const googleRedirectUri = (origin: string) => `${origin}/api/auth/google/callback`

/** Only same-site account paths are allowed as the post-login destination. */
export function safeNext(value: string | null) {
  return value && /^\/account(?:\/[\w/-]*)?$/.test(value) ? value : "/account"
}

const random = () => randomBytes(32).toString("base64url")
export function newGoogleState(next: string): GoogleState {
  return { state: random(), verifier: random(), nonce: random(), next }
}

export function googleAuthorizeUrl(clientId: string, origin: string, value: GoogleState) {
  const url = new URL(authorizeEndpoint)
  url.search = new URLSearchParams({
    client_id: clientId, redirect_uri: googleRedirectUri(origin), response_type: "code", scope: "openid email profile",
    state: value.state, nonce: value.nonce, code_challenge: createHash("sha256").update(value.verifier).digest("base64url"),
    code_challenge_method: "S256", prompt: "select_account",
  }).toString()
  return url.toString()
}

export function readGoogleState(raw: string | undefined): GoogleState | null {
  if (!raw || raw.length > 1024) return null
  try {
    const value = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"))
    if (["state", "verifier", "nonce", "next"].every(key => typeof value?.[key] === "string")) return value
  } catch { /* invalid cookie */ }
  return null
}
export const encodeGoogleState = (value: GoogleState) => Buffer.from(JSON.stringify(value)).toString("base64url")

export function sameSecret(a: string, b: string) {
  const left = Buffer.from(a), right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * Exchanges the authorization code and validates the ID token claims. The token comes
 * straight from Google's token endpoint over TLS, so per OpenID Connect Core 3.1.3.7 the
 * signature check may be skipped; issuer, audience, expiry and nonce are still checked.
 */
export async function exchangeGoogleCode(code: string, origin: string, value: GoogleState, config: { clientId: string; clientSecret: string }): Promise<GoogleIdentity> {
  const response = await fetch(tokenEndpoint, {
    method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: googleRedirectUri(origin), grant_type: "authorization_code", code_verifier: value.verifier }),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || typeof data?.id_token !== "string") throw new Error("Google token exchange failed")
  const parts = data.id_token.split(".")
  if (parts.length !== 3) throw new Error("Malformed ID token")
  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"))
  const now = Math.floor(Date.now() / 1000)
  if (!issuers.has(claims.iss) || claims.aud !== config.clientId || typeof claims.exp !== "number" || claims.exp < now - 60 || typeof claims.nonce !== "string" || !sameSecret(claims.nonce, value.nonce)) throw new Error("ID token validation failed")
  if (typeof claims.sub !== "string" || typeof claims.email !== "string") throw new Error("ID token is missing identity claims")
  return { sub: claims.sub, email: claims.email, emailVerified: claims.email_verified === true, firstName: typeof claims.given_name === "string" ? claims.given_name : "", lastName: typeof claims.family_name === "string" ? claims.family_name : "" }
}
