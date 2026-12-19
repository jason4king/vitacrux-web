"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import styles from "./copper-home.module.css"

const slideCount = 2
const interval = 7000

function Arrow() {
  return <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 12h16m-6-6 6 6-6 6" /></svg>
}

// Slide 1 is the copper bracelet hero (it holds the page's h1); slide 2 promotes the
// Saint Michael rosary with a real product photo. Slides rotate every 7 seconds,
// pause on hover or keyboard focus and when the visitor presses pause, and never
// rotate on their own for visitors who prefer reduced motion.
export default function HeroCarousel() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(true)
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  const rotating = !paused && !hovered && !reducedMotion
  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => setActive(index => (index + 1) % slideCount), interval)
    return () => window.clearTimeout(timer)
  }, [rotating, active])
  const slideProps = (index: number) => ({ "aria-roledescription": "slide", "aria-label": `${index + 1} of ${slideCount}`, "aria-hidden": active !== index, inert: active !== index, "data-active": active === index })

  return <section className={styles.heroCarousel} aria-roledescription="carousel" aria-label="Featured" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setHovered(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false) }}>
    <div className={styles.hero} {...slideProps(0)}>
      <Image src="/woo-home/copper-editorial.webp" alt="Pure copper magnetic link bracelet and copper cuff on warm stone" fill priority fetchPriority="high" sizes="100vw" className={styles.heroImage} />
      <div className={styles.heroShade} />
      <div className={styles.heroContent}><h1 id="hero-title" className={styles.eyebrow}>Copper magnetic bracelets for men &amp; women</h1><p className={styles.heroTitle}>Pure copper.<br/><em>Real character.</em></p><p className={styles.heroCopy}>Classic link bracelets and open copper cuffs,<br className={styles.desktopBreak}/> made in solid copper to wear every day.</p><a href="#collection" className={styles.primary}>Shop bracelets <Arrow /></a><a href="#copper" className={styles.textLink}>Get to know copper <span aria-hidden="true">↓</span></a></div>
      <div className={styles.heroFoot}><span>WARM BY NATURE. DISTINCTLY YOURS.</span><span>01 / THE EVERYDAY EDIT</span></div>
    </div>

    <div className={`${styles.hero} ${styles.rosaryHero}`} {...slideProps(1)}>
      <div className={styles.rosaryHeroPhoto}><Image src="/woo-home/saint-michael-rosary.webp" alt="Hands holding the Saint Michael paracord rosary in prayer" fill sizes="(max-width:640px) 100vw,55vw" className={styles.heroImage} /></div>
      <div className={styles.heroShade} />
      <div className={styles.heroContent}><p className={styles.eyebrow}>The Faith Collection</p><p className={styles.heroTitle}>Saint Michael Rosary.<br/><em>Strength in every bead.</em></p><p className={styles.heroCopy}>Rugged paracord and stainless steel prayer beads<br className={styles.desktopBreak}/> with a silver cross, made to wear every day.</p><Link href="/products/saint-michael-paracord-rosary-necklace-catholic-prayer-beads-with-silver-cross-pendant" className={styles.primary}>Shop the rosary <Arrow /></Link><Link href="/collections/rosaries" className={styles.textLink}>All rosaries <span aria-hidden="true">→</span></Link></div>
      <div className={styles.heroFoot}><span>FAITH YOU CAN HOLD.</span><span>02 / THE FAITH EDIT</span></div>
    </div>

    <div className={styles.heroControls}>
      {Array.from({ length: slideCount }, (_, index) => <button key={index} type="button" aria-label={`Show slide ${index + 1}`} aria-current={active === index} onClick={() => setActive(index)}><span /></button>)}
      <button type="button" className={styles.heroPause} aria-label={paused ? "Play slideshow" : "Pause slideshow"} onClick={() => setPaused(value => !value)}>{paused ? <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg> : <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M2 1h3v10H2zM7 1h3v10H7z" fill="currentColor"/></svg>}</button>
    </div>
  </section>
}
