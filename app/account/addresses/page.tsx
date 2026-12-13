import { redirect } from "next/navigation"
import { currentAccountOverview } from "@/lib/woo/account"
import AccountNav from "../account-nav"
import AddressForm from "./address-form"
import styles from "../account.module.css"

export const dynamic = "force-dynamic"
export default async function AddressesPage() {
  const account = await currentAccountOverview().catch(() => null)
  if (!account) redirect("/account/login")
  return <><div className={styles.heading}><p>YOUR VITACRUX ACCOUNT</p><h1>Your addresses</h1><span>Add or update the billing and shipping details on your customer profile.</span></div><div className={styles.accountLayout}><AccountNav active="/account/addresses"/><div className={styles.accountContent}><AddressForm billing={account.addresses.billing} shipping={account.addresses.shipping}/></div></div></>
}
