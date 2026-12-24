import "server-only"
import type { CatalogProduct } from "@/lib/woo/catalog"
import type { StoreVariation } from "@/lib/woo/store-api"
import { optionLabel } from "@/lib/woo/product-content"
import { siteUrl } from "@/lib/site-url"

// schema.org Product / ProductGroup for product pages, so Google Shopping can match the page to
// the Merchant Center feed (/google-merchant-feed.xml): same prices, stock and variant URLs.
// No AggregateRating: see docs/REVIEWS.md.

const BRAND = { "@type": "Brand", name: "Vitacrux" }
// Mirrors the 60-day guarantee on /pages/shipping-returns (free returns in the U.S.).
const RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
  merchantReturnDays: 60,
  returnMethod: "https://schema.org/ReturnByMail",
  returnFees: "https://schema.org/FreeReturn",
  merchantReturnLink: new URL("/pages/shipping-returns#guarantee", siteUrl).href,
}

// Mirrors U.S. shipping on /pages/shipping-returns: free at $39+, otherwise a flat $4.99; processed in
// 1–3 business days, delivered 5–12 business days after shipping; no shipping to Hawaii or Alaska.
// The rate is for buying this one item, so it follows the item's own price.
const FREE_SHIPPING_FROM = 39
const US_FLAT_RATE = 4.99
function shippingDetails(price: number, currency: string) {
  const businessDays = { "@type": "OpeningHoursSpecification", dayOfWeek: ["https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday"] }
  return [
    {
      "@type": "OfferShippingDetails",
      shippingRate: { "@type": "MonetaryAmount", value: (price >= FREE_SHIPPING_FROM ? 0 : US_FLAT_RATE).toFixed(2), currency },
      shippingDestination: { "@type": "DefinedRegion", addressCountry: "US" },
      deliveryTime: {
        "@type": "ShippingDeliveryTime",
        businessDays,
        handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
        transitTime: { "@type": "QuantitativeValue", minValue: 5, maxValue: 12, unitCode: "DAY" },
      },
    },
    { "@type": "OfferShippingDetails", shippingDestination: { "@type": "DefinedRegion", addressCountry: "US", addressRegion: ["HI", "AK"] }, doesNotShip: true },
  ]
}

type Input = { product: CatalogProduct; variations: StoreVariation[]; description: string; images: string[]; currency: string }

function decimal(raw: string | null | undefined) {
  if (!raw) return null
  const values = raw.split(",").map(value => value.trim())
  if (values.some(value => !/^\d+(\.\d+)?$/.test(value))) return null
  const lowest = Math.min(...values.map(Number))
  return Number.isFinite(lowest) && lowest > 0 ? lowest : null
}
function minorUnits(raw: string | null, digits: number) {
  if (!raw || !/^\d+$/.test(raw) || !Number.isInteger(digits) || digits < 0 || digits > 6) return null
  const value = Number(raw) / 10 ** digits
  return value > 0 ? value : null
}
function offer(url: string, price: number, regular: number | null, currency: string, inStock: boolean) {
  return {
    "@type": "Offer",
    url,
    price: price.toFixed(2),
    priceCurrency: currency,
    // Google reads a higher list price as the strikethrough price.
    ...(regular !== null && regular > price ? { priceSpecification: { "@type": "UnitPriceSpecification", priceType: "https://schema.org/StrikethroughPrice", price: regular.toFixed(2), priceCurrency: currency } } : {}),
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    // Shipping rates are in U.S. dollars, so only add them when the offer is too.
    ...(currency === "USD" ? { shippingDetails: shippingDetails(price, currency) } : {}),
    hasMerchantReturnPolicy: RETURN_POLICY,
  }
}
function colorOf(variation: StoreVariation) {
  const value = variation.attributes.find(attribute => /colou?r/i.test(attribute.name))?.value
  return value ? optionLabel(value) : null
}

export function productStructuredData({ product, variations, description, images, currency }: Input): Record<string, unknown> | null {
  if (!product.slug || !product.name) return null
  const url = new URL(`/products/${product.slug}`, siteUrl).href
  const shared = { name: product.name, description: description.slice(0, 5000) || product.name, brand: BRAND }

  if (product.__typename === "VariableProduct") {
    const variants = variations.flatMap(variation => {
      const price = minorUnits(variation.prices.price, variation.prices.currency_minor_unit)
      if (price === null) return []
      const regular = minorUnits(variation.prices.regular_price, variation.prices.currency_minor_unit)
      const variantUrl = new URL(url)
      variantUrl.searchParams.set("variant", String(variation.id))
      const color = colorOf(variation)
      const image = variation.image?.sourceUrl && /^https:\/\//.test(variation.image.sourceUrl) ? variation.image.sourceUrl : images[0]
      return [{
        "@type": "Product",
        ...shared,
        name: color && !product.name!.toLowerCase().includes(color.toLowerCase()) ? `${product.name} - ${color}` : product.name,
        ...(variation.sku ? { sku: variation.sku } : {}),
        ...(color ? { color } : {}),
        ...(image ? { image } : {}),
        offers: offer(variantUrl.href, price, regular, variation.prices.currency_code || currency, variation.is_in_stock && variation.is_purchasable),
      }]
    })
    if (!variants.length) return null
    return {
      "@context": "https://schema.org",
      "@type": "ProductGroup",
      ...shared,
      url,
      productGroupID: `wc-${product.databaseId}`,
      ...(images.length ? { image: images } : {}),
      ...(variations.some(colorOf) ? { variesBy: ["https://schema.org/color"] } : {}),
      hasVariant: variants,
    }
  }

  const price = decimal(product.price)
  if (price === null) return null
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    ...shared,
    url,
    ...(product.sku ? { sku: product.sku } : {}),
    ...(images.length ? { image: images } : {}),
    offers: offer(url, price, decimal(product.regularPrice), currency, product.stockStatus === "IN_STOCK"),
  }
}

// schema.org VideoObject for a product video, so it can appear in Google video results.
export function productVideoStructuredData({ name, description, url, contentUrl, thumbnailUrl, uploadDate }: { name: string; description: string; url: string; contentUrl: string; thumbnailUrl: string | null; uploadDate: string | null }) {
  // Google requires a thumbnail and an upload date.
  if (!thumbnailUrl || !uploadDate || Number.isNaN(Date.parse(uploadDate))) return null
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `${name} video`,
    description: description.slice(0, 2000) || name,
    thumbnailUrl,
    uploadDate,
    contentUrl,
    embedUrl: url,
  }
}

// Inline-safe JSON for a <script type="application/ld+json"> element.
export function jsonLdScript(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029")
}
