"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import styles from "./copper-home.module.css"
import { useCart } from "@/components/cart/cart-provider"

const navigation = [
  { label: "COLLECTIONS", href: "/collections" },
  { label: "MEN", href: "/collections/men" },
  { label: "WOMEN", href: "/collections/women" },
  { label: "ROSARIES", href: "/collections/rosaries" },
  { label: "FAQ", href: "/pages/faq" },
  { label: "ABOUT", href: "/pages/about-us" },
  { label: "BLOG", href: "/blog" },
]

function Arrow() { return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12h16m-6-6 6 6-6 6"/></svg> }
export default function SiteHeader() {
 const pathname = usePathname()
 const [announcementPaused,setAnnouncementPaused]=useState(false)
 const [utility,setUtility]=useState<"search" | null>(null)
 const { cart } = useCart()
 const cartCount = cart?.items_count ?? 0
 return <div className={styles.root}>
    <div className={styles.preview}>LOCAL DESIGN PREVIEW <span>Concept imagery · No purchases</span><Link href="/shop">Product data preview <Arrow /></Link></div>
    <div className={styles.announcement} role="region" aria-label="Store announcements">
      <div className={styles.announcementWindow}><div className={styles.announcementTrack} style={{ animationPlayState: announcementPaused ? "paused" : "running" }}>
        <span>FREE U.S. SHIPPING OVER $39</span>
        <span>60-DAYS RISK FREE GUARANTEE</span>
        <span aria-hidden="true">FREE U.S. SHIPPING OVER $39</span>
      </div></div>
      <button className={styles.announcementToggle} type="button" aria-label={announcementPaused ? "Resume announcements" : "Pause announcements"} onClick={() => setAnnouncementPaused(!announcementPaused)}><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">{announcementPaused ? <path d="M4 2 13 8 4 14z"/> : <path d="M4 2h3v12H4zM10 2h3v12h-3z"/>}</svg></button>
    </div>
    <header className={styles.header}>
      <a href="/" className={styles.logo} aria-label="Vitacrux home">VITA<span>CRUX</span><small>COPPER · CHARACTER · CONNECTION</small></a>
      <nav className={styles.desktopNav} aria-label="Main navigation">{navigation.map(item => <Link key={item.label} href={item.href} aria-current={pathname === item.href || (item.href === "/blog" && pathname.startsWith("/blog/")) ? "page" : undefined}>{item.label}</Link>)}</nav>
      <details className={styles.mobileMenu}><summary>Menu <span>＋</span></summary><nav aria-label="Mobile navigation">{navigation.map(item => <Link key={item.label} href={item.href}>{item.label}</Link>)}</nav></details>
      <div className={styles.headerActions} aria-label="Store tools">
        <button type="button" aria-label="Search" aria-expanded={utility === "search"} aria-controls="store-tool-panel" onClick={() => setUtility(utility === "search" ? null : "search")}><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="13.5" cy="13.5" r="10"/><path d="m21 21 8 8"/></svg></button>
        <Link href="/account" aria-label="Account" title="Account"><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="9" r="6"/><path d="M4 29v-2c0-6 5-9 12-9s12 3 12 9v2"/></svg></Link>
        <Link href="/cart" className={styles.bagButton} aria-label={`Shopping bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} title="Shopping bag"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M6 11h20l3 18H3zM11 11V8a5 5 0 0 1 10 0v3"/></svg><span className={styles.bagCount}>{cartCount}</span></Link>
      </div>
    </header>
    {utility && <section id="store-tool-panel" className={styles.utilityPanel} aria-label="Search preview">
      <button type="button" className={styles.utilityClose} aria-label="Close store tool" onClick={() => setUtility(null)}>?</button>
      <h2>Search</h2>
      <p>Product search is being prepared. You can browse the current test catalog.</p>
      <Link href="/shop" className={styles.underlined}>Browse test products <Arrow /></Link>
    </section>}
 </div>
}
