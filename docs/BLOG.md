# Vitacrux Journal

## Publish an article

1. Open WordPress at http://localhost:8080/wp-admin/ and select **Posts → Add New**.
2. Enter the English article title and write using the block editor. Headings, paragraphs, lists, quotes, links, images and tables are supported. Embedded scripts, forms, videos/iframes and interactive blocks are intentionally excluded.
3. Use **Categories** for topics, for example Jewelry Care, Fit Guides, Copper Stories and Styling. The frontend shows published categories with articles automatically; no categories are created or renamed by this implementation.
4. Set a **Featured image** and descriptive alt text. A landscape image around 1600 × 1000 works well. Without one, the list uses a branded typographic cover.
5. Write an **Excerpt** for the card summary and search description. WordPress generates an excerpt when it is blank.
6. Review the **Slug** before publishing; the frontend article URL is `/blog/<slug>`. Slug changes do not create redirects automatically.
7. Publish. Refresh http://127.0.0.1:3200/blog to see the article. Drafts, private posts and future scheduled posts are not exposed. Scheduled posts depend on WordPress cron running.

The frontend is read-only and uses the local WordPress public REST API. No administrator password or REST secret is needed. The existing WordPress “View post” link still opens WordPress; use the Next.js `/blog/<slug>` URL to review the storefront article. Draft preview and comments are not connected.

## Product cards in an article

Add a paragraph block that contains only this text (slug, then an optional short name):

`[product-cards: product-slug | Short name; other-slug | Short name]`

The storefront replaces it with cards. Image, price, stock and wrist range are read from WooCommerce; the wrist range comes from wording such as `fits 6.25″–8.75″ wrists` in the short description and is left out when missing.

## SEO and preview

- Article title, excerpt, featured image and timestamps drive metadata, social cards, BlogPosting and breadcrumb structured data.
- To give one article its own search title and description, add its slug to `articleSeo` in `lib/blog.ts`. Otherwise the description is the first 160 characters of the excerpt, so keep excerpts to 160 characters or fewer.
- Published blog URLs appear at `/blog/sitemap.xml`.
- `SITE_URL` (server-side environment variable) determines canonical/schema/sitemap URLs. It defaults to `http://127.0.0.1:3200` for local development. Configure the public origin on deployment.
- The existing site-wide preview `noindex` and robots exclusion remain enabled. Production indexing requires a separate launch change; this work does not publish or enable indexing.
- Sanitized HTML retains editorial structure, strips executable content, and prevents JavaScript and data-URL links/images. WordPress media must be accessible to the reader; local image URLs must be migrated or made public before production.

## Check

Run `node tests/blog-content.cjs`, `npm.cmd run typecheck`, and `npm.cmd run build` from this project. Test sending/publishing is not required.
