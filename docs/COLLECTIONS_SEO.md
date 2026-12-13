# Collections SEO

Server-rendered `/collections` reads six approved Woo categories into a collapsible sidebar; Uncategorized is excluded from that sidebar. All products shows the published catalog, including uncategorized products. Selecting a category updates `?category=slug` in the same page and resets pagination. Back/forward and copied URLs restore the selection. Native links work without JavaScript; disclosure controls expand/collapse children. Mobile uses an expandable category panel. No Woo data is modified.

The main browse page uses real product images and explicit placeholders for missing images, not concept category photography. Category queries use cursor pagination (12 products per page) so the full catalog remains browsable without downloading every image at once. `after` cursors are opaque backend cursors; the first-page link resets them. Existing category detail URLs remain available.

Category detail routes show only their real Woo category products, first 12. Men/women remain empty previews until verified audience filtering is connected. Unknown slugs return 404; connection failures show an unavailable state.

Implemented: unique titles/descriptions, one H1, semantic headings, crawlable category links, visible breadcrumbs, category detail CollectionPage JSON-LD, image alt text and responsive layout. Local robots meta remains noindex/nofollow; robots.txt disallows crawling.

Before approved public launch:

- Confirm products, photography, descriptions and specifications.
- Add audience filtering. Browse pagination is implemented; category detail routes still show only their first 12 products. Define filter URL indexing policy: map category-query variants to their corresponding category detail canonical URLs; pagination must not be canonicalized indiscriminately to page one. Add real production canonicals only after domain approval.
- Configure the approved HTTPS origin and metadataBase; add absolute self-canonicals, Open Graph URLs and BreadcrumbList URLs. Never use localhost or a guessed domain as canonical.
- Generate a sitemap of populated canonical pages. Keep empty, unavailable and audience placeholder pages noindex. Remove preview-wide robots blocks only for launch-ready pages.
- Resolve duplicate WordPress archive URLs; add real Product schema to product detail pages separately. No invented sales, prices or ratings in structured data.

Production SEO configuration, databases, R2 objects, plugins and old storefront are unchanged.
