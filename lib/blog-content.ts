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
export function readingMinutes(html: string) {
  return Math.max(1, Math.ceil(blogText(html).split(/\s+/).filter(Boolean).length / 220))
}
