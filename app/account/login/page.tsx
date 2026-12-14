import Link from "next/link"
import { redirect } from "next/navigation"
import { currentCustomer } from "@/lib/woo/account"
import AccountForm from "../account-form"
import { googleConfig } from "@/lib/google-auth"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
const googleMessages: Record<string, string> = {
  cancelled: "Google sign-in was cancelled. You can try again or sign in with your email.",
  expired: "Your Google sign-in session expired. Please try again.",
  unverified: "Your Google account email is not verified. Please verify it with Google or sign in with your email.",
  staff: "This account cannot sign in here. Please use a different Google account.",
  conflict: "This email is already linked to a different Google account. Sign in with your email and password instead.",
  limited: "Too many sign-in attempts. Please try again later.",
  unavailable: "Google sign-in is not available right now. Please sign in with your email.",
  failed: "Google sign-in could not be completed. Please try again or sign in with your email.",
}
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string; password?: string; google?: string }> }) {
  if (await currentCustomer().catch(() => null)) redirect("/account")
  const { reset, password, google }=await searchParams
  const googleMessage = google ? googleMessages[google] ?? googleMessages.failed : ""
  return <><Link href="/" className={styles.back}>← Home</Link><div className={styles.heading}><p>WELCOME TO VITACRUX</p><h1>Sign in to your account.</h1><span>View your orders, track shipments and manage your saved addresses.</span></div>{reset === "success" && <p className={styles.notice} role="status">Your password has been reset. Sign in with your new password.</p>}{password === "changed" && <p className={styles.notice} role="status">Your password has been changed. Please sign in again with your new password.</p>}{googleMessage && <p className={styles.notice} role="alert">{googleMessage}</p>}<AccountForm mode="login" google={googleConfig() !== null}/></>
}
