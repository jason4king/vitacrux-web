"use client"

import Image from "next/image"
import { useCallback, useEffect, useState } from "react"
import AddedToast from "./added-toast"
import { useCart } from "@/components/cart/cart-provider"
import type { StoreVariation } from "@/lib/woo/store-api"
import { attributeLabel, optionLabel } from "@/lib/woo/product-content"
import { useProductConfiguration } from "./product-configuration"
import styles from "./product.module.css"
import { metaContentId, trackMeta } from "@/lib/meta-pixel"

function publicImage(url: string | null | undefined) {
  if (!url) return null
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" && !parsed.username && !parsed.password && !parsed.search && !parsed.hash ? parsed.href : null
  } catch { return null }
}

type Props = { productId: number; name: string; sku: string | null; type: string; stockStatus: string | null; variations: StoreVariation[]; showSizingTool: boolean; price: number | null }

function variationPrice(variation: StoreVariation | null) {
  const minor = variation?.prices.currency_minor_unit ?? 2
  const value = variation && /^\d+$/.test(variation.prices.price) ? Number(variation.prices.price) / 10 ** minor : NaN
  return Number.isFinite(value) ? value : null
}

export default function ProductPurchase({ productId, name, sku, type, stockStatus, variations, showSizingTool, price }: Props) {
  const { loading, busy, mutate } = useCart()
  const { options, selected, setSelected, selectedVariation: configuredVariation } = useProductConfiguration()
  const variable = type === "VariableProduct"
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState("")
  const closeToast = useCallback(() => setMessage(""), [])
  const [error, setError] = useState("")
  const selectedVariation = variable ? configuredVariation : null
  const soldOut = stockStatus === "OUT_OF_STOCK" || (selectedVariation !== null && (!selectedVariation.is_in_stock || !selectedVariation.is_purchasable))
  const available = !variable || !!selectedVariation
  const disabled = loading || busy || soldOut || !available || (variable && variations.length === 0)

  useEffect(() => {
    trackMeta("ViewContent", { content_ids: [metaContentId(productId)], content_type: variable ? "product_group" : "product", content_name: name, ...(price !== null ? { value: price, currency: "USD" } : {}) })
  }, [productId, variable, name, price])

  async function addToCart() {
    setMessage(""); setError("")
    try {
      await mutate("add", { productId, quantity, variation: selectedVariation?.attributes.map(attribute => ({ attribute: attribute.name, value: attribute.value })) ?? [] })
      const unit = variable ? variationPrice(selectedVariation) : price
      trackMeta("AddToCart", { content_ids: [metaContentId(selectedVariation?.id ?? productId)], content_type: "product", content_name: name, contents: [{ id: metaContentId(selectedVariation?.id ?? productId), quantity }], ...(unit !== null ? { value: Math.round(unit * quantity * 100) / 100, currency: "USD" } : {}) })
      setMessage(quantity > 1 ? `${name} × ${quantity}` : name)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "This item could not be added to your bag.")
    }
  }

  return <div className={styles.purchase}>
    {variable && options.map(option => {
      const values = Array.from(new Set(variations.flatMap(variation => variation.attributes.filter(attribute => attribute.name === option).map(attribute => attribute.value))))
      return <fieldset className={styles.optionField} key={option}><legend>{attributeLabel(option)}: <strong>{selected[option] ? optionLabel(selected[option]) : "Choose"}</strong></legend><div className={styles.optionSwatches}>{values.map(value => {
        const variation = variations.find(item => item.attributes.some(attribute => attribute.name === option && attribute.value === value))
        const imageUrl = publicImage(variation?.image?.sourceUrl)
        const isSelected = selected[option] === value
        return <button className={styles.optionSwatch} data-selected={isSelected ? "true" : undefined} type="button" key={value} aria-label={`${attributeLabel(option)}: ${optionLabel(value)}`} aria-pressed={isSelected} title={optionLabel(value)} onClick={() => { setSelected(current => ({ ...current, [option]: value })); setMessage("") }}>
          {imageUrl ? <span className={styles.optionSwatchImage}><Image src={imageUrl} alt="" fill sizes="(max-width: 700px) 30vw, 140px" /></span> : <span className={styles.optionSwatchFallback}>{optionLabel(value)}</span>}
        </button>
      })}</div></fieldset>
    })}
    {variable && variations.length === 0 && <p className={styles.previewNote}>No purchasable variations are available for this product.</p>}
    {showSizingTool && <aside className={styles.sizingOffer} aria-label="Free premium sizing tool included with your order"><Image className={styles.sizingToolIcon} src="/woo-home/sizing-tool.png" alt="" width={68} height={68}/><p><strong>＋ Free Premium Sizing Tool</strong> <span>Included With Your Order</span></p></aside>}
    {!soldOut && <div className={styles.purchaseControls}><div className={styles.purchaseQuantity} aria-label="Quantity"><button type="button" aria-label="Decrease quantity" disabled={quantity <= 1 || busy} onClick={() => setQuantity(value => Math.max(1, value - 1))}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" disabled={quantity >= 99 || busy} onClick={() => setQuantity(value => Math.min(99, value + 1))}>+</button></div><button type="button" disabled={disabled} onClick={() => void addToCart()}>{loading ? "Loading bag…" : busy ? "Adding…" : variable && !selectedVariation ? "Choose options" : "Add to bag"}</button></div>}
    {soldOut && <p className={styles.previewNote}>This option is currently out of stock.</p>}
    {error && <p className={styles.purchaseError} role="alert">{error}</p>}
    <AddedToast item={message} onClose={closeToast}/>
  </div>
}
