"use client"

import Image from "next/image"
import { useState } from "react"
import styles from "./product.module.css"

export default function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0)
  const selected = images[active]
  if (!selected) return <div className={styles.mainImage}>Product image not provided</div>
  return <div className={styles.gallery}>
    <div className={styles.galleryLayout}>
      <div className={styles.thumbnails} aria-label="Product images">{images.map((image, index) => <button key={image.url} type="button" className={styles.thumbnail} aria-label={`View image ${index + 1} of ${name}`} aria-pressed={index === active} onClick={() => setActive(index)}><Image src={image.url} alt="" fill sizes="(max-width:700px) 20vw, 120px"/></button>)}</div>
      <div className={styles.mainImage}>
        <Image src={selected.url} alt={selected.alt} fill priority={active === 0} sizes="(max-width:700px) 92vw,52vw"/>
        {images.length > 1 && <><button type="button" className={`${styles.imageArrow} ${styles.previousArrow}`} aria-label="Previous product image" onClick={() => setActive(current => (current + images.length - 1) % images.length)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" className={`${styles.imageArrow} ${styles.nextArrow}`} aria-label="Next product image" onClick={() => setActive(current => (current + 1) % images.length)}><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="m9 5 7 7-7 7"/></svg></button></>}
      </div>
    </div>
    {images.length > 1 && <div className={styles.imageNav}><span aria-live="polite">{active + 1} / {images.length}</span></div>}
    <p className={styles.imageNote}>Select a thumbnail or use the arrows to browse.</p>
  </div>
}
