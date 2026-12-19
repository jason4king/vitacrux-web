"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { installMetaPixel, trackMeta } from "@/lib/meta-pixel"

// Loads the Meta pixel once and records a PageView on every page, including
// client-side navigations.
export default function MetaPixel() {
  const pathname = usePathname()
  useEffect(() => {
    installMetaPixel()
    trackMeta("PageView")
  }, [pathname])
  return null
}
