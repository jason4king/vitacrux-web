import sharp from "sharp"

// JPG copies of WooCommerce WebP product photos for the Meta catalog feed, which asks for
// JPG or PNG images. /feeds/images/2026/12/photo.jpg converts
// https://woo-assets.vitacrux.com/2026/12/photo.webp; nothing else can be requested.
// Responses are cached at the edge for a day.
const SOURCE = "https://woo-assets.vitacrux.com/"
const MAX_BYTES = 15 * 1024 * 1024

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" } })
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const path = (await params).path.join("/")
  if (!/^\d{4}\/\d{2}\/[A-Za-z0-9][A-Za-z0-9._-]*\.jpg$/.test(path)) return notFound()
  try {
    const response = await fetch(SOURCE + path.replace(/\.jpg$/, ".webp"), { cache: "no-store" })
    if (response.status === 404) return notFound()
    if (!response.ok || !(response.headers.get("content-type") ?? "").startsWith("image/webp")) throw new Error("Source image unavailable")
    const source = Buffer.from(await response.arrayBuffer())
    if (source.length > MAX_BYTES) throw new Error("Source image too large")
    const jpg = await sharp(source).flatten({ background: "#ffffff" }).jpeg({ quality: 88, mozjpeg: true }).toBuffer()
    return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=86400", "X-Robots-Tag": "noindex" } })
  } catch {
    return new Response("Image temporarily unavailable", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "600" } })
  }
}
