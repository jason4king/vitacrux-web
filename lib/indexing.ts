import type { Metadata } from "next"

// Launch switch for search engines. Set to true at launch: it updates robots.txt and the
// robots meta tag on every public page at once. Public pages inherit `siteRobots` from the
// root layout, so they should not set their own robots value.
// Private pages (account, cart, checkout) and search results stay noindex either way.
export const siteIndexable = false

export const siteRobots: Metadata["robots"] = siteIndexable ? { index: true, follow: true } : { index: false, follow: false }
export const noIndex: Metadata["robots"] = { index: false, follow: false }
export const searchResultsRobots: Metadata["robots"] = { index: false, follow: siteIndexable }
