# Help and information pages

Footer Information and Customer Service now lead to independent `/pages/…` routes, with shared navigation, mobile layouts, section anchors and support actions. Header FAQ/About and footer Privacy/Terms/Disclaimer/Sitemap lead to the new routes too. Social buttons remain previews until real profile URLs are supplied.

Edit page copy in `lib/support-content.ts`; the shared renderer is `app/pages/[slug]/page.tsx` and styles are `app/pages/support.module.css`. The FAQ search and topic controls are in `app/pages/help-questions.tsx`. Unknown slugs return not found. Local noindex behavior remains enabled.

## Reference and scope

Layout and topic coverage refer to MagnetRX's care, sizing, contact, about, shipping/returns, wholesale and affiliate pages. Copy is written for Vitacrux; no other store's address, delivery promises, commissions, brand story or therapeutic claims were adopted. Fonts use the site's Figtree body with 16px text, 34px desktop title and 28px mobile title. No third-party videos or images are embedded. The existing local sizing-tool image is reused.

Contact and collaboration buttons open the user's email application, with the subject prefilled. They do not silently submit a web contact form, send messages, or enroll an affiliate. Contact details are service@vitacrux.com and +1 (650) 380-5196.

## Owner decisions before launch

- Shipping copy uses the requested $39 free-shipping threshold and $4.99 below it. WooCommerce still computes actual checkout rates, including discount conditions. Confirm processing time, delivery estimates, service areas and any express/international options.
- Shipping/returns, Privacy and Terms carry a visible local policy-draft notice. Confirm the return window, item condition, return shipping costs, return address, refund handling and the previously displayed 60-day guarantee before launch. Do not interpret the reference store's policy as Vitacrux policy.
- Confirm legal operator details, retention practices, live providers, optional analytics/cookies, applicable privacy rights, order/cancellation terms and legal provisions for the actual deployed store.
- Wholesale minimums, pricing, delivery and affiliate commissions/tracking are enquiry-only until agreed; no commission or approval is promised.
- Magnetic jewelry pages distinguish jewelry from medical treatment and link to NCCIH's primary overview: https://www.nccih.nih.gov/health/magnets-for-pain-what-you-need-to-know. No treatment outcomes are guaranteed.

No emails or external applications are sent by developing or browsing these pages.
