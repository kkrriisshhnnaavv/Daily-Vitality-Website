# Daily Vitality — website build brief (Astro) · v5 (earth: ivory + sage + espresso, Cormorant Garamond + Alex Brush, bundles only, since 18 Dec 2026)

Health-education brand selling ebooks to a **Western audience (US/UK/EU), priced in USD**.
v5 (18 Dec 2026) is a warm "earth" look: ivory paper, sage and taupe, espresso type, antique-gold accents, an immersive video story on the home page. Earlier looks: v4 light glass navy/blue (30 Nov), blue #2c5291, dark navy, slate + neon green. Live domain: getdailyvitality.com.
The first build is preserved in git commit `13997d9`.

---

## 1. Folder contents

| Path | What it is |
|---|---|
| `assets/logo.png`, `assets/covers/*` | **Originals** (navy/gold). Source material only, never shown on the site. |
| `assets/books/*.png` | Real covers exported from the five Daily Vitality Word files (navy/gold). |
| `scripts/real-covers.mjs` | Turns `assets/books/*` into site covers (descriptive paragraph painted out, topic only) + the surprise cover → `src/assets/covers/`. |
| `scripts/make-logo.mjs` | The logo (since 21 Dec 2026): the original round seal recoloured to espresso + gold. Full seal for covers/Instagram/Payhip; the seal's DV in a plain ring + "DAILY *Vitality*" for the nav, footer and favicons. Writes `src/assets/brand/logo-lockup.svg`, favicons, `public/email-logo.png`, `brand/logo/*`. (`scripts/make-covers.mjs` makes the old navy seal: do not run it, it overwrites the favicons.) |
| `public/video/hero-loop.mp4` | The home page's fixed background scene (15 s ping-pong loop made from `assets/video/hero-meditate.mp4`). Licence of the source clip still to confirm. Older clips live in `assets/video/` (not deployed). |
| `src/assets/earth/*` | The covers the site shows: the real covers recoloured by `scripts/earth-covers.mjs` (reads `src/assets/covers/`, the navy originals). |
| `src/assets/journal/*`, `src/assets/shop-hero.jpg` | Journal photos (one per article, set as `heroImage` in each post) and the shop hero photo. |
| `brand/email-blocks.html` | Kit email header / free-guide / footer blocks; images live in `public/email/`. |
| `src/assets/logo.png`, `src/assets/covers/*` | What the site uses. |
| `reference/*` | Old funnel pages and screenshots. **Do not reuse the old page templates.** Reference only for facts (Kit form behaviour, book contents). |

## 2. Tech

- Astro (static), TypeScript, plain CSS custom properties, vanilla JS. **Three.js** is allowed for the immersive shop hero (lazy-loaded, with a CSS fallback).
- `astro:assets` for images. Blog = content collection in `src/content/blog/`.
- **All products and offers live in `src/data/ebooks.ts`.** Prices, titles, pairs, bundle, checkout links: edit only there.
- Cloudflare Workers static assets (`wrangler.jsonc`, deploys on push to `main`; workers.dev and preview URLs off). `npm run build` must pass with 0 errors/warnings.
- Security: headers live in `public/_headers`; `scripts/csp.mjs` (runs after `astro build`) hashes every inline script into a strict CSP. Never add inline `on*=` handlers or third-party `<script>` tags without adding the host to `scripts/csp.mjs`. Checkout links must be https on payhip.com / lemonsqueezy.com / gumroad.com (`canBuy` throws otherwise).
- Mobile-first (Instagram traffic).

## 3. Brand (v5, earth)

```
--ivory:  #F6F1E8   /* page background */      --cream: #EDE5D8  /* warm sections */
--sage:   #A6AA91   --olive: #626A51 (accent, free-guide band, upsell band)
--taupe:  #B9A995   --gold: #B69A65 (hairlines, dots)   --gold-d: #7A6235 (eyebrows)
--esp:    #39352F   /* primary buttons, ivory text */   --char: #292A27 (headings, footer)
--mut:    #5d574e   /* body text */                    --paper: #FBF8F2 (cards)
```
- Fonts: **Cormorant Garamond** (display, light 300) + **Alex Brush** (one script word per heading, `.script`) + **Inter** (body). Set in `astro.config.mjs` (`fonts`), downloaded at build and served from our own domain.
- v4 token names are kept as aliases (`--green` = olive, `--text` = charcoal) so components re-skin from `global.css`.
- Don't name a CSS class `.in`: it is the scroll-reveal state class (`.rv` → `.rv.in`).
- Feel: calm, editorial, premium. Floating ivory pill nav (`Header.astro`, clear over the home video, `.ondark` while the scene is dark). Home = one fixed video "world" whose light changes as you scroll (hero → word reveal → 3 story chapters → age dial → offer), then the pair finder and journal on solid ivory. Shop/product pages: lake photo hero, flat covers (`Cover.astro`) as a boxed set, olive bands. Journal: photo cards, topic filter, article TOC + reading progress. Charcoal footer.
- Book covers are the earth recolours in `src/assets/earth/`.
- Tagline: "Live longer. Live better."

## 4. Offer structure

- **No single-guide sales** (since 28 Nov 2026). Singles keep `price: null`; their pages sell the pair they belong to.
- **The 4 paid guides:** Metabolic Briefing (“Diabetes Is an Energy-Storage Crisis”, slug `early-metabolic-damage`), The Fasting Guide, The Protein Playbook, The Evidence-Based Supplement Framework. (The 30-Day Meal Framework was dropped on 1 Dec 2026.)
- **4 pairs ($15 each):** Metabolic Reset (Metabolic + Fasting), Strength & Fasting (Fasting + Protein), Muscle & Metabolism (Metabolic + Protein), Nutrition Essentials (Protein + Supplement).
- **Pair finder** (`BundleFinder.astro`, home + shop): 3 questions → one pair, with the Complete Collection as the upsell.
- **Complete Longevity Collection ($19):** all 4 paid guides **+ 1 surprise bonus ebook** (decided later by the owner). The free cheat sheet is NOT listed as a bonus, since everyone gets it.
- **Free:** The Longevity Blood Work Cheat Sheet, via email sign-up.
- No "was" prices or % savings, since the guides have no individual price.
- Buy buttons only become live with a price **and** an allowed `https://` checkout URL (Payhip / Lemon Squeezy / Gumroad).

## 5. Pages

Public (in nav/sitemap): `/` · `/shop` · `/shop/[slug]` (guides and pairs) · `/blog` · `/blog/[slug]` · `/about` · `/privacy` · `/terms` · `/disclaimer`.

**Hidden Instagram funnel** (sent only by the Instagram comment bot, never linked from the site):
- `/ig/free-guide`: landing page with the Kit form → redirects to `/ig/thanks`.
- `/ig/thanks`: thank-you + Complete Collection upsell. Opens only right after a sign-up (session flag); otherwise redirects to `/`.
- Both: `noindex, nofollow`, excluded from the sitemap, disallowed in `robots.txt`, no site nav.
- On the public site the free guide is offered with an inline sign-up form that shows an on-page success message (no redirect).

Kit form ID `10235182`: `fetch` POST to `https://app.kit.com/forms/10235182/subscriptions`, field `email_address`, `mode: 'no-cors'`, `form.submit()` fallback. Consent line under every form.

## 6. Quality bar

- Lighthouse 90+ mobile targets; Three.js must not block first paint.
- Semantic HTML, alt text, visible focus, AA contrast, `prefers-reduced-motion` respected (no 3D motion, no scroll animation).
- Per-page title, description, OG + Twitter tags, canonical. `site` in `astro.config.mjs`. Sitemap via @astrojs/sitemap; `/llms.txt` is generated from ebooks.ts + blog; Google/Bing verification codes go in `src/config.ts`.
- Health copy: educational, no cure/treatment claims, disclaimer in the footer and on product pages. **Never invent testimonials, ratings, sales or subscriber numbers.**

## 7. Working style

Build → `npm run build` → fix all errors/warnings → verify in the browser at phone and desktop sizes → keep the README's TODO list current.
