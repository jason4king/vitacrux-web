import type { Metadata } from "next"
import SiteHeader from "@/components/home/site-header"
import CheckoutComplete from "../complete"
import { currentCustomer } from "@/lib/woo/account"

export const metadata: Metadata = { title: "Payment update", robots: { index: false, follow: false } }
export default async function CompletePage({ searchParams }: { searchParams: Promise<{ payment_intent_client_secret?: string; order_id?: string }> }) {
  const params = await searchParams
  const secret = typeof params.payment_intent_client_secret === "string" && params.payment_intent_client_secret.length < 512 ? params.payment_intent_client_secret : ""
  const orderId = typeof params.order_id === "string" && /^\d{1,12}$/.test(params.order_id) ? Number(params.order_id) : undefined
  // Guest orders are not attached to an account, so guests get a sign-up prompt instead of an order list link.
  const signedIn = !!(await currentCustomer().catch(() => null))
  return <><SiteHeader/><CheckoutComplete clientSecret={secret} orderId={orderId} signedIn={signedIn}/></>
}
