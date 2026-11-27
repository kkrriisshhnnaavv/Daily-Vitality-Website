# Daily Vitality — website build brief (Astro) · v2 (navy/white palette since Nov 2026)

Health-education brand selling ebooks to a **Western audience (US/UK/EU), priced in USD**.
v2 (Nov 2026) replaced the original navy/gold brief with new pages and offers. The palette is now mid-dark navy + white with a sky-blue accent (it was slate + neon green until 27 Nov 2026).
The first build is preserved in git commit `13997d9`.

---

## 1. Folder contents

| Path | What it is |
|---|---|
| `assets/logo.png`, `assets/covers/*` | **Originals** (navy/gold). Source material only, never shown on the site. |
| `scripts/make-covers.mjs` | Regenerates the brand-coloured logo, favicon and all covers into `src/assets/` + `public/`. Cover wording lives in this script. Run `node scripts/make-covers.mjs`. |
| `src/assets/logo.png`, `src/assets/covers/*` | Generated, navy/white/sky blue. These are what the site uses. |
| `reference/*` | Old funnel pages and screenshots. **Do not reuse the old page templates.** Reference only for facts (Kit form behaviour, book contents). |

## 2. Tech

- Astro (static), TypeScript, plain CSS custom properties, vanilla JS. **Three.js** is allowed for the immersive shop hero (lazy-loaded, with a CSS fallback).
- `astro:assets` for images. Blog = content collection in `src/content/blog/`.
- **All products and offers live in `src/data/ebooks.ts`.** Prices, titles, pairs, bundle, checkout links: edit only there.
- Netlify (static), `netlify.toml`. `npm run build` must pass with 0 errors/warnings.
- Mobile-first (Instagram traffic).

## 3. Brand (v2)

```
--bg:      #16294a   /* page background (mid-dark navy) */
--surface: #1d3560   /* cards */
--green:   #7db2ff   /* accent: sky blue (token name kept from v2) */
--green-2: #4f8fea   /* darker accent */
--text:    #ffffff   /* headings */
--mut:     #b9c7e0   /* body text */
--grad:    #ffffff -> #dbe7ff  /* white primary buttons, navy text */
--line:    rgba(255,255,255,.1)
```
- Fonts: **Space Grotesk** (display: bold, tight tracking, tight leading) + **Inter** (body). Google Fonts, `display=swap`.
- Feel: dark, premium, cinematic. Faint 40px grid overlays, giant low-opacity background words, outlined (text-stroke) sky-blue headline words with a solid sky-blue full stop, glass header, soft blue glow micro-interactions, scroll-triggered reveals, 3D depth.
- Logo: the DV emblem recoloured white and sky blue on navy + wordmark "DAILY VITALITY".
- Tagline: "Live longer. Live better."
- No gold anywhere on the site.

## 4. Offer structure

- **Singles:** 4 paid guides, each with its own price.
- **Pairs (fixed, ~20% off):** Metabolic Reset = Early Metabolic Damage + 30-Day Meal Framework; Strength & Fasting = The Fasting Guide + The Protein Playbook.
- **Complete Longevity Collection (~45% off):** all 4 paid guides **+ the free Blood Work Cheat Sheet + 1 surprise bonus ebook** (which book is decided later by the owner).
- **Free:** The Longevity Blood Work Cheat Sheet, via email sign-up.
- Starting prices (owner will edit): singles $17–19, pairs $27–29, collection $39.
- `price: null` → "Price coming soon"; Buy buttons only become live with a price **and** an `https://` checkout URL.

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
- Per-page title, description, OG image, canonical. `site` in `astro.config.mjs`.
- Health copy: educational, no cure/treatment claims, disclaimer in the footer and on product pages. **Never invent testimonials, ratings, sales or subscriber numbers.**

## 7. Working style

Build → `npm run build` → fix all errors/warnings → verify in the browser at phone and desktop sizes → keep the README's TODO list current.
