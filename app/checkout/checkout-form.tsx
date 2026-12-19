"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js"
import { loadStripe } from "@stripe/stripe-js"
import { useCart } from "@/components/cart/cart-provider"
import { SHIPPING_COUNTRIES } from "@/lib/countries"
import { stripePublishableMode } from "@/lib/stripe-keys"
import styles from "./checkout.module.css"
import { metaContentId, trackMeta } from "@/lib/meta-pixel"

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
const stripePromise = stripePublishableMode(publishableKey) ? loadStripe(publishableKey) : null

type Address = { firstName: string; lastName: string; email: string; phone: string; address1: string; address2: string; city: string; state: string; postcode: string; country: string }
type PaymentSession = { clientSecret: string; orderNumber: string; amount: number; currency: string }
type ShippingChoice = { packageId: number; packageName: string; rateId: string; name: string; price: string; selected: boolean }
const emptyAddress: Address = { firstName: "", lastName: "", email: "", phone: "", address1: "", address2: "", city: "", state: "", postcode: "", country: "US" }

function money(minor: string | number, digits: number, currency: string) {
  try { return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(Number(minor) / 10 ** digits) }
  catch { return `${currency} ${(Number(minor) / 10 ** digits).toFixed(digits)}` }
}

function PaymentPanel({ session }: { session: PaymentSession }) {
  const stripe = useStripe()
  const elements = useElements()
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  // Each Pay click is an attempt; a late answer from an older attempt may only move on to success.
  const attempt = useRef(0)

  function goToComplete() {
    // With redirect="if_required", card payments can succeed without Stripe
    // navigating to return_url. Always visit the server-verified completion
    // page so it can confirm WooCommerce and clear this cart session.
    const params = new URLSearchParams({ payment_intent_client_secret: session.clientSecret })
    window.location.assign(`${window.location.origin}/checkout/complete?${params.toString()}`)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!stripe || !elements || !ready || busy) return
    const current = ++attempt.current
    setBusy(true); setError("")
    // If Stripe never answers, give the button back. Retrying confirms the same PaymentIntent,
    // so a customer can never be charged twice for this order.
    const watchdog = window.setTimeout(() => {
      if (attempt.current !== current) return
      attempt.current++
      setError("This is taking longer than expected. Please press Pay again. You will not be charged twice for this order.")
      setBusy(false)
    }, 30000)
    let leaving = false
    try {
      const validation = await elements.submit()
      if (attempt.current !== current) return
      if (validation.error) { setError(validation.error.message || "Check your payment details."); return }
      const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: `${window.location.origin}/checkout/complete` }, redirect: "if_required" })
      // Paid already (for example by an earlier attempt): go to the completion page either way.
      const status = result.paymentIntent?.status ?? result.error?.payment_intent?.status
      if (status === "succeeded" || status === "processing") { leaving = true; goToComplete(); return }
      if (attempt.current !== current) return
      if (result.error) { setError(result.error.message || "Payment could not be completed. Check your details and try again."); return }
      setError("Payment is still being confirmed. Please wait a moment, then press Pay again. You will not be charged twice.")
    } catch (cause) {
      console.error("Stripe payment could not be confirmed", cause)
      if (attempt.current === current) setError("Payment could not be completed. Please press Pay again. You will not be charged twice for this order.")
    } finally {
      window.clearTimeout(watchdog)
      if (!leaving && attempt.current === current) setBusy(false)
    }
  }

  return <form className={styles.paymentForm} onSubmit={submit}>
    <h2>Payment</h2>
    <p className={styles.helper}>Your card details are entered into Stripe’s secure form and never pass through our application server.</p>
    <PaymentElement options={{ layout: "tabs" }} onReady={() => setReady(true)} onLoadError={event => setError(event.error.message || "The secure payment form could not load. Please refresh the page.")}/>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button className={styles.payButton} type="submit" disabled={!stripe || !elements || !ready || busy}>{busy ? "Processing securely…" : !ready ? "Loading secure payment…" : `Pay ${money(session.amount, 2, session.currency.toUpperCase())}`}</button>
    <p className={styles.helper}>If your bank requests verification, Stripe will show its secure 3-D Secure confirmation step.</p>
  </form>
}

export default function CheckoutForm({ initialAddress, hasSavedAddress }: { initialAddress?: Address; hasSavedAddress: boolean }) {
  const { cart, loading, error: cartError } = useCart()
  const [address, setAddress] = useState<Address>(() => initialAddress ?? emptyAddress)
  const [session, setSession] = useState<PaymentSession | null>(null)
  const [deliveryReady, setDeliveryReady] = useState(false)
  const [shippingChoices, setShippingChoices] = useState<ShippingChoice[]>([])
  const [shippingRequired, setShippingRequired] = useState(false)
  const [shippingRates, setShippingRates] = useState<Record<number, string>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const checkoutTracked = useRef(false)

  // Meta InitiateCheckout, once per visit to the checkout page.
  useEffect(() => {
    if (checkoutTracked.current || !cart?.items.length) return
    checkoutTracked.current = true
    const minorUnit = cart.totals.currency_minor_unit ?? 2
    const total = Number(cart.totals.total_items) / 10 ** minorUnit
    trackMeta("InitiateCheckout", { content_ids: cart.items.map(item => metaContentId(item.id)), content_type: "product", contents: cart.items.map(item => ({ id: metaContentId(item.id), quantity: item.quantity })), num_items: cart.items_count, ...(Number.isFinite(total) ? { value: total, currency: cart.totals.currency_code || "USD" } : {}) })
  }, [cart])

  function update(name: keyof Address, value: string) { setAddress(current => ({ ...current, [name]: value })) }
  const isUS = address.country === "US"

  async function prepareDelivery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!stripePromise || busy) { setError("Payment is temporarily unavailable. Please try again shortly."); return }
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/create-payment-intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "prepare", address }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Delivery options could not be loaded.")
      if (!Array.isArray(result.shippingChoices) || typeof result.shippingRequired !== "boolean") throw new Error("Delivery options could not be loaded.")
      const choices = result.shippingChoices as ShippingChoice[]
      setShippingChoices(choices)
      setShippingRequired(result.shippingRequired)
      setShippingRates(Object.fromEntries([...new Set(choices.map(choice => choice.packageId))].map(packageId => [packageId, choices.find(choice => choice.packageId === packageId && choice.selected)?.rateId ?? choices.find(choice => choice.packageId === packageId)?.rateId ?? ""])))
      setDeliveryReady(true)
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Delivery options could not be loaded.") }
    finally { setBusy(false) }
  }

  async function createPaymentSession() {
    if (!stripePromise || busy) return
    if (shippingRequired && [...new Set(shippingChoices.map(choice => choice.packageId))].some(packageId => !shippingRates[packageId])) { setError("Choose a delivery option for each package."); return }
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/create-payment-intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "payment", address, shippingRates: Object.entries(shippingRates).map(([packageId, rateId]) => ({ packageId: Number(packageId), rateId })) }) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.message || "Payment could not be prepared.")
      if (typeof result.clientSecret !== "string" || typeof result.orderNumber !== "string" || !Number.isSafeInteger(result.amount) || typeof result.currency !== "string") throw new Error("Stripe returned an invalid payment session.")
      setSession(result as PaymentSession)
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Payment could not be prepared.") }
    finally { setBusy(false) }
  }

  if (loading && !cart) return <p className={styles.message} role="status">Loading your order…</p>
  if (cartError && !cart) return <div className={styles.message} role="alert"><p>{cartError}</p><Link href="/cart">Return to your bag</Link></div>
  if (!cart?.items.length) return <div className={styles.message}><h2>Your bag is empty.</h2><p>Add a piece before continuing to checkout.</p><Link href="/collections">Explore collections</Link></div>

  const currency = cart.totals.currency_code || "USD"
  const minor = cart.totals.currency_minor_unit ?? 2
  return <div className={styles.layout}>
    <section className={styles.details}>
      {!session && !deliveryReady ? <form onSubmit={prepareDelivery}>
        <h2>Contact and delivery</h2>
        <p className={styles.helper}>Shipping and billing use the same address for this checkout. We ship to the United States (except Hawaii and Alaska) and most countries worldwide.</p>
        {initialAddress?.email && <p className={styles.accountNotice} role="status">Signed in as {initialAddress.email}. {hasSavedAddress ? "Your saved address has been filled in." : "Your account details are filled in; add a delivery address to continue."}</p>}
        <div className={styles.fields}>
          <label>First name<input autoComplete="given-name" required maxLength={120} value={address.firstName} onChange={event => update("firstName", event.target.value)}/></label>
          <label>Last name<input autoComplete="family-name" required maxLength={120} value={address.lastName} onChange={event => update("lastName", event.target.value)}/></label>
          <label className={styles.full}>Email<input type="email" autoComplete="email" required maxLength={120} value={address.email} onChange={event => update("email", event.target.value)}/></label>
          <label className={styles.full}>Phone<input type="tel" autoComplete="tel" required maxLength={30} value={address.phone} onChange={event => update("phone", event.target.value)}/></label>
          <label className={styles.full}>Country / Region<select autoComplete="country" required value={address.country} onChange={event => { const country = event.target.value; setAddress(current => ({ ...current, country, state: "", postcode: "" })) }}>{SHIPPING_COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}</select></label>
          <label className={styles.full}>Street address<input autoComplete="address-line1" required maxLength={120} value={address.address1} onChange={event => update("address1", event.target.value)}/></label>
          <label className={styles.full}>Apartment, suite, etc. <span>(optional)</span><input autoComplete="address-line2" maxLength={100} value={address.address2} onChange={event => update("address2", event.target.value)}/></label>
          <label>City<input autoComplete="address-level2" required maxLength={120} value={address.city} onChange={event => update("city", event.target.value)}/></label>
          {isUS ? <label>State<input autoComplete="address-level1" required minLength={2} maxLength={2} placeholder="CA" value={address.state} onChange={event => update("state", event.target.value)}/></label>
            : <label>State / Province / Region <span>(if applicable)</span><input autoComplete="address-level1" maxLength={100} value={address.state} onChange={event => update("state", event.target.value)}/></label>}
          {isUS ? <label>ZIP code<input autoComplete="postal-code" inputMode="numeric" required maxLength={10} placeholder="94103" value={address.postcode} onChange={event => update("postcode", event.target.value)}/></label>
            : <label>Postal code <span>(if applicable)</span><input autoComplete="postal-code" maxLength={20} value={address.postcode} onChange={event => update("postcode", event.target.value)}/></label>}
        </div>
        {error && <p className={styles.error} role="alert">{error}</p>}
        {!stripePromise && <p className={styles.notice}>Payment is temporarily unavailable. Please try again shortly.</p>}
        <button className={styles.payButton} type="submit" disabled={busy || !stripePromise}>{busy ? "Preparing secure payment…" : "Continue to payment"}</button>
      </form> : !session ? <div>
        <h2>Delivery method</h2>
        <p className={styles.helper}>Choose a delivery option. The final amount is recalculated before payment.</p>
        {shippingRequired && [...new Set(shippingChoices.map(choice => choice.packageId))].map(packageId => {
          const packageChoices = shippingChoices.filter(choice => choice.packageId === packageId)
          return <fieldset className={styles.shippingGroup} key={packageId}><legend>{packageChoices[0]?.packageName || `Delivery ${packageId + 1}`}</legend>{packageChoices.map(choice => <label className={styles.shippingChoice} key={choice.rateId}><input type="radio" name={`shipping-${packageId}`} checked={shippingRates[packageId] === choice.rateId} onChange={() => setShippingRates(current => ({ ...current, [packageId]: choice.rateId }))}/><span>{choice.name}</span><strong>{money(choice.price, minor, currency)}</strong></label>)}</fieldset>
        })}
        {!shippingRequired && <p className={styles.helper}>No shipping is required for this order.</p>}
        {shippingRequired && shippingChoices.length === 0 && <p className={styles.error} role="alert">We can’t ship to this address yet. Please check the address or contact us.</p>}
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button className={styles.payButton} type="button" onClick={createPaymentSession} disabled={busy || !stripePromise || (shippingRequired && shippingChoices.length === 0)}>{busy ? "Preparing secure payment…" : "Continue to payment"}</button>
        <button className={styles.backButton} type="button" onClick={() => { setShippingChoices([]); setShippingRequired(false); setDeliveryReady(false); setError("") }}>Edit address</button>
      </div> : <Elements key={session.clientSecret} stripe={stripePromise} options={{ clientSecret: session.clientSecret, appearance: { theme: "stripe", variables: { colorPrimary: "#9d583b", colorText: "#252924", borderRadius: "2px", fontFamily: "Arial, sans-serif" } } }}><PaymentPanel session={session}/></Elements>}
    </section>
    <aside className={styles.summary} aria-label="Order summary"><h2>Your order</h2><div className={styles.items}>{cart.items.map(item => {
      const image = item.images?.[0]?.src
      let safeImage: string | null = null
      try { const parsed = new URL(image ?? ""); if (parsed.protocol === "https:" && !parsed.username && !parsed.password) safeImage = parsed.href } catch { /* no image available */ }
      return <div className={styles.item} key={item.key}><span className={styles.itemImage}>{safeImage && <Image src={safeImage} alt={item.images?.[0]?.alt || item.name} fill sizes="64px"/>}<b>{item.quantity}</b></span><span className={styles.itemName}>{item.name}</span><strong>{money(item.totals.line_total, minor, currency)}</strong></div>
    })}</div><div className={styles.row}><span>Subtotal</span><span>{money(cart.totals.total_items, minor, currency)}</span></div><div className={styles.row}><span>Shipping</span><span>{shippingChoices.length ? money(shippingChoices.reduce((sum, choice) => choice.selected || shippingRates[choice.packageId] === choice.rateId ? sum + Number(choice.price) : sum, 0), minor, currency) : money(cart.totals.total_shipping ?? "0", minor, currency)}</span></div>{Number(cart.totals.total_discount ?? "0") > 0 && <div className={styles.row}><span>Discount{cart.coupons?.length ? ` (${cart.coupons.map(coupon => coupon.code.toUpperCase()).join(", ")})` : ""}</span><span>−{money(cart.totals.total_discount ?? "0", minor, currency)}</span></div>}<div className={styles.row}><span>Taxes</span><span>{money(cart.totals.total_tax, minor, currency)}</span></div><div className={`${styles.row} ${styles.total}`}><strong>Total</strong><strong>{session ? money(session.amount, 2, session.currency.toUpperCase()) : money(cart.totals.total_price, minor, currency)}</strong></div><p className={styles.helper}>Final amount and shipping are recalculated by WooCommerce before payment.</p><Link href="/cart">Return to bag</Link></aside>
  </div>
}
