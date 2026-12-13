import type { Metadata } from "next"
import SiteHeader from "@/components/home/site-header"
import CheckoutComplete from "../complete"

export const metadata: Metadata = { title: "Payment update", robots: { index: false, follow: false } }
export default async function CompletePage({ searchParams }: { searchParams: Promise<{ payment_intent_client_secret?: string; order_id?: string }> }) {
  const params = await searchParams
  const secret = typeof params.payment_intent_client_secret === "string" && params.payment_intent_client_secret.length < 512 ? params.payment_intent_client_secret : ""
  const orderId = typeof params.order_id === "string" && /^\d{1,12}$/.test(params.order_id) ? Number(params.order_id) : undefined
  return <><SiteHeader/><CheckoutComplete clientSecret={secret} orderId={orderId}/></>
}
