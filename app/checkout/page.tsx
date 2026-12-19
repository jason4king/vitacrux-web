import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import SiteHeader from "@/components/home/site-header"
import { currentAccountOverview } from "@/lib/woo/account"
import { isShippingAddress } from "@/lib/countries"
import CheckoutForm from "./checkout-form"
import styles from "./checkout.module.css"

export const metadata: Metadata = { title: "Secure checkout", robots: { index: false, follow: false } }

type SearchParams = Promise<Record<string, string | string[] | undefined>>
const linkNotices: Record<string, string> = {
  unavailable: "Some items from your link are no longer available, so they were not added to your bag.",
  coupon: "The discount code from your link could not be applied to this order.",
  error: "We could not fully load your link. Please check your bag before paying.",
}

export default async function CheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const single = (value: string | string[] | undefined) => typeof value === "string" ? value : ""
  // Instagram/Facebook Shop checkout links (products=wc-71:1,...&coupon=CODE) fill the bag first.
  if (single(params.products) || single(params.coupon)) {
    const query = new URLSearchParams()
    if (single(params.products)) query.set("products", single(params.products).slice(0, 1000))
    if (single(params.coupon)) query.set("coupon", single(params.coupon).slice(0, 100))
    redirect(`/api/checkout/link?${query}`)
  }
  const notices = single(params.notice).split(",").flatMap(key => Object.hasOwn(linkNotices, key) ? [linkNotices[key]] : [])
  const account = await currentAccountOverview().catch(() => null)
  const billing = account?.addresses.billing
  const shipping = account?.addresses.shipping
  const savedAddress = [shipping, billing].find(address => address?.hasAddress && isShippingAddress(address.country || "", address.state || ""))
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
  return <><SiteHeader/><main className={styles.page}><nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/cart">Shopping bag</Link><span>/</span><span aria-current="page">Checkout</span></nav><header className={styles.heading}><p>YOUR VITACRUX ORDER</p><h1>Secure checkout</h1><span>Payment details are securely collected by Stripe.</span></header>{notices.map(notice => <p key={notice} className={styles.notice} role="status">{notice}</p>)}<CheckoutForm initialAddress={initialAddress} hasSavedAddress={Boolean(savedAddress)}/></main></>
}
