"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import styles from "./copper-home.module.css"
import SiteHeader from "./site-header"

const collection = [
  { id: "link", name: "The Essential Link", type: "Link bracelets", crop: "0% 0%", note: "A considered classic", description: "A sculptural link silhouette with a warm copper finish. An inside view gives the magnetic details their own moment. Final dimensions, magnet specifications and fit will be listed with the actual product." },
  { id: "cuff", name: "The Copper Cuff", type: "Open cuffs", crop: "100% 0%", note: "Quietly distinctive", description: "A clean, open silhouette that lets the character of copper lead. Product-specific sizing and adjustment guidance will be provided before purchase." },
  { id: "twist", name: "The Twisted Cuff", type: "Open cuffs", crop: "0% 100%", note: "Texture with character", description: "A tactile twisted profile, imagined in warm copper. This is a style concept; actual construction, sizing and magnetic features must be confirmed for the finished product." },
]

type StyleConcept = typeof collection[number]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={diagonal ? "M5 19 19 5M5 5h14v14" : "M4 12h16m-6-6 6 6-6 6"} /></svg>
}
function DetailIcon({ kind }: { kind: "copper" | "magnet" | "fit" }) {
  return <svg aria-hidden="true" viewBox="0 0 44 44" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.2">
    {kind === "copper" ? <><circle cx="22" cy="22" r="16"/><circle cx="22" cy="22" r="11"/><path d="m13 31 18-18"/></> : kind === "magnet" ? <><path d="M10 10v15a12 12 0 0 0 24 0V10h-8v15a4 4 0 0 1-8 0V10z"/><path d="M10 17h8m8 0h8"/></> : <><path d="M8 15h28v15H8zM14 15v7m6-7v4m6-4v7m6-7v4"/><path d="m11 10 3-3m16 30 3-3"/></>}
  </svg>
}

export default function CopperHome() {
  const [bestSellerTab, setBestSellerTab] = useState<"men" | "women">("men")
  const [filter, setFilter] = useState("All styles")
  const [selected, setSelected] = useState<StyleConcept | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const visible = collection.filter(item => filter === "All styles" || item.type === filter)
  function open(item: StyleConcept) { setSelected(item); dialog.current?.showModal() }

  return <main data-woo-home-preview className={styles.root} id="top">
    <a href="#collection" className={styles.skip}>Skip to collection</a>
    <SiteHeader/>

    <section className={styles.hero} aria-labelledby="hero-title">
      <Image src="/woo-home/copper-editorial.png" alt="Concept still life of copper link and cuff bracelets on warm stone" fill priority sizes="100vw" className={styles.heroImage} />
      <div className={styles.heroShade} />
      <div className={styles.heroContent}><p className={styles.eyebrow}>THE COPPER COLLECTION</p><h1 id="hero-title">Pure copper.<br/><em>Real character.</em></h1><p className={styles.heroCopy}>Magnetic jewelry with a warmer point of view.<br className={styles.desktopBreak}/> Discover copper pieces for your everyday rhythm.</p><a href="#collection" className={styles.primary}>Explore the collection <Arrow /></a><a href="#copper" className={styles.textLink}>Get to know copper <span>↗</span></a></div>
      <div className={styles.heroFoot}><span>WARM BY NATURE. DISTINCTLY YOURS.</span><span>01 / THE EVERYDAY EDIT</span></div>
    </section>

    <div className={styles.values}><span><i>01</i> Warm copper character</span><span><i>02</i> Magnetic details</span><span><i>03</i> Considered everyday style</span></div>

    <section className={styles.bestSellers} aria-labelledby="bestsellers-title">
      <p className={styles.eyebrow}>THE COPPER EDIT</p>
      <h2 id="bestsellers-title">Best Sellers</h2>
      <div className={styles.bestSellerTabs} role="tablist" aria-label="Explore bracelet collections">
        {(["men", "women"] as const).map(tab => <button key={tab} id={`bestseller-tab-${tab}`} type="button" role="tab" aria-selected={bestSellerTab === tab} aria-controls={`bestseller-panel-${tab}`} onClick={() => setBestSellerTab(tab)}>{tab === "men" ? "MEN'S BRACELETS" : "WOMEN'S BRACELETS"}</button>)}
      </div>
      {(["men", "women"] as const).map(tab => <div key={tab} id={`bestseller-panel-${tab}`} role="tabpanel" aria-labelledby={`bestseller-tab-${tab}`} hidden={bestSellerTab !== tab}>
        <div className={styles.bestSellerGrid}>{(tab === "men" ? collection : [collection[1], collection[2], collection[0]]).map(item => <article key={item.id} className={styles.bestSellerCard}>
          <button type="button" className={styles.productImage} onClick={() => open(item)} aria-label={`Preview ${item.name}`}><span className={styles.conceptPhoto} style={{ backgroundPosition: item.crop }}/><span className={styles.bestSellerBadge}>STYLE PREVIEW</span><span className={styles.bestSellerExplore}>View details <Arrow /></span></button>
          <p className={styles.bestSellerMaterial}>COPPER COLLECTION CONCEPT</p><h3><button type="button" onClick={() => open(item)}>{item.name}</button></h3>
          <p className={styles.bestSellerNote}>{item.note}</p>
        </article>)}</div>
        <Link href={`/collections/${tab}`} className={styles.bestSellerAll}>Explore {tab === "men" ? "men's" : "women's"} collection <Arrow /></Link>
      </div>)}
      <p className={styles.bestSellerDisclosure}>Design preview: the same concept styles appear in both tabs. Actual products, audience assignments and sales rankings are not yet connected.</p>
    </section>

    <section id="collection" className={styles.collection} aria-labelledby="collection-title">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>FIND YOUR EVERYDAY PIECE</p><h2 id="collection-title">A connection that<br/><em>looks like you.</em></h2></div><p>Clean lines. Rich texture. That unmistakable copper glow.<br/>Explore the silhouettes shaping our collection.</p></div>
      <div className={styles.tabs} role="group" aria-label="Filter concept styles">{["All styles", "Link bracelets", "Open cuffs"].map(tab => <button key={tab} type="button" aria-pressed={tab === filter} onClick={() => setFilter(tab)} className={tab === filter ? styles.activeTab : ""}>{tab}</button>)}<span>COLLECTION CONCEPTS</span></div>
      <div className={styles.products} aria-live="polite">{visible.map(item => <article key={item.id} className={styles.product}>
        <button type="button" className={styles.productImage} onClick={() => open(item)} aria-label={`View ${item.name} style concept`}><span className={styles.conceptPhoto} style={{ backgroundPosition: item.crop }} /><span className={styles.productIndex}>0{collection.indexOf(item) + 1}</span><span className={styles.quickView}>Explore style <Arrow /></span></button>
        <div className={styles.productInfo}><div><p>{item.note}</p><h3><button type="button" onClick={() => open(item)}>{item.name}</button></h3></div><button type="button" onClick={() => open(item)} aria-label={`Open ${item.name}`}><Arrow diagonal /></button></div>
      </article>)}</div>
      <p className={styles.conceptNote}>Style studies shown with concept imagery. Final products, specifications and availability will be confirmed.</p>
    </section>

    <section id="copper" className={styles.story} aria-labelledby="copper-title"><div className={styles.storyPhoto} role="img" aria-label="Concept image of a copper bracelet worn with natural linen"><span>THE BEAUTY IS IN THE EVERYDAY.</span></div><div className={styles.storyContent}><p className={styles.eyebrow}>MORE THAN A FINISH</p><h2 id="copper-title">A metal with<br/><em>a little more soul.</em></h2><p>Copper brings warmth to the things we wear. Its rich color and evolving patina make it a material with character — and a natural starting point for Vitacrux.</p><p>Our focus is simple: pure copper magnetic jewelry, thoughtful details, and style that feels at home in your day.</p><a href="#details" className={styles.underlined}>Discover the details <Arrow /></a></div></section>

    <section id="details" className={styles.details}><p className={styles.eyebrow}>LOOK A LITTLE CLOSER</p><h2>Good style is <em>in the details.</em></h2><div className={styles.detailGrid}>
      <article><DetailIcon kind="copper"/><h3>Copper, front and center.</h3><p>Warm tones and an expressive surface. Learn about the material and finish of each piece before choosing.</p></article>
      <article><DetailIcon kind="magnet"/><h3>A magnetic point of view.</h3><p>See the inside as well as the outside. Product pages will clearly identify magnetic components and verified specifications.</p></article>
      <article><DetailIcon kind="fit"/><h3>The right fit matters.</h3><p>Look for wearable length, wrist-fit guidance and adjustment details, with measurements in inches and millimeters.</p></article>
    </div></section>

    <section className={styles.statement}><p>ROOTED IN COPPER.</p><h2>Wear a little warmth.<br/><em>Make it part of your day.</em></h2><a href="#collection">Find your style <Arrow /></a></section>

    <section id="guide" className={styles.guide}><div><p className={styles.eyebrow}>A LITTLE GUIDANCE GOES A LONG WAY</p><h2>Know your piece.<br/><em>Enjoy it longer.</em></h2><p>The details that help you choose and care for copper.</p></div><div className={styles.faq}>
      <details><summary>How do I choose a bracelet size?<span>＋</span></summary><p>Measure your wrist and compare it with the specific product’s fit guide. Wearable bracelet length and wrist circumference are different measurements. Check whether the piece uses removable links or an open cuff before adjusting it.</p></details>
      <details><summary>Will copper change color?<span>＋</span></summary><p>Copper can develop a darker patina with wear. Follow the care directions supplied with the actual piece, and confirm any coating or finish before using a polishing product.</p></details>
      <details><summary>What should I check before ordering?<span>＋</span></summary><p>Review the material, dimensions, magnetic details, adjustment method and current shipping and return terms on the product page. Those details will be published when the collection is available.</p></details>
      <details><summary>Where can I see the current test product?<span>＋</span></summary><p>This homepage is a design concept. The separate <Link href="/shop">local WooCommerce product preview</Link> shows the current backend data and linked R2 images.</p></details>
    </div></section>

    

    <dialog ref={dialog} className={styles.dialog} aria-labelledby="style-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <button type="button" className={styles.close} aria-label="Close style preview" onClick={() => dialog.current?.close()}>×</button>
      {selected && <div className={styles.dialogGrid}><div className={styles.dialogPhoto} role="img" aria-label={`${selected.name} concept`} style={{ backgroundPosition: selected.crop }}/><div className={styles.dialogCopy}><p className={styles.eyebrow}>COLLECTION CONCEPT</p><h2 id="style-title">{selected.name}</h2><p>{selected.description}</p><p className={styles.modalNote}>Concept image. This is not a purchasable SKU.</p><Link href="/shop" className={styles.underlined}>View current test products <Arrow /></Link></div></div>}
    </dialog>
  </main>
}
