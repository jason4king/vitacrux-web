import type { CatalogProduct } from "./catalog"

// Match the detail gallery: featured image followed by unique gallery images.
export function productListImages(product: Pick<CatalogProduct, "image" | "galleryImages">) {
  const urls: string[] = []
  for (const image of [product.image, ...(product.galleryImages?.nodes ?? [])]) {
    if (!image?.sourceUrl) continue
    try {
      const url = new URL(image.sourceUrl)
      if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || urls.includes(url.href)) continue
      urls.push(url.href)
      if (urls.length === 2) break
    } catch { /* Skip invalid image URLs. */ }
  }
  return { primary: urls[0] ?? null, secondary: urls[1] ?? null }
}
