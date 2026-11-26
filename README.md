# Daily Vitality website

Static Astro site for Daily Vitality: the Instagram free-guide funnel, the ebook shop, bundles and the blog.
Hosted on Netlify. Prices are in USD.

## Run it locally

You need **Node.js 22 or newer**.

```bash
npm install        # first time only
npm run dev        # http://localhost:4321 (draft blog posts are visible here)
npm run build      # type-check + production build into dist/
npm run preview    # serve the built dist/ folder
```

## Where things live

| What | File |
|---|---|
| **Products, prices, checkout links** | `src/data/ebooks.ts` (the only place to edit them) |
| Kit form ID, Instagram URL, contact email | `src/config.ts` |
| Site domain (used for canonical URLs, sitemap, RSS) | `astro.config.mjs` → `site` |
| Colours, fonts, shared styles | `src/styles/global.css` |
| Blog posts | `src/content/blog/*.md` |
| Ebook covers / logo | `src/assets/` |
| Pages | `src/pages/` |

Pages: `/` · `/free-guide` (funnel, no nav) · `/thank-you` (bundle upsell, not indexed) · `/shop` · `/shop/<slug>` ·
`/blog` · `/blog/<slug>` · `/about` · `/privacy` · `/terms` · `/disclaimer` · `/rss.xml` · `/sitemap-index.xml`.

## Edit prices and checkout links

Open `src/data/ebooks.ts`.

- Set `price` to a number in USD, e.g. `price: 19`. While it is `null`, the site shows **"Price coming soon"** and the Buy button is disabled.
- Set `checkoutUrl` to the full checkout URL from Payhip / Gumroad / Lemon Squeezy, e.g. `'https://payhip.com/b/AbCd'`.
  The Buy button only becomes active when **both** a price and a real `https://` link are set.
- The bundle is at the bottom of the file (`bundle.price`, `bundle.checkoutUrl`). The "total if bought separately"
  and "you save" figures are calculated automatically once every guide has a price.
- Titles, subtitles, pitches, "What's inside" lists and "Who it's for" text are in the same file.

To replace a cover, overwrite the file in `src/assets/covers/` with the same name (or add a new file and update the
`cover` field and the import list in `ebooks.ts`).

## Add a blog post

1. Create a new file in `src/content/blog/`, e.g. `how-to-read-your-cholesterol.md`. The file name becomes the URL
   (`/blog/how-to-read-your-cholesterol`).
2. Start it with this frontmatter, then write the article in Markdown below it:

   ```md
   ---
   title: "How to read your cholesterol results"
   description: "One or two sentences used on cards, in search results and in the RSS feed."
   pubDate: 2026-12-01
   # updatedDate: 2026-12-10        # optional
   # heroImage: ../../assets/blog/cholesterol.jpg   # optional, image stored in src/assets/blog/
   draft: false
   ---
   ```
3. Commit and push. Netlify rebuilds the site; the post appears on `/blog`, on the home page ("Latest from the blog"),
   and in `/rss.xml`.

`draft: true` hides a post from the live site (it still shows in `npm run dev`). The included
`example-post.md` is a draft that shows the structure; delete it when you publish your first real post.
The home page's blog section stays hidden until there is at least one published post.

## Deploy to Netlify

`netlify.toml` is already set up (build `npm run build`, publish `dist`, Node 22).

1. Push this folder to a GitHub/GitLab repository.
2. In Netlify: **Add new site → Import an existing project**, pick the repository. The settings are read from `netlify.toml`.
3. When the domain is bought: add it in Netlify (**Domain management**) and change `site` in `astro.config.mjs` to the
   real URL, so canonical links, Open Graph images, the sitemap and RSS use it.
4. Optional: submit `https://<your-domain>/sitemap-index.xml` in Google Search Console.

## The email form (Kit)

Both forms on `/free-guide`, the home page strip and the end of every blog post post to Kit form **10235182**
(`KIT_FORM_ID` in `src/config.ts`) using `fetch` with `mode: 'no-cors'`, then send the visitor to `/thank-you`.
If `fetch` fails, the form submits normally as a fallback. The guide itself is delivered by your Kit automation.

## Design notes

- Colours and fonts follow the brief exactly. One addition: `--gold-text` (`#8A6733`), a hair darker than `--gold-d`,
  is used for **small text** on ivory/paper because `--gold-d` measures 4.42:1 there, just under the WCAG AA minimum
  of 4.5:1. `--gold-d` is still used for rules and borders.
- Interactive pieces are plain Astro components with a little vanilla JS: the draggable lanyard card
  (`LanyardCard.astro`), the 3D stacked guide deck on the home page (`GuideStack.astro`), the FAQ accordion
  (`Accordion.astro`) and the CSS 3D book (`Book.astro`). All motion is switched off for visitors who set
  "reduce motion".

## Remaining TODOs

**Before launch**
- [ ] `src/data/ebooks.ts`: set `price` for the 4 paid guides and the bundle (all `null` now).
- [ ] `src/data/ebooks.ts`: set `checkoutUrl` for the 4 paid guides and the bundle (all `'TODO'` now).
- [ ] `src/config.ts`: real Instagram profile URL (`SITE.instagram`).
- [ ] `src/config.ts`: real contact email (`SITE.email`, currently `hello@dailyvitality.com`).
- [ ] `astro.config.mjs`: replace `https://dailyvitality.com` with the real domain.
- [ ] Check the Kit automation sends the PDF, and that Kit's own form settings don't redirect elsewhere.
- [ ] Delete or replace `src/content/blog/example-post.md` (draft).

**Content**
- [ ] `/about` (`src/pages/about.astro`): write the real brand story; replace the 4 `TODO` placeholders.
- [ ] Review the rewritten product copy in `ebooks.ts` (subtitles, pitches, "What's inside", "Who it's for"). It was
      adapted from the original Indian-edition pages for a Western audience.
- [ ] Replace the cover images once the new Western editions are ready (some still say "Indian" / "India Edition").

**Legal (templates only, not legal advice; have them reviewed)**
- [ ] `/privacy`: business legal name/address, checkout provider, analytics tools, retention periods, cookies, "Last updated" date.
- [ ] `/terms`: business legal name/address, checkout provider, refund policy (UK/EU 14-day digital content rule),
      limitation of liability, "Last updated" date.
- [ ] `/disclaimer`: review wording, "Last updated" date.
- [ ] If you add analytics or ad cookies, add a cookie consent banner for UK/EU visitors.
