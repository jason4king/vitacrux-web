"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

export type CartItem = {
  key: string
  id: number
  quantity: number
  quantity_limits?: { minimum: number; maximum: number; editable: boolean }
  name: string
  sku?: string
  images?: { id: number; src: string; thumbnail: string; alt: string }[]
  variation?: { attribute: string; value: string }[]
  prices: { price: string; currency_code: string; currency_minor_unit: number; currency_prefix: string; currency_suffix: string }
  totals: { line_total: string; line_total_tax: string }
}
export type Cart = {
  items: CartItem[]
  items_count: number
  coupons?: { code: string }[]
  totals: { total_items: string; total_price: string; total_tax: string; total_shipping?: string; total_discount?: string; currency_code: string; currency_minor_unit: number; currency_prefix: string; currency_suffix: string }
}
type CartAction = "add" | "update" | "remove"
type CartContextValue = { cart: Cart | null; loading: boolean; busy: boolean; error: string; refresh: () => Promise<void>; mutate: (action: CartAction, payload: Record<string, unknown>) => Promise<void> }
const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/cart", { cache: "no-store" })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "The cart is unavailable.")
      setCart(data as Cart); setError("")
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The cart is unavailable.")
    } finally { setLoading(false) }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  const mutate = useCallback(async (action: CartAction, payload: Record<string, unknown>) => {
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/cart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || "The cart could not be updated.")
      setCart(data as Cart)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "The cart could not be updated."
      setError(message); throw new Error(message)
    } finally { setBusy(false) }
  }, [])

  const value = useMemo(() => ({ cart, loading, busy, error, refresh, mutate }), [cart, loading, busy, error, refresh, mutate])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error("useCart must be used within CartProvider")
  return value
}
