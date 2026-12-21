// Convert editorial HTML to plain text; never inject backend HTML into the page.
export function plainText(value: string | null | undefined): string {
  const entities: Record<string, string> = { amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", bull: "•" }
  return (value ?? "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?\s*>/gi, "\n").replace(/<\/(p|div|li|h[1-6])>/gi, "\n\n").replace(/<[^>]*>/g, "").replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (original, entity: string) => {
    if (!entity.startsWith("#")) return entities[entity.toLowerCase()] ?? original
    const point = entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)
    return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : ""
  }).replace(/[ \t]+/g, " ").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
}
// label: the name as typed in WooCommerce, used for custom attributes ("Hail Mary beads") that have no known label.
export function attributeLabel(name: string, label?: string | null) {
  const known: Record<string, string> = { pa_material: "Material", "pa_intended-for": "Intended for", pa_style: "Style", pa_finish: "Finish", pa_size: "Wrist fit / size", "pa_magnetic-details": "Magnetic details", pa_magnet: "Magnet", pa_color: "Color" }
  return known[name] ?? label ?? name.replace(/^pa_/, "").replace(/[-_]/g, " ")
}
// Option slugs whose generated label would lose punctuation or unit casing.
const knownOptions: Record<string, string> = { "neodymium-3500-gauss": "Neodymium, 3,500 gauss" }
// Taxonomy terms arrive as slugs ("stainless-steel") and are title-cased; custom attribute text ("22 in (56 cm)") is shown as written.
export function optionLabel(value: string) { return knownOptions[value] ?? (/^[a-z0-9-]+$/.test(value) ? value.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase()) : value) }
// Audience attributes categorize products; they are not customer purchase choices.
export function isAudienceAttribute(name: string) {
  const normalized = name.toLowerCase().trim().replace(/^pa[_-]/, "").replace(/[ _]+/g, "-")
  return ["intended-for", "gender", "audience", "shop-by-gender"].includes(normalized)
}
