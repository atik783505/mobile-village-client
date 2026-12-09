# Mobile Village — Client

Next.js frontend for the Mobile Village mobile phone shop. Cash on Delivery only.

## Changelog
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
