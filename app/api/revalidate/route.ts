import { timingSafeEqual } from "node:crypto"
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

async function purgeCloudflare() {
  const zone = process.env.CLOUDFLARE_ZONE_ID, token = process.env.CLOUDFLARE_PURGE_TOKEN
  if (!zone || !token) return "skipped"
  const hosts = (process.env.CLOUDFLARE_PURGE_HOSTS ?? "vitacrux.com,www.vitacrux.com").split(",").map(host => host.trim()).filter(Boolean)
  const purge = (body: unknown) => fetch(`https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(zone)}/purge_cache`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  }).catch(() => null)
  // Purging only the storefront hosts keeps the R2 image cache warm; fall back to a full purge
  // if the account cannot purge by hostname.
  if ((await purge({ hosts }))?.ok) return "purged"
  return (await purge({ purge_everything: true }))?.ok ? "purged" : "failed"
}

export async function POST(request: Request) {
  if (!authorized(request)) return Response.json({ ok: false }, { status: 401, headers: noStore })
  revalidateTag(CONTENT_TAG, { expire: 0 })
  // Purge after responding so a WordPress save never waits on Cloudflare.
  after(async () => {
    const cdn = await purgeCloudflare()
    if (cdn === "failed") console.error("Cloudflare purge failed after revalidation")
  })
  return Response.json({ ok: true }, { headers: noStore })
}
