"use client"

import Image from "next/image"
import Link from "next/link"
import { useCallback, useMemo, useState } from "react"
import { useCart } from "@/components/cart/cart-provider"
import type { StoreVariation } from "@/lib/woo/store-api"
import { attributeLabel, isAudienceAttribute, optionLabel } from "@/lib/woo/product-content"
import { ProductConfigurationProvider, useProductConfiguration } from "./product-configuration"
import styles from "./product.module.css"
import AddedToast from "./added-toast"

// Pairing offer driven by WooCommerce "Cross-sells" (first cross-sell = paired piece).
// Both pieces are added at their regular prices; no bundle discount is applied.
export type BundleItem = {
  productId: number
  name: string
  slug: string
  image: { url: string; alt: string } | null
  type: string
  stockStatus: string | null
  /** Simple products: price in minor units. Variable products use the selected variation price. */
  priceMinor: number | null
  variations: StoreVariation[]
}

type Props = { current: BundleItem; partner: BundleItem; currency: string }

function variationMinor(variation: StoreVariation | null) {
  if (!variation || !/^\d+$/.test(variation.prices.price) || variation.prices.currency_minor_unit !== 2) return null
  return Number(variation.prices.price)
}
function variationImage(variation: StoreVariation | null, fallback: BundleItem["image"], name: string) {
  const url = variation?.image?.sourceUrl
  return url && url.startsWith("https://") ? { url, alt: variation?.image?.altText || name } : fallback
}
function optionSummary(variation: StoreVariation | null) {
  return (variation?.attributes ?? []).filter(attribute => !isAudienceAttribute(attribute.name)).map(attribute => `${attributeLabel(attribute.name)}: ${optionLabel(attribute.value)}`).join(" · ")
}
function cartVariation(variation: StoreVariation | null) {
  return variation?.attributes.map(attribute => ({ attribute: attribute.name, value: attribute.value })) ?? []
}

export default function BundleOffer({ current, partner, currency }: Props) {
  // Current product's options come from the main purchase controls above.
  const { selectedVariation } = useProductConfiguration()
  const currentVariation = current.type === "VariableProduct" ? selectedVariation : null
  return <ProductConfigurationProvider variations={partner.variations}>
    <BundleBody current={current} currentVariation={currentVariation} partner={partner} currency={currency}/>
  </ProductConfigurationProvider>
}

function BundleBody({ current, currentVariation, partner, currency }: Props & { currentVariation: StoreVariation | null }) {
  const { options, selected, setSelected, selectedVariation } = useProductConfiguration()
  const partnerVariation = partner.type === "VariableProduct" ? selectedVariation : null
  const { loading, busy, mutate } = useCart()
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [added, setAdded] = useState("")
  const closeToast = useCallback(() => setAdded(""), [])

  const money = useMemo(() => new Intl.NumberFormat("en-US", { style: "currency", currency }), [currency])
  const currentPrice = current.type === "VariableProduct" ? variationMinor(currentVariation) : current.priceMinor
  const partnerPrice = partner.type === "VariableProduct" ? variationMinor(partnerVariation) : partner.priceMinor
  const total = currentPrice !== null && partnerPrice !== null ? currentPrice + partnerPrice : null

  const currentReady = current.type === "VariableProduct" ? !!currentVariation && currentVariation.is_in_stock && currentVariation.is_purchasable : current.stockStatus !== "OUT_OF_STOCK"
  const partnerReady = partner.type === "VariableProduct" ? !!partnerVariation && partnerVariation.is_in_stock && partnerVariation.is_purchasable : partner.stockStatus !== "OUT_OF_STOCK"
  const disabled = loading || busy || !currentReady || !partnerReady || total === null

  const optionValues = (name: string) => [...new Set(partner.variations.flatMap(variation => variation.attributes.filter(attribute => attribute.name === name).map(attribute => attribute.value)))]

  async function addBoth() {
    setMessage(""); setError(""); setAdded("")
    try {
      await mutate("add", { productId: current.productId, quantity: 1, variation: cartVariation(currentVariation) })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The set could not be added to your bag.")
      return
    }
    try {
      await mutate("add", { productId: partner.productId, quantity: 1, variation: cartVariation(partnerVariation) })
      setMessage("Both pieces have been added to your bag.")
      setAdded(`${current.name} + ${partner.name}`)
    } catch (cause) {
      setError(`${current.name} was added, but ${partner.name} could not be added${cause instanceof Error ? `: ${cause.message}` : "."}`)
    }
  }

  const currentImage = variationImage(currentVariation, current.image, current.name)
  const partnerImage = variationImage(partnerVariation, partner.image, partner.name)
  const unavailable = !currentReady ? "Choose an available option for this piece above." : !partnerReady ? (partner.type === "VariableProduct" && !partnerVariation ? "Choose an option for the paired piece." : "The paired piece is currently unavailable.") : ""

  return <section className={styles.bundle} aria-labelledby="bundle-title">
    <div className={styles.bundleHeading}>
      <span className={styles.eyebrow}>BETTER TOGETHER</span>
      <h2 id="bundle-title">Complete the pair.</h2>
      <p>Add both pieces to your bag in one step.</p>
    </div>
    <div className={styles.bundleBody}>
      <div className={styles.bundleItems}>
        <div className={styles.bundleItem}>
          <div className={styles.bundleImage}>{currentImage ? <Image src={currentImage.url} alt={currentImage.alt} fill sizes="90px"/> : <span>01</span>}</div>
          <span className={styles.bundleQuantity}>1×</span>
          <div>
            <h3>{current.name}</h3>
            {currentVariation && <p className={styles.bundleOptionText}>{optionSummary(currentVariation)}</p>}
            <p>{currentPrice !== null ? money.format(currentPrice / 100) : "Choose options above"}</p>
          </div>
        </div>
        <span className={styles.bundlePlus} aria-hidden="true">+</span>
        <div className={styles.bundleItem}>
          <div className={styles.bundleImage}>{partnerImage ? <Image src={partnerImage.url} alt={partnerImage.alt} fill sizes="90px"/> : <span>02</span>}</div>
          <span className={styles.bundleQuantity}>1×</span>
          <div>
            <h3><Link href={`/products/${encodeURIComponent(partner.slug)}`}>{partner.name}</Link></h3>
            {partner.type === "VariableProduct" && options.length > 0 && <div className={styles.bundleOptions}>{options.map(name => <label key={name}><span>{attributeLabel(name)}</span><select value={selected[name] ?? ""} onChange={event => setSelected(previous => ({ ...previous, [name]: event.target.value }))}>{!selected[name] && <option value="">Choose</option>}{optionValues(name).map(value => <option key={value} value={value}>{optionLabel(value)}</option>)}</select></label>)}</div>}
            <p>{partnerPrice !== null ? money.format(partnerPrice / 100) : partner.type === "VariableProduct" ? "Choose an option" : "Price unavailable"}</p>
          </div>
        </div>
      </div>
      <div className={styles.bundleSummary}>
        <span className={styles.eyebrow}>THE PAIRING</span>
        <h3>Made for a shared moment.</h3>
        <p>Two pieces, each with its own character — one for you, one for someone close.</p>
        <div className={styles.bundleTotal}><span>Bundle total</span><strong>{total !== null ? money.format(total / 100) : "—"}</strong></div>
        <button type="button" className={styles.bundleAdd} disabled={disabled} onClick={addBoth}>{busy ? "Adding…" : "Add both to bag"}</button>
        {unavailable && <p className={styles.bundleDisclaimer}>{unavailable}</p>}
        <p className={styles.bundleDisclaimer} role="status" aria-live="polite">{message || "Each piece is added at its regular price. No bundle discount applies."}</p>
        {error && <p className={styles.bundleError} role="alert">{error}</p>}
        <AddedToast item={added} onClose={closeToast}/>
      </div>
    </div>
  </section>
}
