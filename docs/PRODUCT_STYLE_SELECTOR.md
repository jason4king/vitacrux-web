# Product style selector

The product detail page can show a grid of linked styles when WooCommerce products share an explicit family tag. This is for distinct products with their own URL, SKU, price, and stock. It does not replace WooCommerce variations for size or color choices that belong to one SKU family.

## Configure a family in local WooCommerce

1. In **Products → Tags**, create a tag named `style-family-3x-strength-legacy` with the same slug. The frontend displays this family's heading as `3X Strength: Legacy`.
2. Add that same tag to each distinct product in the family.
3. Set a real product image for each product. The selector uses the product's WooCommerce featured image and links to its product slug.
4. Keep the family to 50 products or fewer; the current read-only GraphQL query fetches up to 50 members.

The selector appears only when at least two tagged products are returned. It uses the tag name as its heading, highlights the product currently being viewed, and gives products without a featured image a labeled placeholder. No products are inferred from shared categories or similar names.

## Local verification

Open a product page in the local Vitacrux frontend. Products with the shared family tag should show a thumbnail grid under the price. Click a different tile to open that product's own detail page. Removing the family tag from WooCommerce removes that product from the selector after reload.

The frontend reads these tags and products through WPGraphQL; it does not write WooCommerce data.
