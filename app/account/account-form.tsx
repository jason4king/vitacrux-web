"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import styles from "./account.module.css"

export default function AccountForm({ mode, resetKey = "", login = "" }: { mode: "login" | "register" | "forgot" | "reset"; resetKey?: string; login?: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const labels = { login: "Sign in", register: "Create account", forgot: "Send reset email", reset: "Save new password" }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    const form = event.currentTarget; const fields = new FormData(form)
    if (["register", "reset"].includes(mode) && fields.get("password") !== fields.get("confirm")) { setError("Passwords do not match."); return }
    setBusy(true); setError(""); setMessage("")
    try {
      const response = await fetch(`/api/account/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fields.get("email"), password: fields.get("password"), key: resetKey, login, newsletterConsent: mode === "register" && fields.get("newsletterConsent") === "on" }) })
      const data = await response.json()
      if (!response.ok) { setError(data.message || "Unable to complete this request."); return }
      form.reset()
      if (mode === "register" && data.newsletter) {
        setMessage(`Your account has been created. ${data.newsletter.ok ? data.newsletter.message : "Newsletter signup could not be completed. Please try the subscription form at the bottom of the page later."}`)
        return
      }
      if (mode === "forgot") setMessage("If an eligible account exists, a reset email has been requested. Local email delivery has not been verified; it may not reach your inbox yet.")
      else if (mode === "reset") { setMessage("Your password has been reset. You can now sign in."); router.replace("/account/login?reset=success") }
      else { router.replace("/account"); router.refresh() }
    } catch { setError("Connection failed. Please try again.") } finally { setBusy(false) }
  }
  return <div className={styles.card}>{["login", "register"].includes(mode) && <nav className={styles.tabs} aria-label="Account access"><Link href="/account/login" aria-current={mode === "login" ? "page" : undefined}>Sign in</Link><Link href="/account/register" aria-current={mode === "register" ? "page" : undefined}>Create account</Link></nav>}{error && <p role="alert" className={`${styles.notice} ${styles.error}`}>{error}</p>}{message && <p role="status" className={styles.notice}>{message}</p>}<form onSubmit={submit} className={styles.form}>
    {mode !== "reset" && <label className={styles.field}>Email address<input type="email" name="email" autoComplete="email" maxLength={254} required disabled={busy}/></label>}
    {mode !== "forgot" && <label className={styles.field}>{mode === "reset" ? "New password" : "Password"}<span className={styles.password}><input type={show ? "text" : "password"} name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 12} maxLength={256} required disabled={busy}/><button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></span></label>}
    {["register", "reset"].includes(mode) && <><label className={styles.field}>Confirm password<input type={show ? "text" : "password"} name="confirm" autoComplete="new-password" minLength={12} maxLength={256} required disabled={busy}/></label><p className={styles.help}>Use at least 12 characters. Choose a unique password for this local test account.</p></>}
    {mode === "register" && <label className={styles.newsletterConsent}><input type="checkbox" name="newsletterConsent" disabled={busy}/><span>Yes, email me Vitacrux new arrivals, product updates, and special offers. I will confirm my subscription by email and can unsubscribe anytime.</span></label>}
    <button type="submit" className={styles.submit} disabled={busy || (mode === "reset" && (!resetKey || !login))}>{busy ? "Please wait…" : labels[mode]}</button>
    {mode === "register" && message && <Link href="/account">Go to my account</Link>}
  </form><div className={styles.links}>{mode === "login" ? <Link href="/account/forgot-password">Forgot your password?</Link> : <Link href="/account/login">Back to sign in</Link>}<Link href="/collections">Continue browsing</Link></div><p className={styles.help} style={{ marginTop: 25 }}>Local WooCommerce account. Orders, addresses and checkout are not connected to this new frontend yet.</p></div>
}
