import Link from "next/link"
import { redirect } from "next/navigation"
import { currentCustomer } from "@/lib/woo/account"
import AccountForm from "../account-form"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string; password?: string }> }) {
  if (await currentCustomer().catch(() => null)) redirect("/account")
  const { reset, password }=await searchParams
  return <><Link href="/" className={styles.back}>← Home</Link><div className={styles.heading}><p>WELCOME TO VITACRUX</p><h1>Sign in to your account.</h1><span>View your orders, track shipments and manage your saved addresses.</span></div>{reset === "success" && <p className={styles.notice} role="status">Your password has been reset. Sign in with your new password.</p>}{password === "changed" && <p className={styles.notice} role="status">Your password has been changed. Please sign in again with your new password.</p>}<AccountForm mode="login"/></>
}
