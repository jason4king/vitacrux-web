import "server-only"
import { createHmac, randomBytes } from "node:crypto"

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"])

function encodeOAuth(value: string) {
  return encodeURIComponent(value).replace(/[!'()*]/g, character => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
}

function credentials() {
  const store = new URL(process.env.WOO_GRAPHQL_ENDPOINT ?? "")
  const key = process.env.WOO_REST_CONSUMER_KEY ?? ""
  const secret = process.env.WOO_REST_CONSUMER_SECRET ?? ""
  if (!LOOPBACK_HOSTS.has(store.hostname) || !["http:", "https:"].includes(store.protocol) || store.username || store.password || store.search || store.hash) throw new Error("Local Woo endpoint is invalid")
  if (!key.startsWith("ck_") || !secret.startsWith("cs_")) throw new Error("WooCommerce REST credentials are not configured")
  return { origin: store.origin, key, secret, protocol: store.protocol, signingOrigin: oauthSigningOrigin(store.origin) }
}

// WooCommerce verifies OAuth signatures against get_home_url(), not the address actually requested.
// When WordPress is reached over loopback but its home URL is a public domain (production),
// set WOO_REST_OAUTH_ORIGIN to that domain with http, e.g. http://woo.vitacrux.com.
function oauthSigningOrigin(fallback: string) {
  const value = process.env.WOO_REST_OAUTH_ORIGIN
  if (!value) return fallback
  const url = new URL(value)
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) throw new Error("WOO_REST_OAUTH_ORIGIN is invalid")
  return url.origin
}

function authorization(method: string, url: URL) {
  const config = credentials()
  if (config.protocol === "https:") {
    return `Basic ${Buffer.from(`${config.key}:${config.secret}`).toString("base64")}`
  }

  // WooCommerce requires OAuth 1.0a for REST authentication over plain HTTP.
  // Keep credentials in the Authorization header rather than URLs or access logs.
  const oauth: Record<string, string> = {
    oauth_consumer_key: config.key,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA256",
    oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
    oauth_version: "1.0",
  }
  const params = [
    ...Array.from(url.searchParams.entries()),
    ...Object.entries(oauth),
  ].map(([key, value]) => [encodeOAuth(key), encodeOAuth(value)] as const)
    .sort(([keyA, valueA], [keyB, valueB]) => keyA.localeCompare(keyB) || valueA.localeCompare(valueB))
    .map(([key, value]) => `${key}=${value}`)
    .join("&")
  const baseUrl = `${config.signingOrigin}${url.pathname}`
  const baseString = `${method.toUpperCase()}&${encodeOAuth(baseUrl)}&${encodeOAuth(params)}`
  const signingKey = `${encodeOAuth(config.secret)}&`
  oauth.oauth_signature = createHmac("sha256", signingKey).update(baseString).digest("base64")
  return `OAuth ${Object.entries(oauth).map(([key, value]) => `${encodeOAuth(key)}="${encodeOAuth(value)}"`).join(", ")}`
}

export async function wooRestRequest(path: string, method: "GET" | "POST" | "PUT", body?: unknown) {
  const config = credentials()
  const url = new URL(`${config.origin}/wp-json/wc/v3/${path.replace(/^\/+/, "")}`)
  const response = await fetch(url, {
    method,
    headers: {
      Authorization: authorization(method, url),
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  })
  const data: unknown = await response.json().catch(() => null)
  return { response, data }
}
