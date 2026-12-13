"use client"

import Link from "next/link"
import { useState } from "react"
import type { Collection } from "@/lib/woo/collections"
import styles from "./collections.module.css"

type Category = Pick<Collection, "slug" | "name" | "parent" | "productCount" | "productCountMore">
function countLabel(category: Category) {
  if (typeof category.productCount !== "number") return null
  return `${category.productCount}${category.productCountMore ? "+" : ""}`
}
export default function CategoryTree({ categories, selected }: { categories: Category[]; selected: string }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  function branch(category: Category) {
    const children = categories.filter(item => item.parent?.node.slug === category.slug)
    const isOpen = expanded[category.slug] ?? true
    const count = countLabel(category)
    return <li key={category.slug}><div className={styles.treeRow}><Link href={`/collections?category=${encodeURIComponent(category.slug)}`} scroll={false} aria-current={selected === category.slug ? "page" : undefined}>{category.name}{count && <span className={styles.srOnly}> ({count} products)</span>}</Link>{count && <span className={styles.treeCount} aria-hidden="true">{count}</span>}{children.length === 0 && <span className={styles.treeToggleSpacer} aria-hidden="true"/>}{children.length > 0 && <button type="button" aria-label={`${isOpen ? "Collapse" : "Expand"} ${category.name}`} aria-expanded={isOpen} aria-controls={`children-${category.slug}`} onClick={() => setExpanded(previous => ({ ...previous, [category.slug]: !isOpen }))}>{isOpen ? "−" : "+"}</button>}</div>{children.length > 0 && <ul id={`children-${category.slug}`} hidden={!isOpen}>{children.map(branch)}</ul>}</li>
  }
  const content = <nav aria-label="Product categories"><Link href="/collections" scroll={false} className={styles.allProducts} aria-current={selected === "all" ? "page" : undefined}>All products</Link><ul className={styles.treeList}>{categories.filter(item => !item.parent || !categories.some(parent => parent.slug === item.parent?.node.slug)).map(branch)}</ul></nav>
  return <aside className={styles.sidebar}><div className={styles.desktopTree}><h2>Collections</h2>{content}</div><details className={styles.mobileTree}><summary>Browse collections</summary>{content}</details></aside>
}
