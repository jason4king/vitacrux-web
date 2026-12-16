"use client"

import { useEffect } from "react"
import Link from "next/link"
import styles from "./product.module.css"

/** "Added to your bag!" confirmation. Shows while `item` is set and closes itself after 6 seconds. */
export default function AddedToast({ item, onClose }: { item: string; onClose: () => void }) {
  useEffect(() => {
    if (!item) return
    const timer = window.setTimeout(onClose, 6000)
    return () => window.clearTimeout(timer)
  }, [item, onClose])

  return <div className={styles.addedToast} role="status" aria-live="polite" data-open={item ? "true" : undefined}>
    {item && <><span className={styles.addedToastIcon} aria-hidden="true">✓</span><p><strong>Added to your bag!</strong><span>{item}</span></p><Link href="/cart">View bag</Link><button type="button" aria-label="Close" onClick={onClose}>×</button></>}
  </div>
}
