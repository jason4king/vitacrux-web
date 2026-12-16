import type { Metadata } from "next"
import Link from "next/link"
import SiteHeader from "@/components/home/site-header"
import { currentAccountOverview } from "@/lib/woo/account"
import { isShippingCountry } from "@/lib/countries"
import CheckoutForm from "./checkout-form"
import styles from "./checkout.module.css"

export const metadata: Metadata = { title: "Secure checkout", robots: { index: false, follow: false } }

export default async function CheckoutPage() {
  const account = await currentAccountOverview().catch(() => null)
  const billing = account?.addresses.billing
  const shipping = account?.addresses.shipping
  const savedAddress = [shipping, billing].find(address => address?.hasAddress && isShippingCountry(address.country || ""))
  const initialAddress = account ? {
    firstName: savedAddress?.firstName || billing?.firstName || account.user.firstName || "",
    lastName: savedAddress?.lastName || billing?.lastName || account.user.lastName || "",
    email: account.user.email || "",
    phone: savedAddress?.phone || billing?.phone || "",
    address1: savedAddress?.address1 || "",
    address2: savedAddress?.address2 || "",
    city: savedAddress?.city || "",
    state: savedAddress?.state || "",
    postcode: savedAddress?.postcode || "",
    country: savedAddress?.country?.toUpperCase() || "US",
  } : undefined
  return <><SiteHeader/><main className={styles.page}><nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/cart">Shopping bag</Link><span>/</span><span aria-current="page">Checkout</span></nav><header className={styles.heading}><p>YOUR VITACRUX ORDER</p><h1>Secure checkout</h1><span>Payment details are securely collected by Stripe.</span></header><CheckoutForm initialAddress={initialAddress} hasSavedAddress={Boolean(savedAddress)}/></main></>
}
