import Link from "next/link"
import AccountForm from "../account-form"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default function ForgotPasswordPage() {
  return <><Link href="/account/login" className={styles.back}>← Back to sign in</Link><div className={styles.heading}><p>ACCOUNT ACCESS</p><h1>Reset your password.</h1><span>We will request a password reset email for the address you enter.</span></div><AccountForm mode="forgot"/></>
}
