import Link from "next/link"
import { redirect } from "next/navigation"
import { currentCustomer } from "@/lib/woo/account"
import AccountForm from "../account-form"
import { googleConfig } from "@/lib/google-auth"
import { turnstileConfig } from "@/lib/turnstile"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default async function RegisterPage() {
  if (await currentCustomer().catch(() => null)) redirect("/account")
  return <><Link href="/" className={styles.back}>← Home</Link><div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Create your account.</h1><span>One account for your Vitacrux customer details.</span></div><AccountForm mode="register" google={googleConfig() !== null} turnstileSiteKey={turnstileConfig()?.siteKey ?? ""}/></>
}
