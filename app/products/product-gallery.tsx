"use client"

import Image from "next/image"
import { useState } from "react"
import styles from "./product.module.css"

type GalleryImage = { url: string; alt: string }
export type GalleryVideo = { url: string; poster: string | null }
type Slide = { kind: "image"; url: string; alt: string } | { kind: "video"; url: string; poster: string | null }

export default function ProductGallery({ images, name, video = null }: { images: GalleryImage[]; name: string; video?: GalleryVideo | null }) {
  const slides: Slide[] = images.map(image => ({ kind: "image", ...image }))
  // The product video sits second, after the main photo, which stays the lead image for search and sharing.
  if (video) slides.splice(Math.min(1, slides.length), 0, { kind: "video", url: video.url, poster: video.poster ?? images[0]?.url ?? null })
  const [active, setActive] = useState(0)
  const selected = slides[active]
  if (!selected) return <div className={styles.mainImage}>Product image not provided</div>
  return <div className={styles.gallery}>
    <div className={styles.galleryLayout}>
      <div className={styles.thumbnails} aria-label="Product images and video">{slides.map((slide, index) => <button key={`${slide.kind}-${slide.url}`} type="button" className={styles.thumbnail} aria-label={slide.kind === "video" ? `Play the video of ${name}` : `View image ${index + 1} of ${name}`} aria-pressed={index === active} onClick={() => setActive(index)}>
        {slide.kind === "video"
          ? <>{slide.poster && <Image src={slide.poster} alt="" fill sizes="(max-width:700px) 20vw, 120px"/>}<span className={styles.playBadge} aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></>
          : <Image src={slide.url} alt="" fill sizes="(max-width:700px) 20vw, 120px"/>}
      </button>)}</div>
      <div className={styles.mainImage}>
        {selected.kind === "video"
          // Muted and not autoplayed: nothing downloads until the shopper presses play.
          ? <video key={selected.url} className={styles.mainVideo} src={selected.url} poster={selected.poster ?? undefined} controls muted playsInline preload="none" aria-label={`Video of ${name}`}/>
          : <Image src={selected.url} alt={selected.alt} fill priority={active === 0} sizes="(max-width:700px) 92vw,52vw"/>}
        {slides.length > 1 && <><button type="button" className={`${styles.imageArrow} ${styles.previousArrow}`} aria-label="Previous product image" onClick={() => setActive(current => (current + slides.length - 1) % slides.length)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" className={`${styles.imageArrow} ${styles.nextArrow}`} aria-label="Next product image" onClick={() => setActive(current => (current + 1) % slides.length)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m9 5 7 7-7 7"/></svg></button></>}
      </div>
    </div>
    {slides.length > 1 && <div className={styles.imageNav}><span aria-live="polite">{active + 1} / {slides.length}</span></div>}
    <p className={styles.imageNote}>Select a thumbnail or use the arrows to browse.</p>
  </div>
}
