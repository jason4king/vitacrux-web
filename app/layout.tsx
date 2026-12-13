import type { Metadata } from "next"
import { Fraunces, Figtree } from "next/font/google"
import "./globals.css"
import { CartProvider } from "@/components/cart/cart-provider"
import SiteFooter from "@/components/site-footer"

const display = Fraunces({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "600"] })
const body = Figtree({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] })
export const metadata: Metadata = {
  title: { default: "Vitacrux — Copper Magnetic Jewelry", template: "%s | Vitacrux" },
  description: "Explore the new Vitacrux copper magnetic jewelry website concept.",
  robots: { index: false, follow: false },
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en-US" data-scroll-behavior="smooth"><body className={`${display.variable} ${body.variable}`}><CartProvider>{children}<SiteFooter/></CartProvider></body></html>
}
