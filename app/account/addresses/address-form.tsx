"use client"

import { useState } from "react"
import type { CustomerAddress } from "@/lib/woo/account"
import { SHIPPING_COUNTRIES } from "@/lib/countries"
import styles from "../account.module.css"

type AddressType = "billing" | "shipping"
type AddressFieldsProps = { type: AddressType; address: CustomerAddress; disabled?: boolean }

function AddressFields({ type, address, disabled = false }: AddressFieldsProps) {
  const prefix = type === "billing" ? "Billing" : "Shipping"
  return <fieldset className={styles.addressFieldset} disabled={disabled}>
    <legend>{prefix} address</legend>
    <div className={styles.addressFields}>
      <label>First name<input name={`${type}.first_name`} defaultValue={address.firstName} autoComplete={`${type} given-name`} maxLength={100} required/></label>
      <label>Last name<input name={`${type}.last_name`} defaultValue={address.lastName} autoComplete={`${type} family-name`} maxLength={100} required/></label>
      <label className={styles.wideField}><span>Company <span className={styles.optional}>(optional)</span></span><input name={`${type}.company`} defaultValue={address.company} autoComplete={`${type} organization`} maxLength={100}/></label>
      <label className={styles.wideField}>Street address<input name={`${type}.address_1`} defaultValue={address.address1} autoComplete={`${type} address-line1`} maxLength={190} required/></label>
      <label className={styles.wideField}>Apartment, suite, etc. <span className={styles.optional}>(optional)</span><input name={`${type}.address_2`} defaultValue={address.address2} autoComplete={`${type} address-line2`} maxLength={190}/></label>
      <label>City<input name={`${type}.city`} defaultValue={address.city} autoComplete={`${type} address-level2`} maxLength={100} required/></label>
      <label>State / Province<input name={`${type}.state`} defaultValue={address.state} autoComplete={`${type} address-level1`} maxLength={100}/><small>Required for the U.S. and some countries, such as CA or Ontario.</small></label>
      <label>ZIP / Postal code<input name={`${type}.postcode`} defaultValue={address.postcode} autoComplete={`${type} postal-code`} maxLength={20}/></label>
      <label>Country / Region<select name={`${type}.country`} defaultValue={(address.country || "US").toUpperCase()} autoComplete={`${type} country`} required>{SHIPPING_COUNTRIES.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}</select></label>
      {type === "billing" && <label className={styles.wideField}><span>Phone <span className={styles.optional}>(optional)</span></span><input name="billing.phone" defaultValue={address.phone} type="tel" autoComplete="billing tel" maxLength={40}/></label>}
    </div>
  </fieldset>
}

export default function AddressForm({ billing, shipping }: { billing: CustomerAddress; shipping: CustomerAddress }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [sameAsBilling, setSameAsBilling] = useState(() => billing.hasAddress && ["firstName", "lastName", "company", "address1", "address2", "city", "state", "postcode", "country"].every(key => billing[key as keyof CustomerAddress] === shipping[key as keyof CustomerAddress]))

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true); setError(""); setMessage("")
    const form = new FormData(event.currentTarget)
    const addresses: Record<AddressType, Record<string, string>> = { billing: {}, shipping: {} }
    for (const [key, value] of form.entries()) {
      if (typeof value !== "string") continue
      const [type, field] = key.split(".")
      if ((type === "billing" || type === "shipping") && field) addresses[type][field] = value.trim()
    }
    if (sameAsBilling) addresses.shipping = { ...addresses.billing }
    try {
      const response = await fetch("/api/account/save-addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addresses }) })
      const data = await response.json()
      if (!response.ok) { setError(data.message || "Unable to save your addresses. Please check the details and try again."); return }
      setMessage("Your billing and shipping addresses have been saved.")
    } catch {
      setError("Connection failed. Your addresses were not saved. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return <form className={styles.addressForm} onSubmit={submit}>
    {error && <p className={`${styles.notice} ${styles.error}`} role="alert">{error}</p>}
    {message && <p className={styles.notice} role="status">{message}</p>}
    <AddressFields type="billing" address={billing}/>
    <label className={styles.sameAddress}><input type="checkbox" checked={sameAsBilling} onChange={event => setSameAsBilling(event.target.checked)}/> Shipping address is the same as my billing address</label>
    <AddressFields type="shipping" address={shipping} disabled={sameAsBilling}/>
    <p className={styles.help}>Your addresses are saved to your Vitacrux account and used for future orders.</p>
    <button className={styles.submit} type="submit" disabled={busy}>{busy ? "Saving addresses…" : "Save addresses"}</button>
  </form>
}
