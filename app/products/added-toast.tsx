"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import styles from "./product.module.css"

/**
 * "Added to your bag!" bar that slides up from the bottom of the screen while `item` is set and
 * slides away after 3 seconds. Rendered into <body> so product-panel styles never reach it.
 */
export default function AddedToast({ item, onClose }: { item: string; onClose: () => void }) {
  const [mounted, setMounted] = useState(false)
  // Keep the last item name while the bar slides out.
  const [shown, setShown] = useState("")
  useEffect(() => setMounted(true), [])
  useEffect(() => { if (item) setShown(item) }, [item])
  useEffect(() => {
    if (!item) return
    const timer = window.setTimeout(onClose, 3000)
    return () => window.clearTimeout(timer)
  }, [item, onClose])

  if (!mounted) return null
  return createPortal(<div className={styles.addedToast} role="status" aria-live="polite" data-open={item ? "true" : undefined}>
    <span className={styles.addedToastIcon} aria-hidden="true">✓</span>
    <span className={styles.addedToastText}><strong>Added to your bag!</strong>{shown && <span>{shown}</span>}</span>
    <Link href="/cart" className={styles.addedToastLink}>View bag</Link>
    <button type="button" className={styles.addedToastClose} aria-label="Close" onClick={onClose}>×</button>
  </div>, document.body)
}
