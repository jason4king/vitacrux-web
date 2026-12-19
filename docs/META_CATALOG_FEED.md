# Meta catalog feed

`GET https://vitacrux.com/feeds/meta.csv` is a CSV product feed for Meta Commerce Manager (Facebook and Instagram Shop). Add it in Commerce Manager as **Data sources → Data feed → Use a URL**, with a daily schedule. No login is required.

It is built by `lib/meta-catalog-feed.ts` from the same items as the Google Merchant feed (`/google-merchant-feed.xml`, `lib/google-merchant-feed.ts`). Both channels use the same ids, prices, links and images.

## Rows

- **Rows:** one row per in-stock simple product or variation. Out-of-stock and backordered items are left out, so they disappear on the next fetch.
- **id:** `wc-<WooCommerce id>`, the same as the Google feed. SKUs are not used because some products have none, and a SKU can be edited, which would make Meta treat the item as a new product.
- **item_group_id:** `wc-<parent id>` groups the variations of one product, so Meta shows them as one product with options.
- **Prices:** on sale, `price` is the regular price and `sale_price` is the current price, formatted `39.99 USD`.
- **Images:** Meta asks for JPG or PNG images. WebP photos on `woo-assets.vitacrux.com` are listed as `https://vitacrux.com/feeds/images/<yyyy>/<mm>/<name>.jpg`. That route converts the WebP to a JPG with sharp, and Cloudflare caches the result for a day. Other images are listed unchanged. The main image is `image_link`; up to 19 more photos go in `additional_image_link`, comma-separated.
- **description:** the product description as plain text.

## Columns

Required by the feed spec (`vitacrux-woo/data/feed-spec-for-vscode.md`), in this order:

`id, title, description, availability, condition, price, sale_price, link, image_link, brand, google_product_category`

Optional Meta fields, added after them:

`item_group_id, additional_image_link, color, size, gender, age_group, material`

## Changes from the feed spec

These changes were agreed with the store owner on 2026-12-19.

- The spec's `/feeds/google.tsv` is not built. Merchant Center already fetches `/google-merchant-feed.xml`, and a second Google feed would submit the same products twice.
- `id` is `wc-<id>` rather than the SKU, for the reasons above.
- Meta rows include `item_group_id`.

Some product descriptions still mention "magnetic therapy". They are published unchanged for now; if Meta rejects items for health claims, rewrite those descriptions in WooCommerce.
