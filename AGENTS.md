# Vitacrux Web

Independent new Next.js frontend for U.S.-market copper magnetic jewelry. No customized/engraved products in the current scope.

- Work in this project; do not change sibling store, Medusa or Woo projects unless explicitly requested.
- Do not import code, node_modules, SDK clients or secrets from the legacy storefront/backend.
- Keep WooCommerce endpoint configuration server-only. Never expose R2 API credentials.
- Homepage assets and styles are concepts, not actual inventory, testimonials or medical claims.
- Catalog integration is read-only. Cart, checkout, account and payments require separate implementation authorization.
- Local development binds 127.0.0.1:3200. No production deployment is authorized.
- Before changing Next.js APIs, consult the installed docs in node_modules/next/dist/docs.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
