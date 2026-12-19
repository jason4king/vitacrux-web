# Meta checkout link

Instagram and Facebook Shop send buyers to the store with Meta's checkout URL format:

```
https://vitacrux.com/checkout?products=wc-71:1,wc-129:2&coupon=CODE
```

Enter `https://vitacrux.com/checkout` as the checkout URL in Commerce Manager.

## How the link works

`app/checkout/page.tsx` sees `products` or `coupon` and forwards the link to `/api/checkout/link` (`app/api/checkout/link/route.ts`). That route:

1. **Replaces the bag.** Existing items and coupons are removed first, so opening the same link again never stacks quantities. The bag ends up with exactly the linked items.
2. **Adds each item.**
   - Ids are the catalog feed ids: `wc-<product or variation id>`. Plain numbers also work.
   - The quantity after `:` defaults to 1 and is capped at 99. A link can hold up to 20 items, and a repeated id adds its quantities.
   - Unknown, unpublished or sold-out items are skipped, and the rest are still added.
3. **Applies the coupon** if WooCommerce accepts it for this bag.
4. **Redirects to `/checkout`.**
   - `?notice=unavailable` shows a note when an item was skipped.
   - `?notice=coupon` shows a note when the code was rejected.
   - `?notice=error` shows a note when WooCommerce could not be reached.

A first-time visitor has no cart cookie, so the route first reads the cart to get a Store API Cart-Token.

## Coupons at checkout

`app/api/create-payment-intent/route.ts` copies the cart's coupon codes to the WooCommerce order as `coupon_lines`, and WooCommerce recalculates the discount. Stripe is only called when the order total equals the cart total. Checked on 2026-12-19 with a 10% code and two products: order 87.27, cart 87.27.

The bag and checkout summaries show a Discount row.

WooCommerce counts a coupon use when the checkout order is created, before payment, and every payment attempt creates a new order. Usage-limited codes (for example single-use) can therefore run out on abandoned or repeated attempts. Prefer codes without a total usage limit for Shop campaigns.

## Shipping area

The website ships worldwide except to the blocked countries in `lib/countries.ts`. Within the U.S. it does not ship to Hawaii or Alaska. In WooCommerce, the zone "Hawaii and Alaska (not shipped)" has no methods and sits above "United States (US)". Checkout rejects those states with a message.

The Instagram/Facebook Shop delivery area is the contiguous U.S. only, set in Commerce Manager.
