// Browser side of Meta (Facebook/Instagram) tracking. The pixel loads only when
// NEXT_PUBLIC_META_PIXEL_ID is set and the browser does not send Global Privacy
// Control, which the privacy policy treats as an opt-out of targeted advertising.
// Content ids match the catalog feeds: wc-<WooCommerce product or variation id>.
// See docs/META_PIXEL.md.

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[]; push?: unknown; loaded?: boolean; version?: string }
declare global {
  interface Window { fbq?: Fbq; _fbq?: Fbq }
  interface Navigator { globalPrivacyControl?: boolean }
}

export const metaPixelId = /^\d{5,20}$/.test(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "") ? process.env.NEXT_PUBLIC_META_PIXEL_ID! : ""

export function metaContentId(id: number) {
  return `wc-${id}`
}

export function metaTrackingAllowed() {
  return !!metaPixelId && typeof navigator !== "undefined" && navigator.globalPrivacyControl !== true
}

// Meta's standard base code, written out so no inline script is needed.
export function installMetaPixel() {
  if (!metaTrackingAllowed() || window.fbq) return
  const fbq: Fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue!.push(args)
  }
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = "2.0"
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq
  const script = document.createElement("script")
  script.async = true
  script.src = "https://connect.facebook.net/en_US/fbevents.js"
  document.head.appendChild(script)
  fbq("init", metaPixelId)
}

export function trackMeta(event: string, params: Record<string, unknown> = {}, eventId?: string) {
  if (typeof window === "undefined" || !window.fbq || !metaTrackingAllowed()) return
  if (eventId) window.fbq("track", event, params, { eventID: eventId })
  else window.fbq("track", event, params)
}
