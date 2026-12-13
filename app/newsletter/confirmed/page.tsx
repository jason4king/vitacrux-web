import Link from "next/link"
import SiteHeader from "@/components/home/site-header"

export const metadata = { title: "Subscription confirmation | Vitacrux", robots: { index: false, follow: false } }

export default function NewsletterConfirmed() {
  return <><SiteHeader/><main style={{ maxWidth: 680, margin: "64px auto", padding: "0 24px", textAlign: "center" }}>
    <h1 style={{ fontSize: 28 }}>Thank you for confirming</h1>
    <p style={{ fontSize: 16 }}>If you arrived here after clicking the confirmation link in our email, your Vitacrux newsletter subscription is now confirmed.</p>
    <p style={{ fontSize: 16 }}>Look out for new arrivals, product updates, and special offers. You can unsubscribe using the link in any newsletter.</p>
    <Link href="/collections">Continue shopping</Link>
  </main></>
}
