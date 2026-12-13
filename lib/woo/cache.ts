// Store content (products, categories, blog) is read from WordPress through Next's data cache
// instead of on every request. WordPress calls /api/revalidate whenever that content changes
// (vitacrux-revalidate mu-plugin), and the time-based revalidate is only a safety net.
// Cart, checkout, account and payment requests never use this; they stay `no-store`.
export const CONTENT_TAG = "store-content"
export const CONTENT_REVALIDATE_SECONDS = 300

export const contentFetchCache = {
  cache: "force-cache",
  next: { revalidate: CONTENT_REVALIDATE_SECONDS, tags: [CONTENT_TAG] },
} satisfies RequestInit
