import type { Metadata } from "next"
import CopperHome from "@/components/home/copper-home"
import { readHomeProducts } from "@/lib/woo/home-products"
import { siteUrl } from "@/lib/site-url"

const title = "Copper Magnetic Bracelets for Men & Women | Vitacrux"
const description = "Shop pure copper magnetic bracelets for men and women — link bracelets, open cuffs and faith designs. Free U.S. shipping over $39 and a 60-day guarantee."

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Vitacrux", type: "website", locale: "en_US", images: [{ url: "/og-home.jpg", width: 1200, height: 630, alt: "Pure copper magnetic bracelets by Vitacrux" }] },
  // Meta (Facebook) Business Manager domain verification.
  other: { "facebook-domain-verification": "n4g0nfe42dys6kd30n3ruitqhx2nnh", "p:domain_verify": "e2fd9c39e8d757b82c29d416e0d2cf75" },
}

export default async function HomePage() {
  const home = new URL("/", siteUrl).href
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${home}#organization`, name: "Vitacrux", url: home, logo: new URL("/logo-512.png", siteUrl).href, email: "service@vitacrux.com", slogan: "Copper · Character · Faith",
        // Official accounts, also linked in the site footer.
        sameAs: ["https://www.facebook.com/vitacrux", "https://www.instagram.com/vitacrux_us/", "https://www.pinterest.com/vitacrux/", "https://www.tiktok.com/@bestjewelry4u"],
        contactPoint: { "@type": "ContactPoint", contactType: "customer service", email: "service@vitacrux.com", telephone: "+1-650-380-5196", areaServed: "US", availableLanguage: "English" } },
      { "@type": "WebSite", "@id": `${home}#website`, name: "Vitacrux", url: home, publisher: { "@id": `${home}#organization` }, inLanguage: "en-US" },
    ],
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\u003c") }}/>
    <CopperHome products={await readHomeProducts()} />
  </>
}
