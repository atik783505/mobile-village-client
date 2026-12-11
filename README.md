# Mobile Village — Client

Next.js frontend for the Mobile Village mobile phone shop. Cash on Delivery only.

## Changelog
### v1.10.0 — 11 December 2026
- Admin sales chart din/mash onujayi: reports page-e Daily (last 30 days) / Monthly (last 12 months) toggle + Revenue/Orders toggle, lightweight bar chart (notun library na). Revenue sudhu DELIVERED order theke (COD collection, honest), orders cancelled bad diye; bucket Asia/Dhaka, order placed date onujayi, faka din/mash 0 dekhabe. Server GET /api/orders/admin/reports ekhon daily[] + monthly[] series dey (legacy 14-day field oporibortito).
- Coupon code share banner: admin coupons page theke featured banner banate parbe (existing active coupon bachai, banner text, expiry, active toggle) — coupon na thakle/inactive/expired hole banner banano jabe na. Home page-er upore banner, customer tap kore code copy korte parbe (discount/min order/expiry shoho). Banner ba coupon expire/inactive/usage sesh hole public GET /api/coupons/banner auto-hide kore (data: null), dead code dekhabe na. CouponBanner table lazy-create, db push lage na. NOT deployed yet — GitHub push [skip deploy], deploy user bolle hobe.
### v1.9.0 — 11 December 2026
- Full order status history log: proti status bodol (PENDING/PREORDER/CONFIRMED/PACKED/SHIPPED/DELIVERED/CANCELLED) record hoy ke (admin/customer/system), kokhon, karon/note shoho. OrderStatusHistory table lazy-create (db push lage na), order create/guest/admin status/customer cancel sob jayga theke record. API: GET /api/orders/:orderId/history (customer nijer), GET /api/orders/admin/:orderId/history, my-orders + admin list-e statusHistory, guest tracking timeline-e asol tarikh + history. UI: admin order History expand, customer timeline-e date + full history, track-order-e date. NOT deployed yet — GitHub push [skip deploy], deploy user bolle hobe.
### v1.8.0 — 11 December 2026
- Guest order tracking by phone + order code (login chara): POST /api/orders/track (BD 11-digit validation, +88 normalize, phone+code both match, generic 404, rate limit 10/10min, masked address/phone), /track-order page with status timeline/items/total/estimate, navbar/footer Track link, checkout success-e code save korar nirdesh. NOT deployed yet — GitHub push [skip deploy], deploy user bolle hobe.
### v1.7.1 — 10 December 2026
- Customer order cancellation: user dashboard orders list + detail-e Cancel Order button (confirm dialog, optional reason, spinner/toast), sudhu PENDING/PREORDER status-e; CONFIRMED hole dokan-e call korte bola hoy. Server PATCH /api/orders/:orderId/cancel (token + ownership check), stock + coupon use exactly-once restore (admin cancel-eo coupon restore ekhon), cancel audit log (ke/kokhon/karon), customer cancel-o 3-cancel auto-blacklist-e gonona hoy
### v1.7.0 — 10 December 2026
- Strict Bangladeshi phone validation everywhere (guest/logged-in order, repair, trade-in, profile): exactly 11 digits 01[3-9]XXXXXXXX, optional +88/88 prefix normalised; wrong length, foreign code, 010/011/012 prefix, landline or letters rejected with a Banglish message showing the 017XXXXXXXX format
- Fake-number blacklist: BlacklistedPhone table (created lazily, no manual db push needed; model also in schema.prisma), admin page /dashboard/admin/blacklist to add/remove, order/repair/trade-in blocked with a friendly message, auto-blacklist after 3 cancelled orders from the same number (admin can remove)
### v1.3.0 — 9 December 2026
- Typography: Inter + Hind Siliguri (Bangla) via next/font, readable sizes/line-height
- Light mode enforced app-wide (color-scheme: light, no dark media query) so phone dark mode cannot break layout
- Home page product discovery: Featured, Trending, New Arrivals and category-wise sections with consistent product cards (price/discount/stock/Add to Cart), skeletons and honest empty state
- Dynamic categories from real product data (GET /api/categories) on home + navbar, linking to filtered shop
- Navbar: all links functional (Home, Shop, Categories dropdown, Quick Links, About, search, wishlist, cart); dead /categories, /quick-links, /account/settings removed
- Profile management in hamburger menu + /dashboard/user/profile: view/edit name, photo, phone, address, change password, orders/wishlist links (GET/PATCH /api/users/me, token auth)
- Guest checkout and COD unchanged; [skip deploy] rule kept (only last push deploys)

### v1.2.0 — 9 December 2026
- Footer cleaned: removed fake phone/email/address/social links; policy links added
- Metadata title "Mobile Village — Mobile Shop" + OpenGraph (was "Create Next App")
- Hero: phone-shop copy with CSS phone mock (no stock photo)
- Removed hardcoded fake testimonials and fake newsletter signup; honest service promises + flash-sale CTA
- New pages: /about, /terms, /privacy, /returns, error and not-found pages
- Checkout delivery area: Inside Dhaka ৳60 / Outside Dhaka ৳120, included in total
- API calls now send x-session-token; reviews via server action with Verified Purchase badge
- aria-labels on cart/menu/search; vercel.json [skip deploy] rule (only last push deploys)

Run: `npm install && npm run dev` (needs .env — see .env.example).

## v1.5.0 (2026-12-09)
- Role separation: admin cannot wishlist/cart/checkout/repair/trade-in/review; customer blocked from admin, admin redirected from customer pages.
- Product delete archives products with orders (order history intact, restore from admin list), friendly errors, no raw Prisma errors.
- Admin order fulfilment next-step buttons matching server transitions.
- Admin repairs/trade-ins pages, customer my repairs/trade-ins, checkout guest-cart sync + BD phone validation, dynamic categories/brands, honest copy, home single-fetch + lazy images + search debounce.

## v1.6.0 (2026-12-09)
- AI shop assistant: floating chat (Bangla/Banglish/English), suggested questions, real product cards in chat with View/Add to Cart (guest cart works, admin sees no cart button), typing indicator and honest error fallback. Answers come from the server AI endpoint grounded in the real product database (Groq primary, Gemini fallback, rule-based fallback).
- Admin: "AI diye description lekho" button on Add Product fills short/full description from name/brand/category/specs.


## v1.6.1 (2026-12-09)
- AI chat UX: message text wraps below (break-words/overflow-wrap anywhere, no horizontal overflow), bubbles user-right/AI-left, product cards fit 360px mobile width.
- Add to Cart instant feedback everywhere (AI chat, product cards, product page): optimistic Adding…/Added ✓ button, cart badge updates immediately, "Cart-e add hoyeche" toast on tap; server runs in background and failure reverts badge + error toast.
