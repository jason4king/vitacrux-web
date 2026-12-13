import Link from "next/link"
import AccountForm from "../account-form"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default async function ResetPage({ searchParams }: { searchParams: Promise<{ key?: string; login?: string }> }) {
  const { key, login }=await searchParams
  const valid=!!key&&!!login&&key.length<=256&&login.length<=256
  return <><Link href="/account/login" className={styles.back}>← Back to sign in</Link><div className={styles.heading}><p>ACCOUNT ACCESS</p><h1>Choose a new password.</h1><span>The reset link is single use and expires.</span></div>{!valid&&<p className={`${styles.notice} ${styles.error}`} role="alert">This reset link is missing information or is invalid. Request another reset email.</p>}<AccountForm mode="reset" resetKey={valid?key:""} login={valid?login:""}/></>
}
