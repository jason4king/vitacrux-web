// Public site origin for metadata, canonical URLs and structured data.
export const siteUrl = (() => {
  try { return new URL(process.env.SITE_URL || "https://vitacrux.com") } catch { return new URL("https://vitacrux.com") }
})()
