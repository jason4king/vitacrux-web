import type { Metadata } from "next"
import { Fraunces, Figtree } from "next/font/google"
import "./globals.css"
import { CartProvider } from "@/components/cart/cart-provider"
import SiteFooter from "@/components/site-footer"
import MetaPixel from "@/components/meta-pixel"
import { siteUrl } from "@/lib/site-url"
import { siteRobots } from "@/lib/indexing"

const display = Fraunces({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600"] })
const body = Figtree({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] })
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: "Vitacrux — Copper Magnetic Bracelets", template: "%s | Vitacrux" },
  openGraph: { siteName: "Vitacrux", type: "website", locale: "en_US", images: [{ url: "/og-home.jpg", width: 1200, height: 630, alt: "Pure copper magnetic bracelets by Vitacrux" }] },
  twitter: { card: "summary_large_image" },
  description: "Pure copper magnetic bracelets and jewelry for men and women. Free U.S. shipping over $39.",
  robots: siteRobots,
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-US" data-scroll-behavior="smooth"><body className={`${display.variable} ${body.variable}`}><CartProvider>{children}<SiteFooter/></CartProvider><MetaPixel/></body></html>
}
