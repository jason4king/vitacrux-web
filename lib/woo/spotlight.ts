// The product the store is currently promoting. It gets its own section on the
// homepage below Best Sellers, leads the Best Sellers rosaries tab when it is a
// rosary, and is listed first on every collection page that contains it (default
// "Featured" order only). To promote another
// product, change the slug and rewrite the copy for it; set the value to null to
// turn the promotion off everywhere. The copy must describe the actual product.
export const spotlight: { slug: string; eyebrow: string; title: string; copy: string; cta: string } | null = {
  slug: "saint-michael-paracord-rosary-necklace-catholic-prayer-beads-with-silver-cross-pendant",
  eyebrow: "FEATURED PIECE",
  title: "Saint Michael Paracord Rosary",
  copy: "Durable paracord prayer beads and a silver cross pendant, inspired by Saint Michael the Archangel, patron of protection and courage. Made to be worn every day — at work, at church or on the go.",
  cta: "Shop the rosary",
}

export function spotlightFirst<T extends { slug?: string | null }>(products: T[]): T[] {
  const index = spotlight ? products.findIndex(product => product.slug === spotlight.slug) : -1
  return index > 0 ? [products[index], ...products.slice(0, index), ...products.slice(index + 1)] : products
}
