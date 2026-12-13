"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import styles from "./site-footer.module.css"

type FooterLink = { label: string; href?: string; preview?: string }
const groups: { title: string; links: FooterLink[] }[] = [
  { title: "SHOP", links: [
    { label: "Magnetic Bracelets", href: "/collections/copper-magnetic-bracelets" },
    { label: "Magnetic Necklaces", href: "/collections/copper-magnetic-necklaces" },
    { label: "Magnetic Anklets", href: "/collections/copper-magnetic-anklets" },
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

function SocialIcon({ name }: { name: string }) {
  if (name === "Facebook") return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.7 20v-8h2.8l.4-3.3h-3.2V6.6c0-1 .3-1.6 1.7-1.6H16V2.1c-.4-.1-1.4-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.3v2.4H7V12h2.5v8z" fill="currentColor"/></svg>
  if (name === "Instagram") return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="2" y="2" width="16" height="16" rx="5"/><circle cx="10" cy="10" r="4"/><circle cx="15" cy="5" r=".8" fill="currentColor"/></svg>
  if (name === "YouTube") return <svg viewBox="0 0 22 18" aria-hidden="true"><rect x="1" y="2" width="20" height="14" rx="4" fill="currentColor"/><path d="m9 6 6 3-6 3z" fill="#282828"/></svg>
  if (name === "Pinterest") return <svg viewBox="0 0 20 20" aria-hidden="true"><text x="3" y="17" fontSize="22" fontFamily="Georgia,serif" fontWeight="bold" fontStyle="italic" fill="currentColor">p</text></svg>
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 2v11a4 4 0 1 1-4-4M12 2c0 4 3 6 6 6"/></svg>
}

export default function SiteFooter() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [preview, setPreview] = useState("")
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
  function showPreview(title: string) { setPreview(title); dialog.current?.showModal() }
  return <footer id="site-footer" className={styles.footer} aria-label="Vitacrux footer">
    <section className={styles.services} aria-label="Shopping with Vitacrux">
      <div><Image src="/footer/quality.png" alt="" width={50} height={50}/><h2>Premium Quality</h2><p>Thoughtful details and<br/>distinctive copper character.</p></div>
      <div><Image src="/footer/guarantee.png" alt="" width={50} height={50}/><h2>60-DAYS RISK FREE</h2><p>Shop with the reassurance<br/>of our 60-day guarantee.</p></div>
      <div><Image src="/footer/payment.png" alt="" width={50} height={50}/><h2>Secure payment</h2><p>Payment details are collected<br/>securely through Stripe.</p></div>
      <div><Image src="/footer/support.png" alt="" width={50} height={50}/><h2>World-Class Support</h2><p>Questions about your order?<br/>Our customer care team can help.</p></div>
    </section>
    <div className={styles.dark}>
      <div className={styles.columns}>
        {groups.map(group => <details className={styles.linkGroup} key={group.title} open><summary>{group.title}</summary><nav aria-label={`Footer ${group.title}`}><ul>{group.links.map(item => <li key={item.label}>{item.href ? <Link href={item.href}>{item.label}</Link> : <button type="button" onClick={() => showPreview(item.preview || item.label)}>{item.label}</button>}</li>)}</ul></nav></details>)}
        <section className={styles.newsletter} aria-labelledby="footer-newsletter-title"><h2 id="footer-newsletter-title">JOIN OUR VIP NEWSLETTER</h2><p>Get new arrivals, product updates and special offers delivered to your inbox.</p>
          <form onSubmit={subscribe} aria-busy={subscribing}><label className={styles.srOnly} htmlFor="footer-email">Your email address</label><input type="email" name="email" id="footer-email" placeholder="Your email address" required maxLength={254} autoComplete="email" aria-describedby="footer-newsletter-consent footer-newsletter-status"/><div hidden aria-hidden="true"><label>Leave this field empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div><button type="submit" disabled={subscribing}>{subscribing ? "Subscribing…" : "Subscribe"}</button><p id="footer-newsletter-consent" className={styles.formMessage}>By subscribing, you agree to receive Vitacrux marketing emails. Confirm via email. Unsubscribe anytime.</p><p id="footer-newsletter-status" className={styles.formMessage} role="status">{newsletterMessage}</p></form>
          <h3>Follow us on</h3><div className={styles.social}>{["Facebook", "Instagram", "Pinterest", "YouTube", "TikTok"].map(name => <button type="button" key={name} aria-label={`${name} profile preview`} title={name} onClick={() => showPreview(`Follow Vitacrux on ${name}`)}><SocialIcon name={name}/></button>)}</div>
        </section>
        <div className={styles.brand}><p><em><strong>Vitacrux</strong> brings warm copper tones, thoughtful details and everyday style together.</em></p><address><div className={styles.contactLine}><strong>Support:</strong> <a href="mailto:service@vitacrux.com">service@vitacrux.com</a></div><div className={styles.contactLine}><strong>Call Us:</strong> <a href="tel:+16503805196">+1 (650) 380-5196</a></div></address></div>
      </div>
      <div className={styles.bottom}>
        <p className={styles.copyright}>© {new Date().getFullYear()} <Link href="/">Vitacrux</Link>. All Rights Reserved</p>
        <nav className={styles.policies} aria-label="Policies"><Link href="/pages/privacy-policy">PRIVACY POLICY</Link><Link href="/pages/site-map">SITEMAP</Link><Link href="/pages/terms-conditions">TERMS &amp; CONDITIONS</Link></nav>
        <p className={styles.disclaimer}>Vitacrux jewelry is sold as jewelry, not as a medical device, and is not intended to diagnose, treat, cure or prevent disease. <Link href="/pages/disclaimer">Read full disclaimer.</Link></p>
        <div className={styles.payments}><span>We accept</span>{[{ file: "visa", label: "Visa" }, { file: "master", label: "Mastercard" }, { file: "american_express", label: "American Express" }, { file: "discover", label: "Discover" }].map(method => <Image key={method.file} src={`/footer/${method.file}.svg`} alt={method.label} width={38} height={24}/>)}</div>
      </div>
    </div>
    <dialog ref={dialog} className={styles.previewDialog} aria-labelledby="footer-preview-title"><button type="button" className={styles.close} aria-label="Close" onClick={() => dialog.current?.close()}>×</button><h2 id="footer-preview-title">{preview}</h2><p>{preview === "Disclaimer" ? "Vitacrux jewelry is intended as jewelry and is not a medical treatment. No therapeutic results are guaranteed." : "This page or profile is being prepared."}</p><p>For assistance, email <a href="mailto:service@vitacrux.com">service@vitacrux.com</a> or call <a href="tel:+16503805196">+1 (650) 380-5196</a>.</p></dialog>
  </footer>
}
