"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import styles from "../account.module.css"

export default function PasswordForm() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const currentPassword = String(fields.get("currentPassword") || "")
    const newPassword = String(fields.get("newPassword") || "")
    const confirmPassword = String(fields.get("confirmPassword") || "")
    if (newPassword.length < 8) { setError("Your new password must be at least 8 characters."); return }
    if (newPassword !== confirmPassword) { setError("The new passwords do not match."); return }
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      })
      const data = await response.json()
      if (!response.ok) { setError(data.message || "Unable to change your password. Please try again."); return }
      router.replace("/account/login?password=changed")
      router.refresh()
    } catch {
      setError("Connection failed. Your password was not changed. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <form className={styles.passwordForm} onSubmit={submit}>
    {error && <p className={`${styles.notice} ${styles.error}`} role="alert">{error}</p>}
    <label>Current password<input type="password" name="currentPassword" autoComplete="current-password" maxLength={256} required/></label>
    <label>New password<input type="password" name="newPassword" autoComplete="new-password" minLength={8} maxLength={256} required/><small>Use at least 8 characters. Avoid common passwords like “password123”.</small></label>
    <label>Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} maxLength={256} required/></label>
    <p className={styles.help}>For your security, you will be signed out after changing your password.</p>
    <button className={styles.submit} type="submit" disabled={busy}>{busy ? "Updating password…" : "Update password"}</button>
  </form>
}
