# Meta pixel and Conversions API

vitacrux.com sends shopping events to Meta (Facebook and Instagram ads). The WordPress plugin "Meta for WooCommerce" is not used: customers never visit WordPress pages, and the plugin would sync woo.vitacrux.com product links. The catalog comes from `/feeds/meta.csv` (see `META_CATALOG_FEED.md`).

## Configuration

Set these in the server's `.env.local`, then run `npm run build`. The pixel id is compiled into the browser bundle, so a rebuild is required, not just a restart.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_META_PIXEL_ID` | Pixel (dataset) id from Events Manager |
| `META_CAPI_ACCESS_TOKEN` | Events Manager → Settings → Conversions API → Generate access token. Server-only; never expose it. |
| `META_CAPI_TEST_EVENT_CODE` | Optional. A code from Events Manager → Test events, so server events appear there. Remove it after testing. |
| `META_GRAPH_API_VERSION` | Optional. Graph API version, default `v24.0`. |

Without a pixel id nothing loads. Without a token, only the browser pixel runs.
The browser pixel defines `fbq` right away, so no event is missed, but downloads `fbevents.js` only after the page has loaded and the browser is idle (at most ~3 s later); queued events are sent when it arrives.

## Events

Content ids match the catalog feeds: `wc-<product or variation id>`.

| Event | Where | Source |
|---|---|---|
| PageView | Every page, including client-side navigation | `components/meta-pixel.tsx` |
| ViewContent | Product page. Variable products send the parent id with `content_type: product_group`. | `app/products/product-purchase.tsx` |
| AddToCart | After an item is added to the bag | `app/products/product-purchase.tsx` |
| InitiateCheckout | Once when the checkout page shows the cart | `app/checkout/checkout-form.tsx` |
| Purchase (browser) | Payment-complete page, once per order per browser session | `app/checkout/complete.tsx` |
| Purchase (server) | Stripe webhook, when it first marks the WooCommerce order paid | `app/api/stripe-webhook/route.ts`, `lib/meta-capi.ts` |

Both Purchase events use the event id `purchase-<order id>`, so Meta counts each order once. The server event is sent even when the browser blocks the pixel.

The server event includes the order's email, phone, name, city, state, ZIP and country, each SHA-256 hashed following Meta's normalization rules. It also includes, unhashed:

- the `_fbp` and `_fbc` cookies;
- the customer's IP address and browser user agent;
- the checkout page URL.

The unhashed values are captured when payment is prepared (`metaCheckoutMeta` in `lib/meta-capi.ts`) and stored on the order as `_vitacrux_meta_attribution`.

Orders reconciled by hand (not through the webhook) are not sent.

## Privacy

The privacy policy treats Global Privacy Control as an opt-out of targeted advertising:

- **Browser:** if `navigator.globalPrivacyControl` is true, the pixel never loads.
- **Server:** if checkout receives `Sec-GPC: 1`, the order is marked `_vitacrux_meta_opt_out` and no Conversions API event is sent.

The privacy policy's "How we share information" section describes the server-side purchase sharing (updated 2026-12-19).

## Checking

- Events Manager → Test events: open vitacrux.com in a browser to see browser events. Set `META_CAPI_TEST_EVENT_CODE` to see server events.
- Meta Pixel Helper (Chrome extension) shows browser events and their parameters.
- Conversions API failures are logged by the storefront (`pm2 logs vitacrux-shop`) without the token.
