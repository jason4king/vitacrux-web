"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import styles from "./account.module.css"
import TurnstileWidget from "./turnstile-widget"

export default function AccountForm({ mode, resetKey = "", login = "", google = false, turnstileSiteKey = "" }: { mode: "login" | "register" | "forgot" | "reset"; resetKey?: string; login?: string; google?: boolean; turnstileSiteKey?: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [show, setShow] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [turnstileToken, setTurnstileToken] = useState("")
  const [turnstileReset, setTurnstileReset] = useState(0)
  const humanCheck = mode === "register" && turnstileSiteKey !== ""
  const labels = { login: "Sign in", register: "Create account", forgot: "Send reset email", reset: "Save new password" }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return
    const form = event.currentTarget; const fields = new FormData(form)
    if (["register", "reset"].includes(mode) && fields.get("password") !== fields.get("confirm")) { setError("Passwords do not match."); return }
    if (humanCheck && !turnstileToken) { setError("Please complete the security check below."); return }
    setBusy(true); setError(""); setMessage("")
    try {
      const response = await fetch(`/api/account/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: fields.get("email"), password: fields.get("password"), key: resetKey, login, newsletterConsent: mode === "register" && fields.get("newsletterConsent") === "on", turnstileToken: humanCheck ? turnstileToken : undefined }) })
      // A Turnstile token is single-use: get a fresh one whatever the outcome.
      if (humanCheck) setTurnstileReset(n => n + 1)
      const data = await response.json()
      if (!response.ok) { setError(data.message || "Unable to complete this request."); return }
      form.reset()
      if (mode === "register" && data.newsletter) {
        setMessage(`Your account has been created. ${data.newsletter.ok ? data.newsletter.message : "Newsletter signup could not be completed. Please try the subscription form at the bottom of the page later."}`)
        return
      }
      if (mode === "forgot") setMessage("If an account exists for this email, we’ve sent a password reset link. Check your inbox and spam folder.")
      else if (mode === "reset") { setMessage("Your password has been reset. You can now sign in."); router.replace("/account/login?reset=success") }
      else { router.replace("/account"); router.refresh() }
    } catch { setError("Connection failed. Please try again.") } finally { setBusy(false) }
  }
  return <div className={styles.card}>{["login", "register"].includes(mode) && <nav className={styles.tabs} aria-label="Account access"><Link href="/account/login" aria-current={mode === "login" ? "page" : undefined}>Sign in</Link><Link href="/account/register" aria-current={mode === "register" ? "page" : undefined}>Create account</Link></nav>}{error && <p role="alert" className={`${styles.notice} ${styles.error}`}>{error}</p>}{message && <p role="status" className={styles.notice}>{message}</p>}{google && ["login", "register"].includes(mode) && <><a href="/api/auth/google" className={styles.google}><svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Continue with Google</span></a><p className={styles.divider}><span>or use your email</span></p></>}<form onSubmit={submit} className={styles.form}>
    {mode !== "reset" && <label className={styles.field}>Email address<input type="email" name="email" autoComplete="email" maxLength={254} required disabled={busy}/></label>}
    {mode !== "forgot" && <label className={styles.field}>{mode === "reset" ? "New password" : "Password"}<span className={styles.password}><input type={show ? "text" : "password"} name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? 1 : 8} maxLength={256} required disabled={busy}/><button type="button" aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button></span></label>}
    {["register", "reset"].includes(mode) && <><label className={styles.field}>Confirm password<input type={show ? "text" : "password"} name="confirm" autoComplete="new-password" minLength={8} maxLength={256} required disabled={busy}/></label><p className={styles.help}>Use at least 8 characters. Avoid common passwords like “password123”.</p></>}
    {mode === "register" && <label className={styles.newsletterConsent}><input type="checkbox" name="newsletterConsent" disabled={busy}/><span>Yes, email me Vitacrux new arrivals, product updates, and special offers. I will confirm my subscription by email and can unsubscribe anytime.</span></label>}
    {humanCheck && <TurnstileWidget siteKey={turnstileSiteKey} action="register" onToken={setTurnstileToken} resetSignal={turnstileReset} className={styles.turnstile}/>}
    <button type="submit" className={styles.submit} disabled={busy || (mode === "reset" && (!resetKey || !login))}>{busy ? "Please wait…" : labels[mode]}</button>
    {mode === "register" && message && <Link href="/account">Go to my account</Link>}
  </form><div className={styles.links}>{mode === "login" ? <Link href="/account/forgot-password">Forgot your password?</Link> : <Link href="/account/login">Back to sign in</Link>}<Link href="/collections">Continue browsing</Link></div></div>
}
