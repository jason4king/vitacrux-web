import { redirect } from "next/navigation"
import { currentAccountOverview } from "@/lib/woo/account"
import AccountNav from "../account-nav"
import ProfileForm from "./profile-form"
import PasswordForm from "./password-form"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default async function AccountDetailsPage() {
  const account = await currentAccountOverview().catch(() => null)
  if (!account) redirect("/account/login")
  const joined = account.user.registered ? new Date(`${account.user.registered}Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "—"
  return <><div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Account details</h1><span>Update your profile and password.</span></div><div className={styles.accountLayout}><AccountNav active="/account/details"/><div className={styles.accountContent}><section className={styles.section}><h2>Personal information</h2><ProfileForm firstName={account.user.firstName || ""} lastName={account.user.lastName || ""} email={account.user.email}/><dl className={styles.detailList}><div><dt>Customer since</dt><dd>{joined}</dd></div></dl></section><section className={styles.section}><h2>Change password</h2><PasswordForm/></section></div></div></>
}
