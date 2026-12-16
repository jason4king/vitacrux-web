import "server-only"
import { randomUUID } from "node:crypto"
import { siteOrigin } from "@/lib/allowed-origin"

// Cloudflare Turnstile bot check for account registration.
// Enabled only when both keys are set; the site key is public, the secret key stays on the server.
const verifyEndpoint = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

export function turnstileConfig() {
  const siteKey = process.env.TURNSTILE_SITE_KEY ?? ""
  const secretKey = process.env.TURNSTILE_SECRET_KEY ?? ""
  if (!/^[\w-]{10,}$/.test(siteKey) || secretKey.length < 10) return null
  return { siteKey, secretKey }
}

/** Verifies a widget token with Cloudflare. Tokens are single-use and expire after 300 seconds. */
export async function verifyTurnstile(token: unknown, action: string, remoteIp: string | null): Promise<boolean> {
  const config = turnstileConfig()
  if (!config) return true
  if (typeof token !== "string" || token.length < 10 || token.length > 2048) return false
  const body = new URLSearchParams({ secret: config.secretKey, response: token, idempotency_key: randomUUID() })
  if (remoteIp) body.set("remoteip", remoteIp)
  try {
    const response = await fetch(verifyEndpoint, { method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(8000) })
    if (!response.ok) return false
    const result = await response.json() as { success?: boolean; action?: string; hostname?: string; metadata?: { result_with_testing_key?: boolean } }
    if (result.success !== true) return false
    const site = siteOrigin()
    // Cloudflare's dummy testing keys carry no action or real hostname: local development only.
    if (result.metadata?.result_with_testing_key === true) return !site
    // In production the token must have been issued for this action on the public site.
    return result.action === action && (!site || result.hostname === new URL(site).hostname)
  } catch {
    return false
  }
}
