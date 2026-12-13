# Newsletter integration

Registration includes an optional, unchecked marketing consent box. Only successful registrations with the boolean opt-in call the same DOI helper, using the email returned by WooCommerce. Woo records the request, timestamp and consent text version as private user metadata; this is not a record of completed email confirmation. A Brevo failure leaves account creation and login successful and shows a retry instruction. Existing accounts are not bulk imported because historical consent is unavailable.

The footer submits to `/api/newsletter`. The server calls Brevo's double-opt-in endpoint; the contact joins the configured list after email confirmation. The browser never receives the API key. No welcome campaign or coupon is automatically created.

Set server-only `BREVO_API_KEY`, `BREVO_NEWSLETTER_LIST_ID` and `BREVO_DOI_TEMPLATE_ID` in the frontend `.env.local`. Restart Next.js after environment changes. The template must be active and use `{{ params.DOIurl }}` as the confirmation button URL. Select Contacts All and Transactional email All on the restricted key.

Set `SITE_URL` to the public frontend origin when deploying. Locally the confirmation redirect uses the requesting website origin, so open the email on the same computer running the frontend. `/newsletter/confirmed` is a landing page, not an independent verification API; Brevo performs confirmation before redirecting.

The footer states marketing consent before submission. Email addresses are validated server-side; raw provider messages and addresses are not logged. Basic honeypot, same-origin JSON requests, an email cooldown and a global single-process cap reduce abuse. Limits reset on restart and are not shared across instances. Before public launch, use persistent shared rate limits and a verified bot challenge if traffic requires it; configure your reverse proxy to preserve the trusted request origin.

Test locally with `node tests/newsletter.cjs` (mocked; no messages). For an end-to-end test, manually subscribe an inbox you control via the footer, click the confirmation email, and verify membership in Brevo. A welcome email requires a separate Brevo automation triggered when a confirmed contact joins the list; marketing emails must include Brevo's unsubscribe link.
