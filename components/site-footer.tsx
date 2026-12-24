"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import styles from "./site-footer.module.css"

type FooterLink = { label: string; href: string }
// Official Vitacrux social accounts (no YouTube channel yet).
const socialLinks = [
  { label: "Facebook", href: "https://www.facebook.com/vitacrux", icon: <path fill="currentColor" d="M13.5 22v-8.2h2.8l.4-3.3h-3.2V8.4c0-.9.3-1.6 1.6-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.5H7.4v3.3h2.8V22z"/> },
  { label: "Instagram", href: "https://www.instagram.com/vitacrux_us/", icon: <g fill="none" stroke="currentColor" strokeWidth="1.9"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/></g> },
  { label: "Pinterest", href: "https://www.pinterest.com/vitacrux/", icon: <path transform="translate(-1.9 -1.6) scale(1.15)" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" d="M9.2 15.6C7.9 14.8 7 13.3 7 11.4 7 8 9.6 5.5 13 5.5c3 0 5.2 2.1 5.2 4.9 0 3.1-1.8 5.4-4.3 5.4-1.3 0-2.3-.9-2-2.1l1.1-4.4M10.8 13.8 9.1 21"/> },
  { label: "TikTok", href: "https://www.tiktok.com/@bestjewelry4u", icon: <path fill="currentColor" d="M16.3 3c.3 2.2 1.7 3.7 3.9 3.9v3.1c-1.4 0-2.7-.4-3.9-1.2v6.2c0 3.3-2.6 5.9-5.8 5.9S4.7 18.3 4.7 15.1c0-3.3 2.8-5.9 6.1-5.8v3.2c-1.6-.3-3 .9-3 2.5 0 1.4 1.1 2.6 2.6 2.6s2.6-1.2 2.6-2.7V3z"/> },
]
const groups: { title: string; links: FooterLink[] }[] = [
  { title: "SHOP", links: [
    { label: "Magnetic Bracelets", href: "/collections/copper-magnetic-bracelets" },
    { label: "Rosaries", href: "/collections/rosaries" },
    { label: "Faith Collection", href: "/collections/faith-collection" },
    { label: "Copper Bracelets", href: "/collections/copper-magnetic-bracelets" },
    { label: "Best Sellers", href: "/#bestsellers-title" },
    { label: "All Collections", href: "/collections" },
  ] },
  { title: "Information", links: [
    { label: "Shipping & Returns", href: "/pages/shipping-returns" },
    { label: "Care Instructions", href: "/pages/care-instructions" },
    { label: "What Is Magnetic Therapy?", href: "/pages/what-is-magnetic-therapy" },
    { label: "Magnetic Jewelry Guide", href: "/pages/magnetic-therapy-guide" },
    { label: "Disclaimer", href: "/pages/disclaimer" },
    { label: "Blog", href: "/blog" },
  ] },
  { title: "Customer Service", links: [
    { label: "FAQs", href: "/pages/faq" },
    { label: "How to Resize Bracelet", href: "/pages/resize-bracelet" },
    { label: "Contact Us", href: "/pages/contact-us" },
    { label: "About Us", href: "/pages/about-us" },
    { label: "Wholesale Info", href: "/pages/wholesale-information" },
    { label: "Affiliate Program", href: "/pages/affiliate-program" },
  ] },
]

export default function SiteFooter() {
  const [newsletterMessage, setNewsletterMessage] = useState("")
  const [subscribing, setSubscribing] = useState(false)
  const submitting = useRef(false)
  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    const form = event.currentTarget
    const data = new FormData(form)
    submitting.current = true
    setSubscribing(true)
    setNewsletterMessage("")
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website"), consent: true }),
        signal: AbortSignal.timeout(18000),
      })
      const result = await response.json()
      setNewsletterMessage(result.message || "Please try again later.")
      if (response.ok) form.reset()
    } catch { setNewsletterMessage("Unable to connect. Please try again later.") }
    finally { submitting.current = false; setSubscribing(false) }
  }
  return <footer id="site-footer" className={styles.footer} aria-label="Vitacrux footer">
    <section className={styles.services} aria-label="Shopping with Vitacrux">
      <div><Image src="/footer/quality.png" alt="" width={50} height={50} aria-hidden="true"/><p className={styles.serviceTitle}>Premium Quality</p><p>Thoughtful details and<br/>distinctive copper character.</p></div>
      <div><Image src="/footer/guarantee.png" alt="" width={50} height={50} aria-hidden="true"/><p className={styles.serviceTitle}>60-DAY RISK-FREE</p><p>Shop with the reassurance<br/>of our 60-day guarantee.</p></div>
      <div><Image src="/footer/payment.png" alt="" width={50} height={50} aria-hidden="true"/><p className={styles.serviceTitle}>Secure payment</p><p>Payment details are collected<br/>securely through Stripe.</p></div>
      <div><Image src="/footer/support.png" alt="" width={50} height={50} aria-hidden="true"/><p className={styles.serviceTitle}>World-Class Support</p><p>Questions about your order?<br/>Our customer care team can help.</p></div>
    </section>
    <div className={styles.dark}>
      <div className={styles.columns}>
        {groups.map(group => <details className={styles.linkGroup} key={group.title} open><summary>{group.title}</summary><nav aria-label={`Footer ${group.title}`}><ul>{group.links.map(item => <li key={item.label}><Link href={item.href}>{item.label}</Link></li>)}</ul></nav></details>)}
        <section className={styles.newsletter} aria-labelledby="footer-newsletter-title"><p id="footer-newsletter-title" className={styles.blockTitle}>JOIN OUR VIP NEWSLETTER</p><p>Get new arrivals, product updates and special offers delivered to your inbox.</p>
          <form onSubmit={subscribe} aria-busy={subscribing}><label className={styles.srOnly} htmlFor="footer-email">Your email address</label><input type="email" name="email" id="footer-email" placeholder="Your email address" required maxLength={254} autoComplete="email" aria-describedby="footer-newsletter-consent footer-newsletter-status"/><div hidden aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div><button type="submit" disabled={subscribing}>{subscribing ? "Subscribing…" : "Subscribe"}</button><p id="footer-newsletter-consent" className={styles.formMessage}>By subscribing, you agree to receive Vitacrux marketing emails. Confirm via email. Unsubscribe anytime.</p><p id="footer-newsletter-status" className={styles.formMessage} role="status">{newsletterMessage}</p></form>
        </section>
        <div className={styles.brand}><p><em><strong>Vitacrux</strong> brings warm copper tones, thoughtful details and everyday style together.</em></p><address><div className={styles.contactLine}><strong>Support:</strong> <a href="mailto:service@vitacrux.com">service@vitacrux.com</a></div><div className={styles.contactLine}><strong>Call Us:</strong> <a href="tel:+16503805196">+1 (650) 380-5196</a></div><div className={styles.contactLine}><strong>Address:</strong> San Lorenzo, CA, US</div></address><div className={styles.follow}><p id="footer-follow-title" className={styles.blockTitle}>FOLLOW US ON</p><ul className={styles.social} aria-labelledby="footer-follow-title">{socialLinks.map(item => <li key={item.label}><a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`Vitacrux on ${item.label} (opens in a new tab)`}><svg viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg></a></li>)}</ul></div></div>
      </div>
      <div className={styles.bottom}>
        <p className={styles.copyright}>© {new Date().getFullYear()} <Link href="/">Vitacrux</Link>. All Rights Reserved. Vitacrux® is a registered trademark in the United States.</p>
        <nav className={styles.policies} aria-label="Policies"><Link href="/pages/privacy-policy">PRIVACY POLICY</Link><Link href="/pages/site-map">SITEMAP</Link><Link href="/pages/terms-conditions">TERMS &amp; CONDITIONS</Link></nav>
        <p className={styles.disclaimer}>Vitacrux jewelry is sold as jewelry, not as a medical device, and is not intended to diagnose, treat, cure or prevent disease. <Link href="/pages/disclaimer">Read full disclaimer.</Link></p>
        <div className={styles.payments}><span>We accept</span>{[{ file: "visa", label: "Visa" }, { file: "master", label: "Mastercard" }, { file: "american_express", label: "American Express" }, { file: "discover", label: "Discover" }].map(method => <Image key={method.file} src={`/footer/${method.file}.svg`} alt={method.label} width={38} height={24}/>)}</div>
      </div>
    </div>
  </footer>
}
