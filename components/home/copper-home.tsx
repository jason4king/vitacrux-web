"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import styles from "./copper-home.module.css"
import SiteHeader from "./site-header"
import ProductListImage from "@/components/product-list-image"
import type { HomeBestSellerTab, HomeProduct, HomeProducts, HomeProductStyle } from "@/lib/woo/home-products"

type CollectionFilter = HomeProductStyle | "faith" | "hematite" | null
const styleTabs: { label: string; style: CollectionFilter }[] = [
  { label: "All styles", style: null },
  { label: "Link bracelets", style: "link" },
  { label: "Cuff bracelets", style: "cuff" },
  { label: "Magnetic hematite", style: "hematite" },
  { label: "Faith Collection", style: "faith" },
]
function matchesFilter(item: HomeProduct, filter: CollectionFilter) {
  if (filter === "faith") return item.faith
  if (filter === "hematite") return item.hematite
  if (filter === null) return item.bracelet || item.hematite
  return item.bracelet && item.style === filter
}
const collectionLimit = 6
const bestSellerTabCopy: Record<HomeBestSellerTab, { label: string; link: string; href: string }> = {
  men: { label: "MEN'S COPPER BRACELETS", link: "Shop copper bracelets for men", href: "/collections/men" },
  women: { label: "WOMEN'S COPPER BRACELETS", link: "Shop copper bracelets for women", href: "/collections/women" },
  rosaries: { label: "ROSARIES", link: "Shop all rosaries", href: "/collections/rosaries" },
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h16m-6-6 6 6-6 6"} /></svg>
}
function DetailIcon({ kind }: { kind: "copper" | "magnet" | "fit" }) {
  return <svg aria-hidden="true" viewBox="0 0 44 44" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.2">
    {kind === "copper" ? <><circle cx="22" cy="22" r="16"/><circle cx="22" cy="22" r="11"/><path d="m13 31 18-18"/></> : kind === "magnet" ? <><path d="M10 10v15a12 12 0 0 0 24 0V10h-8v15a4 4 0 0 1-8 0V10z"/><path d="M10 17h8m8 0h8"/></> : <><path d="M8 15h28v15H8zM14 15v7m6-7v4m6-4v7m6-7v4"/><path d="m11 10 3-3m16 30 3-3"/></>}
  </svg>
}

export default function CopperHome({ products }: { products: HomeProducts | null }) {
  const bestSellers = products?.bestSellers ?? null
  const spotlight = products?.spotlight ?? null
  // The rosaries tab only appears when at least one rosary is in stock.
  const bestSellerTabs = (["men", "women", "rosaries"] as const).filter(tab => tab !== "rosaries" || !!bestSellers?.rosaries.length)
  const [bestSellerTab, setBestSellerTab] = useState<HomeBestSellerTab>("men")
  const [filter, setFilter] = useState<CollectionFilter>(null)
  const collection = products?.collection ?? []
  const tabs = styleTabs.filter(tab => tab.style === null || collection.some(item => matchesFilter(item, tab.style)))
  const visible = collection.filter(item => matchesFilter(item, filter)).slice(0, collectionLimit)
  return <main className={styles.root} id="top">
    <a href="#collection" className={styles.skip}>Skip to collection</a>
    <SiteHeader/>

    <section className={styles.hero} aria-labelledby="hero-title">
      <Image src="/woo-home/copper-editorial.webp" alt="Pure copper magnetic link bracelet and copper cuff on warm stone" fill priority fetchPriority="high" sizes="100vw" className={styles.heroImage} />
      <div className={styles.heroShade} />
      <div className={styles.heroContent}><h1 id="hero-title" className={styles.eyebrow}>Copper magnetic bracelets for men &amp; women</h1><p className={styles.heroTitle}>Pure copper.<br/><em>Real character.</em></p><p className={styles.heroCopy}>Classic link bracelets and open copper cuffs,<br className={styles.desktopBreak}/> made in solid copper to wear every day.</p><a href="#collection" className={styles.primary}>Shop bracelets <Arrow /></a><a href="#copper" className={styles.textLink}>Get to know copper <span aria-hidden="true">↓</span></a></div>
      <div className={styles.heroFoot}><span>WARM BY NATURE. DISTINCTLY YOURS.</span><span>01 / THE EVERYDAY EDIT</span></div>
    </section>

    <div className={styles.values}><span><i>01</i> Warm copper character</span><span><i>02</i> Magnetic details</span><span><i>03</i> Considered everyday style</span></div>

    <section className={styles.bestSellers} aria-labelledby="bestsellers-title">
      <p className={styles.eyebrow}>THE COPPER EDIT</p>
      <h2 id="bestsellers-title">Best Sellers</h2>
      <div className={styles.bestSellerTabs} role="tablist" aria-label="Explore best sellers">
        {bestSellerTabs.map(tab => <button key={tab} id={`bestseller-tab-${tab}`} type="button" role="tab" aria-selected={bestSellerTab === tab} aria-controls={`bestseller-panel-${tab}`} onClick={() => setBestSellerTab(tab)}>{bestSellerTabCopy[tab].label}</button>)}
      </div>
      {bestSellerTabs.map(tab => <div key={tab} id={`bestseller-panel-${tab}`} role="tabpanel" aria-labelledby={`bestseller-tab-${tab}`} hidden={bestSellerTab !== tab}>
        {bestSellers?.[tab].length ? <div className={styles.bestSellerGrid}>{bestSellers[tab].map((item, index) => <article key={item.id} className={styles.bestSellerCard}>
          <Link href={`/products/${item.slug}`} className={styles.productImage}>{item.image ? <ProductListImage eager={tab === "men" && index === 0} src={item.image} secondarySrc={item.secondaryImage} alt={item.alt} sizes="(max-width:640px) 90vw,30vw"/> : <span className={styles.bestSellerFallback}>V</span>}<span className={styles.bestSellerExplore}>View details <Arrow /></span></Link>
          <p className={styles.bestSellerMaterial}>{item.type.toUpperCase()}</p><h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3>
          <p className={styles.bestSellerPrice}>{item.price.from && <small>From </small>}<strong>{item.price.current}</strong>{item.price.original && <del>{item.price.original}</del>}</p>
        </article>)}</div> : <p className={styles.bestSellerEmpty}>{bestSellers ? "New pieces are on their way." : "Our best sellers are temporarily unavailable. Please try again shortly."}</p>}
        <Link href={bestSellerTabCopy[tab].href} className={styles.bestSellerAll}>{bestSellerTabCopy[tab].link} <Arrow /></Link>
      </div>)}
    </section>

    {spotlight && <section className={styles.spotlight} aria-labelledby="spotlight-title">
      <Link href={`/products/${spotlight.slug}`} className={`${styles.productImage} ${styles.spotlightImage}`} tabIndex={-1} aria-hidden="true">{spotlight.image ? <ProductListImage src={spotlight.image} secondarySrc={spotlight.secondaryImage} alt="" sizes="(max-width:800px) 90vw,45vw"/> : <span className={styles.bestSellerFallback}>V</span>}</Link>
      <div className={styles.spotlightContent}>
        <p className={styles.eyebrow}>{spotlight.eyebrow}</p>
        <h2 id="spotlight-title">{spotlight.title}</h2>
        <p className={styles.spotlightCopy}>{spotlight.copy}</p>
        <p className={styles.bestSellerPrice}>{spotlight.price.from && <small>From </small>}<strong>{spotlight.price.current}</strong>{spotlight.price.original && <del>{spotlight.price.original}</del>}</p>
        <Link href={`/products/${spotlight.slug}`} className={styles.primary}>{spotlight.cta} <Arrow /></Link>
      </div>
    </section>}

    <section id="collection" className={styles.collection} aria-labelledby="collection-title">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>SHOP COPPER BRACELETS BY STYLE</p><h2 id="collection-title">A connection that<br/><em>looks like you.</em></h2></div><p>Copper link bracelets, open copper cuffs, cross bracelets and rosaries.<br/>Clean lines, rich texture and that unmistakable copper glow.</p></div>
      {collection.length > 0 ? <>
        <div className={styles.tabs} role="group" aria-label="Filter bracelet styles">{tabs.map(tab => <button key={tab.label} type="button" aria-pressed={tab.style === filter} onClick={() => setFilter(tab.style)} className={tab.style === filter ? styles.activeTab : ""}>{tab.label}</button>)}</div>
        <div className={styles.products} aria-live="polite">{visible.map((item, index) => <CollectionCard key={item.id} item={item} index={index} />)}</div>
      </> : <p className={styles.collectionEmpty}>{products ? "New pieces are on their way." : "Our collection is temporarily unavailable. Please try again shortly."}</p>}
      {filter === "faith" ? <Link href="/collections/faith-collection" className={styles.collectionAll}>Shop the Faith Collection <Arrow /></Link> : filter === "hematite" ? <Link href="/collections/magnetic-hematite-bracelets" className={styles.collectionAll}>Shop magnetic hematite bracelets <Arrow /></Link> : <Link href="/collections" className={styles.collectionAll}>Shop all collections <Arrow /></Link>}
    </section>

    <section id="copper" className={styles.story} aria-labelledby="copper-title"><div className={styles.storyPhoto} role="img" aria-label="A copper bracelet worn with natural linen"><span>THE BEAUTY IS IN THE EVERYDAY.</span></div><div className={styles.storyContent}><p className={styles.eyebrow}>MORE THAN A FINISH</p><h2 id="copper-title">A metal with<br/><em>a little more soul.</em></h2><p>Copper brings warmth to the things we wear. Its rich color and evolving patina make it a material with character — and a natural starting point for Vitacrux.</p><p>Our focus is simple: pure copper magnetic bracelets for men and women — solid copper links and cuffs with magnets set into the design, thoughtful details, and style that feels at home in your day.</p><a href="#details" className={styles.underlined}>Discover the details <Arrow /></a></div></section>

    <section id="details" className={styles.details}><p className={styles.eyebrow}>LOOK A LITTLE CLOSER</p><h2>Good style is <em>in the details.</em></h2><div className={styles.detailGrid}>
      <article><DetailIcon kind="copper"/><h3>Copper, front and center.</h3><p>Warm tones and an expressive surface. Learn about the material and finish of each piece before choosing.</p></article>
      <article><DetailIcon kind="magnet"/><h3>A magnetic point of view.</h3><p>See the inside as well as the outside. Check each product page for its magnetic details and specifications.</p></article>
      <article><DetailIcon kind="fit"/><h3>The right fit matters.</h3><p>Look for wearable length, wrist-fit guidance and adjustment details, with measurements in inches and millimeters.</p></article>
    </div></section>

    <section className={styles.statement}><p>ROOTED IN COPPER.</p><h2>Wear a little warmth.<br/><em>Make it part of your day.</em></h2><a href="#collection">Find your style <Arrow /></a></section>

    <section id="guide" className={styles.guide}><div><p className={styles.eyebrow}>A LITTLE GUIDANCE GOES A LONG WAY</p><h2>Know your piece.<br/><em>Enjoy it longer.</em></h2><p>The details that help you choose and care for copper.</p></div><div className={styles.faq}>
      <details><summary>Are Vitacrux copper bracelets pure copper?<span>＋</span></summary><p>Yes. The body of every Vitacrux copper bracelet is pure copper. Magnets, crystals and other accents are set into the copper, and each product page lists the details of that piece.</p></details>
      <details><summary>What’s the difference between a link bracelet and an open cuff?<span>＋</span></summary><p>A link bracelet is made of connected copper links, often with a magnet set into each link, and is sized by adding or removing links. An open cuff is a single copper band with an opening at the back, so it slips on from the side and can be gently adjusted to your wrist.</p></details>
      <details><summary>How do I choose a bracelet size?<span>＋</span></summary><p>Measure your wrist and compare it with the specific product’s fit guide. Wearable bracelet length and wrist circumference are different measurements. Check whether the piece uses removable links or an open cuff before adjusting it.</p></details>
      <details><summary>Will copper change color?<span>＋</span></summary><p>Copper can develop a darker patina with wear. Follow the care directions supplied with the actual piece, and confirm any coating or finish before using a polishing product.</p></details>
      <details><summary>What should I check before ordering?<span>＋</span></summary><p>Review the material, dimensions, magnetic details, adjustment method and current shipping and return terms on the product page.</p></details>
      <details><summary>Where can I find more answers?<span>＋</span></summary><p>Visit our <Link href="/pages/faq">FAQ page</Link> for shipping, returns and product questions.</p></details>
    </div></section>
  </main>
}

function CollectionCard({ item, index }: { item: HomeProduct; index: number }) {
  return <article className={styles.product}>
    <Link href={`/products/${item.slug}`} className={styles.productImage}>{item.image ? <ProductListImage src={item.image} secondarySrc={item.secondaryImage} alt={item.alt} sizes="(max-width:360px) 90vw,(max-width:640px) 46vw,30vw"/> : <span className={styles.bestSellerFallback}>V</span>}<span className={styles.productIndex}>{String(index + 1).padStart(2, "0")}</span><span className={styles.quickView}>View details <Arrow /></span></Link>
    <div className={styles.productInfo}><div><p>{item.type}</p><h3><Link href={`/products/${item.slug}`}>{item.name}</Link></h3><p className={styles.productPrice}>{item.price.from && <small>From </small>}<strong>{item.price.current}</strong>{item.price.original && <del>{item.price.original}</del>}</p></div></div>
  </article>
}
