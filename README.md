# Daily Vitality website (v2)

Static Astro site: home, an immersive 3D shop, product pages, blog, legal pages, plus a **hidden Instagram funnel**.
Earth design (ivory, sage, espresso). Hosted on Cloudflare Workers. Prices in USD.

The first (navy/gold) build is saved in git commit `13997d9`.

## Run it locally

Needs **Node.js 22+**.

```bash
npm install        # first time only
npm run dev        # http://localhost:4321
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/
```

## Where things live

| What | File |
|---|---|
| **Products, prices, pairs, bundle, checkout links** | `src/data/ebooks.ts` (the only place to edit them) |
| Kit form ID, Instagram URL, contact email, funnel paths | `src/config.ts` |
| Site domain | `astro.config.mjs` → `site` (also update `public/robots.txt`) |
| Colours, fonts, shared styles | `src/styles/global.css` |
| Logo + favicons (monogram) | `scripts/make-logo.mjs` |
| Blog posts | `src/content/blog/*.md` |
| 3D shop scene | `src/components/ShopScene.astro` + `src/lib/shop-scene.ts` |

## Pages

**Public:** `/` · `/shop` · `/shop/<guide>` · `/shop/metabolic-reset-pair` · `/shop/strength-and-fasting-pair` ·
`/shop/complete-collection` · `/blog` · `/blog/<post>` · `/about` · `/privacy` · `/terms` · `/disclaimer`.

**Hidden Instagram funnel** (for your comment bot only):

| Link to send | What it is |
|---|---|
| `https://<your-domain>/ig/free-guide` | Landing page with the email form |
| `/ig/thanks` | Thank-you + collection upsell. **Don't send this link**: people reach it automatically after signing up. |

How they're kept off the public site:
- No link to them anywhere on the site.
- `noindex, nofollow` meta tag **and** an `X-Robots-Tag` header (`public/_headers`), excluded from the sitemap, disallowed in `robots.txt`.
- `/ig/thanks` only opens straight after a sign-up (a flag in the browser session). Anyone who opens it directly is sent to the home page.
- Note: anyone who *has* the `/ig/free-guide` link can open it. That's intended, so the bot link works.

Tip: add a tracking tag to the bot link, e.g. `/ig/free-guide?utm_source=instagram&utm_medium=dm`, so you can see sign-ups in analytics later.

On the public site, the free guide is offered with an inline form (home page, shop page and the end of each blog post).
It shows a "Check your inbox" message in place instead of redirecting.

## Offers and prices

All in `src/data/ebooks.ts`. Starting prices came from market research (Nov 2026): mainstream fasting/nutrition ebooks
sell for ~$10–13, and independent specialist PDFs for ~$12–45. Bundle guidance is ~15–20% off for a 2-pack and deeper for a full set.

Since 28 Nov 2026 guides are **not sold one by one**, only in bundles:

| Offer | Price | Notes |
|---|---|---|
| Metabolic Reset Pair (Metabolic + Fasting) | $15 | |
| Strength & Fasting Pair (Fasting + Protein) | $15 | |
| Muscle & Metabolism Pair (Metabolic + Protein) | $15 | |
| Nutrition Essentials Pair (Protein + Supplement) | $15 | |
| Complete Longevity Collection | $19 | 4 guides + surprise ebook |
| Blood Work Cheat Sheet | Free | via email sign-up |
| Single guides | not sold | `price: null`; each guide page sells its pair |

- Change any `price` in `ebooks.ts`. "Was" prices and "save X%" badges only appear if single guides get a price again.
- Set each `checkoutUrl` to the full `https://` link from Payhip / Gumroad / Lemon Squeezy. **Buy buttons stay greyed out ("· soon") until a link is set.**
- `price: null` shows "Price coming soon".
- The surprise bonus is `surprise` in `ebooks.ts`. Deliver whichever ebook you choose through your checkout provider's collection product.

## Covers and logo

`scripts/make-covers.mjs` generates the navy/sky-blue covers (with no "Indian" wording) and the recoloured logo from the
originals in `assets/`. To change cover text, edit the `COVERS` array and run:

```bash
node scripts/make-covers.mjs
```

It uses the Windows fonts Bahnschrift and Segoe UI. On a Mac or Linux machine, change the font names in the script.
**Your actual PDF files still have the old covers.** Update them to match before selling.

## Add a blog post

Create `src/content/blog/my-post.md`:

```md
---
title: "Post title"
description: "One or two sentences for cards, search results and RSS."
tag: "Protein"            # optional label
pubDate: 2026-12-01
# heroImage: ../../assets/blog/photo.jpg   # optional
draft: false
---
Your article in Markdown…
```

It appears on `/blog`, on the home page, and in `/rss.xml` after the next deploy. `draft: true` hides it from the live site.

## Deploy (Cloudflare Workers)

Cloudflare builds and deploys every push to `main` (deploy command `npx wrangler deploy`; `wrangler.jsonc` runs `npm run build` and serves `dist/`).
Security headers are in `public/_headers`; the CSP is generated after each build by `scripts/csp.mjs`.
Local check of the real headers: `npx wrangler dev` (port 8787).

## Remaining TODOs

**First Edition waitlist (on since 21 Dec 2026, `WAITLIST` in `src/config.ts`)**
- [ ] Kit (free plan): the existing form 10235182 is the waitlist. Create a custom field `pair_choice` so the pair finder's "Notify me first" sign-ups record their pair.
- [ ] Kit: update the form's incentive/welcome email to say "You're on the First Edition list" (24-hour head start, sealed Founders' Bonus for the first 500 orders).
- [ ] Launch day: Kit broadcast to the whole list with the private Payhip links. 24–48 h later put the links in `src/data/ebooks.ts` and set `WAITLIST = false`.
- [ ] Payhip: keep products hidden until the public launch; add the Founders' Bonus file to each product and remove it after 500 orders.
- [ ] Re-export `brand/email-blocks.html` images and the Kit email header with the new logo (`public/email-logo.png` is already updated).

**Before launch**
- [ ] `src/data/ebooks.ts`: set the Payhip `checkoutUrl` for the 4 pairs and the collection (guides aren't sold singly).
- [ ] Kit: paste the blocks from `brand/email-blocks.html` into the welcome email, and set the download link.
- [ ] `src/data/ebooks.ts`: confirm or adjust prices.
- [ ] Decide the **surprise bonus ebook** and set up the collection product so it includes it.
- [ ] `src/config.ts`: real Instagram URL and contact email.
- [x] Domain `getdailyvitality.com` on Cloudflare (registrar GoDaddy, nameservers Cloudflare), served by the Worker.
- [x] Cloudflare (23 Dec 2026): Always Use HTTPS, TLS 1.2+, www → apex 301, firewall rules (scanner paths, non-GET requests, attack tools), rate limit (60 requests / 10 s per visitor, `/_astro/` excluded), Crawler Hints. Bot Fight Mode is off on purpose: it can't exempt good crawlers on the Free plan and its script breaks our CSP.
- [ ] Email: the domain has no MX record, so `hello@getdailyvitality.com` can't receive mail. Set up Cloudflare Email Routing or a mailbox.
- [ ] DNSSEC: enable in Cloudflare, then add the DS record at GoDaddy.
- [x] Google Search Console: verified, sitemap read (21 pages), 14 indexed on 18 Dec 2026; the 7 guide/pair pages were still waiting to be crawled.
- [ ] Bing Webmaster Tools: import from Search Console.
- [ ] Journal photos are only ~380 px wide: replace with 1200 px+ versions (Google Discover and share previews).
- [ ] Delete the old Netlify site (thedailyvitality.netlify.app).
- [ ] 2FA on Cloudflare, GitHub, GoDaddy, Kit, Payhip; GitHub "Keep my email private"; Kit double opt-in.
- [ ] Point the Instagram bot at `/ig/free-guide`.
- [ ] Check the Kit automation sends the PDF, and the welcome email's "See the bundle" button links to `/shop/complete-collection`.
- [ ] The welcome email still uses the old navy/gold style. Restyle it in Kit to match the earth palette.

**Design (v5 earth, 18 Dec 2026)**
- [ ] Confirm the licence of the home video source (`assets/video/hero-meditate.mp4` → `public/video/hero-loop.mp4`, 4.3 MB). Phones get `hero-loop-mobile.mp4` (1.1 MB); re-encode it if the clip changes.
- [ ] The shop hero photo (`src/assets/shop-hero.jpg`) shows book titles we don't sell (“The Longevity Blueprint”, “Sleep & Recovery”…). Replace or retouch before launch.
- [ ] Journal photos are only ~380 px wide (cut from a collage). Swap in full-size exports with the same file names in `src/assets/journal/`.
- [ ] The downloadable ebook PDFs still use the old navy/gold covers; the site shows earth recolours.
- Older ambient clips (water, leaves, palm, dawn-lake) moved to `assets/video/` and are no longer deployed.

**Search & discovery**
- [x] XML sitemap (`/sitemap-index.xml`), `robots.txt`, `/llms.txt`, Open Graph + Twitter tags, Organization/WebSite structured data.
- [ ] Bing Webmaster Tools: "Import from Google Search Console" (or HTML meta tag → `bingVerification`), then submit the sitemap.
- [ ] Check share previews with the Facebook Sharing Debugger / LinkedIn Post Inspector after the first deploy.

**Content**
- [ ] `/about`: the TODO notes are gone; add who is behind the brand (name, credentials, who reviews the guides).
- [ ] Review the product copy in `ebooks.ts` (intros, "what's inside", "who it's for").
- [ ] Review the five journal posts. Their claims are sourced and linked, but have a qualified person check them before publishing.

**Legal (templates, not legal advice)**
- [ ] `/privacy`, `/terms`: no TODO notes are shown any more. Before selling, add the business name and address, the checkout provider and the refund policy (UK/EU 14-day digital-content rule), and have all legal pages reviewed.
- [ ] Add a cookie banner if you add analytics or ad cookies.
