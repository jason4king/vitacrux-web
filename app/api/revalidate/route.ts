import { timingSafeEqual } from "node:crypto"
import { request as httpsRequest } from "node:https"
import { revalidateTag } from "next/cache"
import { after } from "next/server"
import { CONTENT_TAG } from "@/lib/woo/cache"

// Called by WordPress (vitacrux-revalidate mu-plugin) after products, categories, stock or posts change.
// Expires the cached store content so the next visitor gets fresh data, then (when configured)
// purges the storefront's HTML from Cloudflare's edge cache.
const noStore = { "Cache-Control": "no-store" }

function authorized(request: Request) {
  const secret = process.env.REVALIDATE_SECRET ?? ""
  const given = request.headers.get("x-vitacrux-revalidate") ?? ""
  if (secret.length < 32 || given.length !== secret.length) return false
  return timingSafeEqual(Buffer.from(given), Buffer.from(secret))
}

// The purge token is IP-restricted to the server's IPv4 address, so always call Cloudflare over IPv4
// (Node's fetch may pick the server's IPv6 address instead).
function cloudflarePost(path: string, token: string, body: unknown) {
  return new Promise<boolean>(resolve => {
    const payload = JSON.stringify(body)
    const req = httpsRequest({
      hostname: "api.cloudflare.com", path: `/client/v4/${path}`, method: "POST", family: 4, timeout: 10000,
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) },
    }, response => {
      let text = ""
      response.setEncoding("utf8")
      response.on("data", chunk => { text += chunk })
      response.on("end", () => {
        try { resolve(response.statusCode === 200 && JSON.parse(text).success === true) } catch { resolve(false) }
      })
    })
    req.on("timeout", () => req.destroy())
    req.on("error", () => resolve(false))
    req.end(payload)
  })
}

async function purgeCloudflare() {
  const zone = process.env.CLOUDFLARE_ZONE_ID, token = process.env.CLOUDFLARE_PURGE_TOKEN
  if (!zone || !token) return "skipped"
  const hosts = (process.env.CLOUDFLARE_PURGE_HOSTS ?? "vitacrux.com,www.vitacrux.com").split(",").map(host => host.trim()).filter(Boolean)
  const path = `zones/${encodeURIComponent(zone)}/purge_cache`
  // Purging only the storefront hosts keeps the R2 image cache warm; fall back to a full purge
  // if the account cannot purge by hostname.
  if (await cloudflarePost(path, token, { hosts })) return "purged"
  return await cloudflarePost(path, token, { purge_everything: true }) ? "purged" : "failed"
}

export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401, headers: noStore })
  revalidateTag(CONTENT_TAG, { expire: 0 })
  // Purge after responding so a WordPress save never waits on Cloudflare.
  after(async () => {
    const cdn = await purgeCloudflare()
    if (cdn === "failed") console.error("Cloudflare purge failed after revalidation")
    else if (cdn === "purged") console.log("Cloudflare cache purged after revalidation")
  })
  return Response.json({ ok: true }, { headers: noStore })
}
