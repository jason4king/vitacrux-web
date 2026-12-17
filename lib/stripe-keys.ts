// Stripe keys may be a test pair or a live pair, never mixed. The mode is derived from the
// secret key; anything else (missing, malformed, or test/live mismatch) means "not configured".
export type StripeMode = "test" | "live"

export function stripeSecretMode(secret: string): StripeMode | null {
  if (/^(sk|rk)_test_/.test(secret)) return "test"
  if (/^(sk|rk)_live_/.test(secret)) return "live"
  return null
}

export function stripePublishableMode(key: string): StripeMode | null {
  if (key.startsWith("pk_test_")) return "test"
  if (key.startsWith("pk_live_")) return "live"
  return null
}

/** Server-side: the secret key and its mode, or null when keys are missing or mismatched. */
export function stripeServerKeys(): { secret: string; mode: StripeMode } | null {
  const secret = process.env.STRIPE_SECRET_KEY ?? ""
  const mode = stripeSecretMode(secret)
  if (!mode) return null
  const publishable = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? ""
  if (publishable && stripePublishableMode(publishable) !== mode) return null
  return { secret, mode }
}

/** True when a PaymentIntent or event belongs to the same mode as the configured keys. */
export function matchesStripeMode(livemode: boolean, mode: StripeMode) {
  return livemode === (mode === "live")
}
