"use client"

import { createContext, useContext, useMemo, useState } from "react"
import type { Dispatch, ReactNode, SetStateAction } from "react"
import type { StoreVariation } from "@/lib/woo/store-api"
import { isAudienceAttribute } from "@/lib/woo/product-content"

type Configuration = {
  options: string[]
  selected: Record<string, string>
  setSelected: Dispatch<SetStateAction<Record<string, string>>>
  selectedVariation: StoreVariation | null
}

const ProductConfigurationContext = createContext<Configuration | null>(null)

export function ProductConfigurationProvider({ variations, children }: { variations: StoreVariation[]; children: ReactNode }) {
  const options = useMemo(() => Array.from(new Set(variations.flatMap(variation => variation.attributes.map(attribute => attribute.name)))).filter(name => !isAudienceAttribute(name)), [variations])
  const initialVariation = variations.find(variation => variation.is_in_stock && variation.is_purchasable) ?? variations[0]
  const [selected, setSelected] = useState<Record<string, string>>(() => Object.fromEntries(initialVariation?.attributes.map(attribute => [attribute.name, attribute.value]) ?? []))
  const selectedVariation = options.length > 0
    ? variations.find(variation => options.every(name => selected[name] && variation.attributes.some(attribute => attribute.name === name && attribute.value === selected[name]))) ?? null
    : initialVariation ?? null
  const value = useMemo(() => ({ options, selected, setSelected, selectedVariation }), [options, selected, selectedVariation])

  return <ProductConfigurationContext.Provider value={value}>{children}</ProductConfigurationContext.Provider>
}

export function useProductConfiguration() {
  const value = useContext(ProductConfigurationContext)
  if (!value) throw new Error("Product option controls must be inside ProductConfigurationProvider")
  return value
}
