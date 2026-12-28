import sanitizeHtml from "sanitize-html"
import { plainText } from "./woo/product-content"

export function blogText(html: string) {
  return plainText(sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }))
}
export function sanitizeBlogHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "hr", "h2", "h3", "h4", "h5", "h6", "strong", "em", "b", "i", "s", "u", "a", "ul", "ol", "li", "blockquote", "figure", "figcaption", "img", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "pre", "code", "sup", "sub", "div", "span"],
    allowedAttributes: { a: ["href", "title", "rel"], img: ["src", "alt", "width", "height", "loading", "decoding"], th: ["scope", "colspan", "rowspan"], td: ["colspan", "rowspan"] },
    allowedSchemes: ["https", "http", "mailto"], allowedSchemesByTag: { img: ["https", "http"] }, allowProtocolRelative: false,
    transformTags: { h1: "h2", a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }), img: sanitizeHtml.simpleTransform("img", { loading: "lazy", decoding: "async" }) },
  })
}
// An article can show live product cards with a paragraph that contains only
// [product-cards: product-slug | Short name; other-slug | Short name]
export type ProductCardRef = { slug: string; label: string }
export type ArticlePart = { html: string } | { cards: ProductCardRef[] }
const productCardsMarker = /<p>\s*\[product-cards:([^\]<]*)\]\s*<\/p>/g
export function articleParts(html: string): ArticlePart[] {
  const parts: ArticlePart[] = []
  let end = 0
  for (const match of html.matchAll(productCardsMarker)) {
    const before = html.slice(end, match.index)
    if (before.trim()) parts.push({ html: before })
    // Decode entities first: "&amp;" in a name contains the separator.
    const cards = blogText(match[1]).split(";").flatMap(entry => {
      const [slug, label = ""] = entry.split("|").map(value => value.trim())
      return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? [{ slug, label }] : []
    })
    if (cards.length) parts.push({ cards })
    end = match.index + match[0].length
  }
  const rest = html.slice(end)
  if (rest.trim()) parts.push({ html: rest })
  return parts
}
// "…adjustable to fit 5.75″–8.0″ wrists" in a product's short description; null when it isn't stated.
export function wristRange(text: string) {
  const match = /(\d+(?:\.\d+)?)\s*[″"”]?\s*[–-]\s*(\d+(?:\.\d+)?)\s*[″"”]\s*wrists?\b/i.exec(text)
  return match ? `${match[1]}″–${match[2]}″` : null
}
export function readingMinutes(html: string) {
  return Math.max(1, Math.ceil(blogText(html.replace(productCardsMarker, "")).split(/\s+/).filter(Boolean).length / 220))
}
