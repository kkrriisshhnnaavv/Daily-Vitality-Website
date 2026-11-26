# Daily Vitality — website build brief (Astro)

You are building the website for **Daily Vitality**, a health-education brand that sells ebooks to a **Western audience (US/UK/EU), priced in USD**. The site is the single home for everything: the Instagram free-guide funnel, the ebook shop, bundles, and a blog that the newsletter links to.

Read this whole file before writing code. Everything you need is in this folder.

---

## 1. Folder contents

| Path | What it is |
|---|---|
| `assets/logo.png` | Daily Vitality emblem (gold + ivory on navy, 360×360). Navy background is `#071629`. |
| `assets/covers/cover-*.jpg` | Flat ebook covers, 910×1287. `blood` = free guide; `meta`, `fast`, `protein`, `meal` = paid ebooks. |
| `reference/hero-layout-reference.png` | **Layout inspiration only** for the home hero (big two-line headline, card hanging from a lanyard on the right, stats row). Do not copy its text, name, photo or green colour. |
| `reference/current-free-guide.html` | The live, working funnel landing page. Reuse its copy, structure, 3D CSS book effect and **Kit form submit script**. |
| `reference/current-thank-you.html` | The live thank-you / bundle upsell page. Reuse its copy and structure. |
| `reference/welcome-email-style.png` | The brand's email style, for visual consistency. |

---

## 2. Tech

- **Astro** (latest), static output. TypeScript. No UI framework needed; plain `.astro` components + a little vanilla JS.
- Styling: plain CSS with custom properties in a global stylesheet (or scoped component styles). No Tailwind unless it clearly helps.
- Use `astro:assets` `<Image />` for covers and the logo (responsive, optimised).
- Blog: **Astro content collections** with Markdown files in `src/content/blog/`. Adding a post must be as simple as dropping in a new `.md` file.
- Products: one data file, `src/data/ebooks.ts`, that every page reads. Titles, prices, descriptions, covers and checkout links must be editable **only** there.
- Hosting: **Netlify** (static). Add `netlify.toml`. Must also build cleanly with `npm run build`.
- Mobile-first. Most visitors arrive from Instagram on a phone.

---

## 3. Brand

**Colours** (use exactly these; no green or other accents):
```
--navy:   #0E192B   /* primary dark background, headings on light */
--navy-2: #071629   /* deepest navy; matches logo background */
--gold:   #C49A60   /* accent, buttons on dark, highlights */
--gold-d: #8F6B35   /* gold text on light backgrounds */
--ivory:  #F7F4EC   /* light section background */
--paper:  #FFFDF8   /* cards / light surfaces */
--ink:    #0E192B
--mut:    #4B5566   /* body text on light */
--line:   rgba(14,25,43,.14)
```
**Fonts:** Newsreader (serif; headings, can use italic for emphasis) + Inter (sans; body and UI). Load from Google Fonts with `display=swap`.

**Feel:** premium, calm, evidence-led, like a well-designed publication. Generous whitespace, thin gold rules, small uppercase letter-spaced labels (see the reference HTML). Dark navy hero, alternating with ivory sections.

**Tagline:** "Live longer. Live better."

---

## 4. Pages

### `/` — Home
1. **Header:** logo (small emblem) + "Daily Vitality" wordmark left; nav right: Shop · Free Guide · Blog · About. On mobile, a simple menu toggle.
2. **Hero** (layout inspired by `hero-layout-reference.png`, rebuilt in our colours):
   - Small gold label: `● EVIDENCE-LED HEALTH GUIDES`
   - Two-line headline: line 1 solid ivory, line 2 **outlined gold** (text-stroke) with a gold full stop. Suggested: **"LIVE LONGER." / "LIVE BETTER."** (or similar; keep it short and bold).
   - One-sentence intro, e.g. "Practical guides to help you understand your numbers and build better everyday health habits."
   - Buttons: primary gold **Get the free guide** → `/free-guide`; secondary text button **Browse the guides** → `/shop`.
   - Right side: a **card hanging from a lanyard** (navy strap with a subtle gold line, clip, card) showing the free-guide cover (`cover-blood.jpg`), with a small caption on the card: "Free guide · The Longevity Blood Work Cheat Sheet". Gentle idle sway animation; tilt slightly toward the cursor on desktop. Respect `prefers-reduced-motion`.
   - Stats row under the buttons. **Use true facts only**, e.g. "5 guides", "Free starter guide", "Instant PDF download". **Never invent subscriber counts, sales numbers, ratings or testimonials.**
3. **Free guide strip:** short pitch + email form (same Kit form as `/free-guide`).
4. **The guides:** grid of the 4 paid ebooks as 3D books (reuse the CSS book effect from the reference HTML), each linking to its product page.
5. **Bundle feature:** all 4 guides, bundle price vs. separate total (computed from `ebooks.ts`), Buy button.
6. **Latest from the blog:** 3 most recent posts (hide this section if there are none).
7. **Footer:** logo, tagline, links (Shop, Free Guide, Blog, About, Privacy, Terms, Disclaimer), Instagram link placeholder, medical disclaimer line, © year.

### `/free-guide` — Instagram funnel landing page
- Port `reference/current-free-guide.html` as faithfully as possible (copy, sections, 3D book, two email forms).
- **No header nav and no footer links except legal ones.** The page has one job: collect the email.
- Kit form: **form ID `10235182`**. Keep the existing submit behaviour: `fetch` POST to `https://app.kit.com/forms/10235182/subscriptions` with field `email_address` (`mode: 'no-cors'`), then redirect to `/thank-you`, with `form.submit()` as a fallback. Keep the form ID in one config constant (`src/config.ts`).
- Add a consent line under the button: "You'll also get the Daily Vitality newsletter. Unsubscribe anytime." (needed for UK/EU readers).

### `/thank-you` — Bundle upsell
- Port `reference/current-thank-you.html` (confirmation message + bundle offer).
- Minimal header (logo only), no nav. Prices and checkout link come from `ebooks.ts`.

### `/shop` — All guides + bundle
- Bundle card at the top, then a grid of the 4 paid ebooks (cover, title, one-line pitch, price, Buy button). The free guide is shown as a card that links to `/free-guide`.

### `/shop/[slug]` — Product page (one per ebook, generated from `ebooks.ts`)
- Large 3D cover, title, subtitle, price, Buy button, "What's inside" list, "Who it's for", a short FAQ (format, delivery, "Is this medical advice? No…"), and a bundle cross-sell.

### `/blog` and `/blog/[slug]`
- Index: post cards (title, date, excerpt, optional cover image). Post page: clean long-form reading layout (max ~68ch), date, reading time, and a free-guide sign-up box at the end.
- Frontmatter schema: `title`, `description`, `pubDate`, `updatedDate?`, `heroImage?`, `draft?`.
- Create **one example post** in `src/content/blog/` marked as `draft: true`, so the structure is shown without publishing filler.
- Generate an RSS feed (`@astrojs/rss`) and a sitemap (`@astrojs/sitemap`).

### `/about`, `/privacy`, `/terms`, `/disclaimer`
- About: a short brand story with placeholder text clearly marked `TODO`.
- Legal pages: sensible templates with `TODO` markers for the owner to review. **Don't present them as legal advice.**

---

## 5. Product data (`src/data/ebooks.ts`)

```ts
export const CURRENCY = 'USD';
export const ebooks = [
  { slug: 'longevity-blood-work-cheat-sheet', title: 'The Longevity Blood Work Cheat Sheet', free: true,  cover: 'cover-blood.jpg',   price: 0,    checkoutUrl: '' , /* subtitle, pitch, inside[], forWho */ },
  { slug: 'early-metabolic-damage',           title: 'Early Metabolic Damage',             free: false, cover: 'cover-meta.jpg',    price: null, checkoutUrl: 'TODO' },
  { slug: 'fasting-guide',                    title: 'The Fasting Guide',                  free: false, cover: 'cover-fast.jpg',    price: null, checkoutUrl: 'TODO' },
  { slug: 'protein-playbook',                 title: 'The Protein Playbook',               free: false, cover: 'cover-protein.jpg', price: null, checkoutUrl: 'TODO' },
  { slug: 'thirty-day-meal-framework',        title: 'The 30-Day Meal Framework',          free: false, cover: 'cover-meal.jpg',    price: null, checkoutUrl: 'TODO' },
];
export const bundle = { title: 'The Complete Longevity Collection', price: null, checkoutUrl: 'TODO' };
```
- Fill subtitles, pitches and "what's inside" lists from the copy in the two reference HTML files, **rewritten for a Western audience** (drop India-specific wording such as "Indian lab report", Indian festival names or Indian diets).
- `price: null` must render as "Price coming soon" with the Buy button disabled, so the site can go live before prices are set.
- Buy buttons open `checkoutUrl` (an external checkout such as Payhip, Gumroad or Lemon Squeezy).

**Note:** the cover images still carry the current titles (some say "Indian" or "India Edition"). That's expected; new covers will replace them later. Don't try to edit the images.

---

## 6. Quality bar
- Lighthouse: aim for 90+ on Performance, Accessibility, Best Practices and SEO on mobile.
- Semantic HTML, alt text on every image, visible focus states, AA contrast (gold on ivory is low-contrast, so use `--gold-d` for text on light backgrounds).
- Per-page `<title>`, meta description, Open Graph image (use a cover), canonical URL. Put the site URL in `astro.config.mjs` as `site` (placeholder `https://dailyvitality.com` until the domain is bought).
- Health copy: educational tone, no cure or treatment claims, medical disclaimer in the footer and on product pages.

---

## 7. Working style
1. Start with a short plan (file tree + components), then build.
2. Build in this order: layout/tokens → `/free-guide` + `/thank-you` (the live funnel) → home → shop + product pages → blog → about/legal.
3. Run `npm run build` at the end and fix all errors and warnings.
4. Finish with a short **README** covering: how to run locally, how to add a blog post, how to edit prices and checkout links, how to deploy to Netlify, and a list of every remaining `TODO`.
