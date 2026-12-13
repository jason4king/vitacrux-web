import { subscribeNewsletter } from "@/lib/newsletter"
import { siteOrigin } from "@/lib/allowed-origin"

export const runtime = "nodejs"

const reply = (message: string, status = 200) => Response.json({ message }, {
  status, headers: { "Cache-Control": "no-store" },
})

export async function POST(request: Request) {
  // Next dev can normalize request.url to localhost while the browser uses 127.0.0.1.
  const requestUrl = new URL(request.url)
  const host = request.headers.get("host")
  if (host) requestUrl.host = host
  // Behind the production reverse proxy request.url is plain http; accept the configured public origin.
  const site = siteOrigin()
  const origin = site && request.headers.get("origin") === site ? site : requestUrl.origin
  if (request.headers.get("origin") !== origin) return reply("Please subscribe from our website.", 403)
  if (!request.headers.get("content-type")?.includes("application/json")) return reply("Invalid request.", 415)
  let body: Record<string, unknown>
  try {
    const text = await request.text()
    if (Buffer.byteLength(text) > 2048) return reply("Invalid request.", 413)
    const parsed = JSON.parse(text)
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return reply("Invalid request.", 400)
    body = parsed
  } catch { return reply("Invalid request.", 400) }
  const success = "Check your inbox for a confirmation email. If you are already subscribed, no further action is needed."
  if (body.website) return reply(success)
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply("Please enter a valid email address.", 400)
  if (body.consent !== true) return reply("Please agree to receive our newsletter.", 400)
  return subscribeNewsletter(email, origin)
}
