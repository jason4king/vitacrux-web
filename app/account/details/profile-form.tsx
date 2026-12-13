"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import styles from "../account.module.css"

export default function ProfileForm({ firstName, lastName, email }: { firstName: string; lastName: string; email: string }) {
  const router = useRouter()
  const [currentEmail, setCurrentEmail] = useState(email)
  const [savedEmail, setSavedEmail] = useState(email)
  const [currentPassword, setCurrentPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const changingEmail = currentEmail.trim().toLowerCase() !== savedEmail.toLowerCase()

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const fields = new FormData(event.currentTarget)
    setBusy(true); setError(""); setMessage("")
    try {
      const response = await fetch("/api/account/update-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: fields.get("firstName"),
          lastName: fields.get("lastName"),
          email: currentEmail.trim(),
          currentPassword,
        }),
      })
      const data = await response.json()
      if (!response.ok) { setError(data.message || "We could not update your profile. Please try again."); return }
      setMessage("Your profile has been updated.")
      setSavedEmail(currentEmail.trim())
      setCurrentPassword("")
      router.refresh()
    } catch {
      setError("Connection failed. Your profile was not updated. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <form className={styles.profileForm} onSubmit={submit}>
    {error && <p className={`${styles.notice} ${styles.error}`} role="alert">{error}</p>}
    {message && <p className={styles.notice} role="status">{message}</p>}
    <div className={styles.profileFields}>
      <label>First name<input name="firstName" defaultValue={firstName} autoComplete="given-name" maxLength={100} required/></label>
      <label>Last name<input name="lastName" defaultValue={lastName} autoComplete="family-name" maxLength={100} required/></label>
      <label className={styles.profileWide}>Email address<input type="email" name="email" value={currentEmail} onChange={event => setCurrentEmail(event.target.value)} autoComplete="email" maxLength={254} required/></label>
      {changingEmail && <label className={styles.profileWide}>Current password <span className={styles.optional}>(required to change email)</span><input type="password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} autoComplete="current-password" maxLength={256} required/></label>}
    </div>
    <p className={styles.help}>Changing your email updates your WooCommerce sign-in email immediately.</p>
    <button className={styles.submit} type="submit" disabled={busy}>{busy ? "Saving profile…" : "Save changes"}</button>
  </form>
}
