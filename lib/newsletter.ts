import "server-only"
import { createHash } from "node:crypto"

// Local single-process limits. Replace with shared storage before scaling to multiple instances.
const attempts = new Map<string, { count: number; until: number }>()
function limited(key: string, max: number, window: number) {
  const now = Date.now()
  for (const [id, entry] of attempts) if (entry.until <= now) attempts.delete(id)
  const entry = attempts.get(key)
  if (entry && entry.count >= max) return true
  if (entry) entry.count++
  else {
    if (attempts.size >= 10000) return true
    attempts.set(key, { count: 1, until: now + window })
  }
  return false
}
const reply = (message: string, status = 200) => Response.json({ message }, {
  status, headers: { "Cache-Control": "no-store" },
})

export async function subscribeNewsletter(email: string, origin: string): Promise<Response> {
  const success = "Check your inbox for a confirmation email. If you are already subscribed, no further action is needed."
  const apiKey = process.env.BREVO_API_KEY?.trim()
  const listId = Number(process.env.BREVO_NEWSLETTER_LIST_ID)
  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID)
  if (!apiKey || !Number.isSafeInteger(listId) || listId <= 0 || !Number.isSafeInteger(templateId) || templateId <= 0) {
    return reply("Newsletter signup is temporarily unavailable. Please try again later.", 503)
  }
  // Do not trust arbitrary forwarded IP headers; the global cap also limits rotating addresses.
  const emailKey = createHash("sha256").update(email).digest("hex")
  if (limited("global", 100, 3600000) || limited(emailKey, 1, 60000)) return reply("Please wait a minute before trying again.", 429)
  try {
    const redirect = new URL("/newsletter/confirmed", process.env.SITE_URL || origin)
    if (!["http:", "https:"].includes(redirect.protocol)) throw new Error("Invalid site URL")
    const response = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
      method: "POST", headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email, includeListIds: [listId], templateId, redirectionUrl: redirect.href, contactPixelTrackingConsent: false }),
      cache: "no-store", signal: AbortSignal.timeout(12000),
    })
    if (response.ok) return reply(success)
    const error = await response.json().catch(() => ({}))
    if (error.code === "duplicate_parameter") return reply(success)
    // Log only the status: provider error messages can contain personal information.
    const code = typeof error.code === "string" && /^[a-z_]{1,60}$/.test(error.code) ? error.code : "unknown"
    const detail = typeof error.message === "string" ? error.message
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .replace(/xkeysib-[\w-]+/g, "[key]").replace(/[\r\n]/g, " ").slice(0, 400) : ""
    console.error("Brevo newsletter request failed", response.status, code, detail)
    return reply("We couldn't send your confirmation email. Please try again later.", response.status === 429 ? 429 : 502)
  } catch {
    return reply("Newsletter signup is temporarily unavailable. Please try again later.", 502)
  }
}
