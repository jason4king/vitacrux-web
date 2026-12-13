"use client"

import { useProductConfiguration } from "./product-configuration"
import styles from "./product.module.css"

function formatMinorPrice(value: string | null, currency: string, minorUnit: number) {
  if (!value || !/^\d+$/.test(value) || !Number.isInteger(minorUnit) || minorUnit < 0 || minorUnit > 6) return null
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(value) / 10 ** minorUnit)
  } catch { return null }
}

function numericPrice(value: string) {
  const amount = Number(value.replace(/[^\d.-]/g, ""))
  return Number.isFinite(amount) ? amount : null
}

function formatSavings(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2 }).format(amount)
}

export default function ProductPrice({ type, price, regularPrice, isSale }: { type: string; price: string; regularPrice: string; isSale: boolean }) {
  const { selectedVariation } = useProductConfiguration()
  const variation = type === "VariableProduct" ? selectedVariation : null
  const currentPrice = variation
    ? formatMinorPrice(variation.prices.price, variation.prices.currency_code, variation.prices.currency_minor_unit) ?? price
    : price
  const variationRegular = variation
    ? formatMinorPrice(variation.prices.regular_price, variation.prices.currency_code, variation.prices.currency_minor_unit)
    : null
  const variationIsSale = !!variation && !!variation.prices.regular_price && !!variation.prices.sale_price && Number(variation.prices.sale_price) < Number(variation.prices.regular_price)
  const originalPrice = variation ? variationRegular : isSale ? regularPrice : null
  const showOriginal = variation ? variationIsSale : isSale
  const savings = showOriginal && originalPrice
    ? (numericPrice(originalPrice) ?? 0) - (numericPrice(currentPrice) ?? 0)
    : 0

  return <div className={styles.priceRow}>
    <span className={styles.price} aria-live="polite">{currentPrice}</span>
    {showOriginal && originalPrice && <del>{originalPrice}</del>}
    {savings > 0 && <span className={styles.savings}>SAVE {formatSavings(savings, variation?.prices.currency_code ?? "USD")}</span>}
  </div>
}
