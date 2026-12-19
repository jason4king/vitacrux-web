# Local Stripe test checkout

This checkout is restricted to local development and Stripe test mode. The API rejects live Stripe keys and non-loopback WooCommerce URLs.

## Payment flow

1. The checkout form sends a U.S. shipping/billing address to the Next.js server. It does not send a price, product list, or card fields.
2. The server updates the WooCommerce Store API cart and returns its available shipping rates. The customer chooses a rate for each shipping package; the server validates each choice against the live Store API response and applies it to the cart.
3. The server reads the recalculated cart after shipping selection. WooCommerce 10.8 defers order creation, so `GET /checkout` can return `order_id: 0`; the server creates a `checkout-draft` order through the authenticated local WooCommerce REST API instead. It maps server-returned simple/variation line items and selected shipping rates, then compares the persisted order total with the Store API cart total.
4. Only after the persisted order currency and total match does the server create a Stripe PaymentIntent using the server-calculated amount.
5. Stripe Payment Element securely collects payment details in Stripe-hosted fields. `stripe.confirmPayment` handles bank authentication and 3DS return flows.
6. Stripe CLI forwards `payment_intent.succeeded` to Next.js. The webhook verifies Stripe's signature, matches the intent and amount to the WooCommerce order, then marks that order paid.

The Stripe secret key and WooCommerce REST credentials remain server-only. Never place them in a `NEXT_PUBLIC_` variable or send them to the browser.
The PaymentIntent route explicitly enables Node.js TLS certificate verification before connecting to Stripe.

## Local configuration

1. In Stripe Dashboard test mode, copy the test publishable and secret keys.
2. In local WooCommerce, create a REST API key under **WooCommerce → Settings → Advanced → REST API** for a trusted local administrator, with **Read/Write** permission.
3. Put the following values in `vitacrux-web/.env.local`. Keep the file out of source control.

```dotenv
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
WOO_REST_CONSUMER_KEY=ck_...
WOO_REST_CONSUMER_SECRET=cs_...
```

The local `WOO_GRAPHQL_ENDPOINT` should remain `http://localhost:8080/graphql`; the REST bridge derives `/wp-json/wc/v3/orders` from that host. Restart the Next.js server after changing environment variables. The `STRIPE_WEBHOOK_SECRET` is printed by the Stripe CLI listener below; do not commit or share it.

Start the local webhook forwarder in a separate terminal:

```powershell
stripe listen --forward-to http://localhost:3200/api/stripe-webhook
```

Copy the listener's signing secret into `STRIPE_WEBHOOK_SECRET`, then restart Next.js. No live-mode webhook endpoint is created by this project.

### Production

Production needs a live-mode webhook endpoint in the Stripe Dashboard, created on 2026-12-19: URL `https://vitacrux.com/api/stripe-webhook`, event `payment_intent.succeeded`, snapshot payload. Its signing secret is `STRIPE_WEBHOOK_SECRET` in the server's `.env.local`. Without the endpoint, paid orders stay "Pending payment" in WooCommerce and no order emails are sent; orders #397 and #407 were paid before the endpoint existed and were reconciled by hand.

New-order, cancelled-order and failed-order emails go to `zhongbo.wang@gmail.com, service@vitacrux.com` (WooCommerce → Settings → Emails). Mail is sent through FluentSMTP, whose SMTP host allows at most 10 messages a minute.

## Test

Add a test product to the local cart, open `/checkout`, and enter a U.S. test address. Complete a payment with Stripe's test card `4242 4242 4242 4242`, any future expiration date, and any CVC. For an interactive 3DS challenge, use `4000 0000 0000 3220`. Use these values only with Stripe test keys. Verify that Stripe shows a succeeded test PaymentIntent and WooCommerce shows the linked order as paid.

Stripe's [test card documentation](https://docs.stripe.com/testing) lists the supported payment and 3DS test cases. The [WooCommerce Store API checkout guide](https://developer.woocommerce.com/docs/apis/store-api/resources-endpoints/checkout) documents cart-backed checkout draft orders, and the [WooCommerce REST API order guide](https://woocommerce.github.io/woocommerce-rest-api-docs/#orders) documents order status and payment fields.

## Current limits

- This preview currently accepts U.S. addresses and USD only. Coupon codes, fees, and non-zero tax totals are rejected until their cart-to-order mapping is implemented and verified. This prevents charging an amount that does not match the WooCommerce cart.
- Stripe is connected through a small server-side bridge; no WordPress plugin was installed. The bridge marks Woo orders paid after a verified webhook, but WooCommerce does not gain native Stripe refund controls. Until a gateway is approved and installed, refunds must be handled in Stripe and reconciled in WooCommerce.
- Stripe webhook delivery is required for WooCommerce to mark an order paid. A browser success message alone never marks an order paid.
- No live keys, real charges, deployment, or production configuration are used by this local setup.
