# Architecture rules
- Isolate deferred customer chat inside its own error boundary with explicit reload recovery so a missing deployment chunk cannot blank the storefront or trigger automatic reload loops.
- Razorpay orders charge immutable server-derived order totals, persist gateway linkage before checkout, and confirm only matching captured INR payments; shared payment policy governs callbacks, webhooks and notification eligibility.
- Dresses and Sarees share the existing collections component at stable category paths; legacy category queries redirect there to avoid duplicate indexable pages.
- Per-page canonicals are owned by the shared SEO component, with no static canonical in index.html; the sitemap keeps its existing build-time generator and page-specific timestamps.
- Application SEO and the existing sitemap generator import one shared public-origin constant; canonical helpers rebase paths and omit queries/fragments to prevent alternate-host duplicates.
- Partner customer-chat inboxes use an ownership-checked function excluding customer email; message access is product-owner scoped, sender identity is enforced server-side, and admin replies share the same thread.
- Partner commission overrides are stored in private per-product pricing and changed by an admin-only atomic RPC; base-price recalculation preserves overrides and historical sale snapshots.
- Public partner routes resolve brand-name slugs through the approved-only brand directory and redirect legacy ID URLs; this keeps private application data inaccessible and old links usable.
- Use the generated Lovable Cloud client for application queries and additive tool-applied SQL migrations for schema changes; generated integration files are not hand-edited.
- Public product reviews and approved partner logos are served through narrow functions that omit reviewer and applicant records; partner application uploads are scoped to authenticated user-owned folders, while catalogues remain private.
- Product size charts are per-product JSON with named measurement columns and per-size stock; shared editor and sizing helpers keep admin, partner, and shopping behavior consistent.
- Cart lines are keyed by product ID plus selected size, and orders store size and measurement snapshots so subsequent chart changes do not alter purchased selections.
- Deduct online inventory only on verified payment completion and COD inventory at placement; locked, idempotent database triggers update total/size stock and restore only actually deducted stock, preserving partner approval.
- Retrieve customer receipts and partner payment summaries through ownership-checked functions rather than widening access to private order records.
- Product payment methods are admin-controlled database fields; checkout intersects live product permissions and database triggers reject incompatible order methods to prevent client-side bypasses.
- Coupon minimum-quantity rules are rechecked by server-side order pricing; automatic application is limited to public opt-in coupons, and optional partner scope limits discounts to that partner's products.
- Keep seasonal sale messaging in the shared storefront header and homepage banner so campaigns appear consistently without changing checkout or admin layouts.

- Cart and checkout validate exact coupon codes through the narrow server RPC, never direct coupon/order reads; guest email is required only to enforce configured usage limits at checkout, and order pricing remains authoritative.
