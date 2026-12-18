"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import type { Review, ReviewPage } from "@/lib/woo/reviews"
import ReviewStars from "./review-stars"
import ReviewForm from "./review-form"
import styles from "./reviews.module.css"

type Filters = { page: number; rating: number; photos: boolean }
type Props = { productId: number; productName: string; initial: ReviewPage; turnstileSiteKey: string }

function formatDate(value: string) {
  if (!value) return ""
  // Fixed time zone so the server and browser render the same text.
  return new Date(`${value}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
}

export default function ProductReviews({ productId, productName, initial, turnstileSiteKey }: Props) {
  const [data, setData] = useState(initial)
  const [filters, setFilters] = useState<Filters>({ page: 1, rating: 0, photos: false })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [viewer, setViewer] = useState<{ review: Review; index: number } | null>(null)
  const section = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const { summary } = initial

  async function load(next: Filters, scroll: boolean) {
    setFilters(next); setLoading(true); setError("")
    const query = new URLSearchParams({ product: String(productId), page: String(next.page) })
    if (next.rating) query.set("rating", String(next.rating))
    if (next.photos) query.set("photos", "1")
    try {
      const response = await fetch(`/api/reviews?${query}`)
      if (!response.ok) throw new Error()
      setData(await response.json())
      if (scroll) section.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    } catch {
      setError("Reviews could not be loaded. Please try again.")
    } finally { setLoading(false) }
  }
  function openViewer(review: Review, index: number) { setViewer({ review, index }); dialog.current?.showModal() }
  const photo = viewer ? viewer.review.photos[viewer.index] : null
  const filtered = filters.rating > 0 || filters.photos

  return <section ref={section} id="reviews" className={styles.reviews} aria-labelledby="reviews-title">
    <div className={styles.header}>
      <div>
        <p className={styles.eyebrow}>Customer reviews</p>
        <h2 id="reviews-title">What customers say</h2>
      </div>
      <ReviewForm productId={productId} productName={productName} turnstileSiteKey={turnstileSiteKey}/>
    </div>

    {summary.count === 0 ? <p className={styles.empty}>No reviews yet. Customers who buy this piece can share their thoughts here.</p> : <>
      <div className={styles.summary}>
        <div className={styles.average}>
          <strong>{summary.average.toFixed(1)}</strong>
          <ReviewStars rating={summary.average} size={20}/>
          <span>Based on {summary.count} {summary.count === 1 ? "review" : "reviews"}</span>
        </div>
        <ul className={styles.histogram} aria-label="Filter reviews by rating">
          {(["5", "4", "3", "2", "1"] as const).map(stars => {
            const total = summary.histogram[stars]
            const active = filters.rating === Number(stars)
            return <li key={stars}><button type="button" disabled={total === 0 || loading} aria-pressed={active} onClick={() => load({ page: 1, rating: active ? 0 : Number(stars), photos: filters.photos }, false)}>
              <span>{stars} star</span><span className={styles.bar}><span style={{ width: `${summary.count ? total / summary.count * 100 : 0}%` }}/></span><span>{total}</span>
            </button></li>
          })}
        </ul>
      </div>
      {summary.tiktokCount > 0 && <p className={styles.disclosure}>Includes {summary.tiktokCount} {summary.tiktokCount === 1 ? "review" : "reviews"} from verified purchases in the Vitacrux TikTok Shop. TikTok Shop reviews shown here are those rated 3 stars or higher, published as written. Reviews describing health effects are not published, whatever their rating.</p>}

      <div className={styles.toolbar}>
        {summary.photoCount > 0 && <button type="button" className={styles.chip} aria-pressed={filters.photos} disabled={loading} onClick={() => load({ page: 1, rating: filters.rating, photos: !filters.photos }, false)}>With photos ({summary.photoCount})</button>}
        {filtered && <button type="button" className={styles.clear} disabled={loading} onClick={() => load({ page: 1, rating: 0, photos: false }, false)}>Show all reviews</button>}
        <span className={styles.count} aria-live="polite">{loading ? "Loading…" : filtered ? `${data.total} matching ${data.total === 1 ? "review" : "reviews"}` : ""}</span>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}

      <ol className={styles.list} aria-busy={loading}>
        {data.reviews.map(review => <li key={review.id} className={styles.review}>
          <div className={styles.reviewHead}>
            <ReviewStars rating={review.rating}/>
            <time dateTime={review.date}>{formatDate(review.date)}</time>
          </div>
          <p className={styles.author}><strong>{review.author}</strong>{review.verified && <span className={styles.verified}>✓ Verified purchase</span>}{review.source === "tiktok" && <span className={styles.source}>via TikTok Shop</span>}</p>
          {review.body ? <p className={styles.body}>{review.body}</p> : <p className={styles.ratingOnly}>Left a {review.rating}-star rating without a written review.</p>}
          {review.photos.length > 0 && <div className={styles.photos}>{review.photos.map((item, index) => <button type="button" key={item.thumb} className={styles.photo} onClick={() => openViewer(review, index)} aria-label={`View photo ${index + 1} from ${review.author}`}>
            <Image src={item.thumb} alt="" fill sizes="88px"/>
          </button>)}</div>}
          {review.reply && <div className={styles.reply}><p><strong>Response from Vitacrux</strong>{review.reply.date && <time dateTime={review.reply.date}>{formatDate(review.reply.date)}</time>}</p><p>{review.reply.body}</p></div>}
        </li>)}
      </ol>
      {data.reviews.length === 0 && !loading && <p className={styles.empty}>No reviews match these filters.</p>}

      {data.pages > 1 && <nav className={styles.pager} aria-label="Review pages">
        <button type="button" disabled={loading || data.page <= 1} onClick={() => load({ ...filters, page: data.page - 1 }, true)}>← Newer</button>
        <span>Page {data.page} of {data.pages}</span>
        <button type="button" disabled={loading || data.page >= data.pages} onClick={() => load({ ...filters, page: data.page + 1 }, true)}>Older →</button>
      </nav>}
      <p className={styles.note}>Reviews describe individual customers&apos; experiences. Vitacrux pieces are jewelry, not medical devices, and are not intended to diagnose, treat, cure or prevent any condition.</p>
    </>}

    <dialog ref={dialog} className={styles.viewer} aria-label="Customer photo" onClose={() => setViewer(null)} onClick={event => { if (event.target === dialog.current) dialog.current?.close() }}>
      {viewer && photo && <>
        <button type="button" className={styles.viewerClose} aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
        <div className={styles.viewerImage}><Image src={photo.url} alt={`Customer photo of ${productName} from ${viewer.review.author}`} width={photo.width} height={photo.height} sizes="(max-width: 700px) 92vw, 640px"/></div>
        {viewer.review.photos.length > 1 && <div className={styles.viewerNav}>
          <button type="button" disabled={viewer.index === 0} onClick={() => setViewer({ ...viewer, index: viewer.index - 1 })}>← Previous</button>
          <span>{viewer.index + 1} / {viewer.review.photos.length}</span>
          <button type="button" disabled={viewer.index >= viewer.review.photos.length - 1} onClick={() => setViewer({ ...viewer, index: viewer.index + 1 })}>Next →</button>
        </div>}
      </>}
    </dialog>
  </section>
}
