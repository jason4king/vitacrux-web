"use client"

import { useState } from "react"
import Image from "next/image"
import styles from "./product-list-image.module.css"

export default function ProductListImage({ src, secondarySrc, alt, sizes, eager = false }: { src: string; secondarySrc?: string | null; alt: string; sizes: string; eager?: boolean }) {
  const [requested, setRequested] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const showSecondary = hovered && loaded && !failed
  return <span className={styles.frame} onMouseEnter={() => {
    if (!secondarySrc || secondarySrc === src || !window.matchMedia("(hover: hover)").matches) return
    setRequested(true)
    setHovered(true)
  }} onMouseLeave={() => setHovered(false)}>
    <Image src={src} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"}/>
    {requested && secondarySrc && !failed && <Image src={secondarySrc} alt="" aria-hidden="true" fill sizes={sizes} loading="eager" className={styles.secondary} style={{ opacity: showSecondary ? 1 : 0 }} onLoad={() => setLoaded(true)} onError={() => setFailed(true)}/>}
  </span>
}
