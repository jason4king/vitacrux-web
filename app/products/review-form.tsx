"use client"

import Link from "next/link"
import { useId, useRef, useState } from "react"
import TurnstileWidget from "@/app/account/turnstile-widget"
import styles from "./reviews.module.css"

type Stage = "closed" | "checking" | "signin" | "blocked" | "form" | "submitting" | "done"
const reasons: Record<string, string> = {
  not_purchased: "Reviews are open to customers who have bought this piece from vitacrux.com. Once your order arrives, you can come back and share your thoughts.",
  already_reviewed: "You have already reviewed this piece. Thank you!",
  closed: "Reviews are not open for this product.",
  not_found: "This product cannot be reviewed.",
}
const ratingWords = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]

export default function ReviewForm({ productId, productName, turnstileSiteKey }: { productId: number; productName: string; turnstileSiteKey: string }) {
  const [stage, setStage] = useState<Stage>("closed")
  const [message, setMessage] = useState("")
  const [rating, setRating] = useState(0)
  const [body, setBody] = useState("")
  const [token, setToken] = useState("")
  const [resetSignal, setResetSignal] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()

  async function post(payload: Record<string, unknown>) {
    const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, ...payload }) })
    const data = await response.json().catch(() => ({}))
    return { status: response.status, data: data as { eligible?: boolean; reason?: string | null; message?: string } }
  }
  async function open() {
    dialog.current?.showModal()
    if (stage === "done") return
    setStage("checking"); setMessage("")
    try {
      const { status, data } = await post({ action: "status" })
      if (status === 401) { setStage("signin"); return }
      if (status !== 200) throw new Error(data.message)
      if (data.eligible) { setStage("form"); return }
      setMessage(reasons[data.reason ?? ""] ?? "You cannot review this product."); setStage("blocked")
    } catch (cause) {
      setMessage(cause instanceof Error && cause.message ? cause.message : "Reviews are temporarily unavailable. Please try again."); setStage("blocked")
    }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (rating < 1) { setMessage("Choose a star rating."); return }
    if (body.trim().length < 10) { setMessage("Write at least 10 characters."); return }
    if (turnstileSiteKey && !token) { setMessage("Please complete the security check."); return }
    setStage("submitting"); setMessage("")
    try {
      const { status, data } = await post({ action: "submit", rating, body: body.trim(), turnstileToken: token })
      if (status === 401) { setStage("signin"); return }
      if (status !== 200) { setMessage(data.message || "Your review could not be sent. Please try again."); setStage("form"); setResetSignal(value => value + 1); return }
      setStage("done")
    } catch {
      setMessage("Your review could not be sent. Please try again."); setStage("form"); setResetSignal(value => value + 1)
    }
  }

  return <>
    <button type="button" className={styles.write} onClick={open}>Write a review</button>
    <dialog ref={dialog} className={styles.formDialog} aria-labelledby={`${id}-title`} onClose={() => { if (stage !== "done") setStage("closed") }}>
      <button type="button" className={styles.viewerClose} aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      <h3 id={`${id}-title`}>Review {productName}</h3>
      {stage === "checking" && <p aria-live="polite">Checking your account…</p>}
      {stage === "signin" && <p>Please <Link href="/account/login">sign in</Link> with the account you used to order this piece, then come back to write your review.</p>}
      {stage === "blocked" && <p>{message}</p>}
      {stage === "done" && <p role="status">Thank you! Your review has been received and will appear here after a quick check.</p>}
      {(stage === "form" || stage === "submitting") && <form onSubmit={submit} noValidate>
        <fieldset className={styles.ratingInput}>
          <legend>Your rating</legend>
          <div>{[1, 2, 3, 4, 5].map(value => <label key={value} data-on={value <= rating}>
            <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)}/>
            <span aria-hidden="true">★</span><span className={styles.srOnly}>{value} {value === 1 ? "star" : "stars"} ({ratingWords[value]})</span>
          </label>)}</div>
          <span className={styles.ratingWord}>{ratingWords[rating]}</span>
        </fieldset>
        <label className={styles.textField} htmlFor={`${id}-body`}>Your review</label>
        <textarea id={`${id}-body`} value={body} onChange={event => setBody(event.target.value)} rows={6} maxLength={3000} placeholder="How do the look, fit and finish compare with what you expected?"/>
        <p className={styles.hint}>{body.trim().length}/3000 · Please describe the piece itself. Reviews that describe health effects are not published.</p>
        {turnstileSiteKey && <TurnstileWidget siteKey={turnstileSiteKey} action="review" onToken={setToken} resetSignal={resetSignal} className={styles.turnstile}/>}
        {message && <p role="alert" className={styles.error}>{message}</p>}
        <button type="submit" className={styles.submit} disabled={stage === "submitting"}>{stage === "submitting" ? "Sending…" : "Submit review"}</button>
        <p className={styles.hint}>Your first name and last initial are shown with your review. All reviews are checked before they appear.</p>
      </form>}
    </dialog>
  </>
}
