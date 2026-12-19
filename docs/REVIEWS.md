# Product reviews

Reviews live in WooCommerce as native product reviews, so moderation, average rating and review count stay in WordPress. The storefront reads and submits them through the keyed bridge in the vitacrux-woo `vitacrux-reviews` mu-plugin. See `vitacrux-woo/REVIEWS_IMPORT.md` for the backend endpoints, moderation rules and the TikTok Shop import.

## Storefront

- `lib/woo/reviews.ts`: server-only. `readProductReviews` uses the content cache (tag `store-content`; WordPress revalidates when a review changes) and keeps only expected fields and HTTPS photo URLs. `reviewRequest` calls the status and submit actions.
- `app/api/reviews/route.ts`:
  - `GET ?product=&page=&rating=&photos=1` returns one page of published reviews for filters and pagination.
  - `POST {action:"status"|"submit"}` needs the account session cookie. Submissions also pass the Turnstile check (action `review`) when Turnstile keys are configured, and are limited to 5 an hour per client.
- `app/products/product-reviews.tsx` shows the product page section: summary, star histogram (filters by rating), "With photos" filter, pagination, photo viewer and Vitacrux replies.
- `app/products/review-form.tsx`: "Write a review" dialog. It checks eligibility first (signed in, bought the product, not reviewed yet). Submitted reviews are pending until approved in WordPress.
- The rating line under the product title links to `#reviews`.

Eligibility is checked in the browser after the click, not rendered into the page, because product HTML can be cached at the edge.

## Disclosures and limits

- The TikTok Shop import contains only reviews rated 3 stars and up. The section used to say so; the store owner had that note removed on 2026-12-18 after being told it is the disclosure that 16 CFR 465.7 (review suppression) relies on. The 18 imported reviews that describe health effects were published at the store owner's decision (2026-12-18).
- Each page with reviews shows a note that the products are jewelry, not medical devices.
- 2026-12-19, for the Instagram/Facebook Shop review: comments 146 and 252 (product 14, wrist pain and energy wording) were put back on hold with `_vitacrux_hold_reason = health_claim`. WordPress "Comment must be manually approved" is on and "previously approved author" auto-approval is off, so every new review waits for approval (storefront submissions already arrived pending).
- Review and reply dates are not shown (store owner's choice, 2026-12-18). Dates are kept unchanged in WooCommerce and still set the newest-first order. Do not alter stored review dates.
- There is no `AggregateRating` structured data. Google's review snippet guidelines exclude ratings gathered from other sites, and the imported set is filtered by rating.
- Collection cards don't show stars yet.
- Customers cannot attach photos to storefront reviews yet.
