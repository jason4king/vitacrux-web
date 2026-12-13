const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"])

/** Public HTTPS origin of the deployed site from SITE_URL, or null when unset/invalid. */
export function siteOrigin(): string | null {
  const value = process.env.SITE_URL
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== "https:" || url.username || url.password) return null
    return url.origin
  } catch { return null }
}

/**
 * Browser Origin allowed to call state-changing API routes:
 * loopback (local development) or exactly the configured SITE_URL origin.
 */
export function isAllowedOrigin(originUrl: URL): boolean {
  if (!["http:", "https:"].includes(originUrl.protocol) || originUrl.username || originUrl.password) return false
  if (LOOPBACK_HOSTS.has(originUrl.hostname)) return true
  return originUrl.origin === siteOrigin()
}
