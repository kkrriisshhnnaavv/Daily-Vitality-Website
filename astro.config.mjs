// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

/** Last change date of an article, for the sitemap. */
const postDate = (/** @type {string} */ slug) => {
  const md = readFileSync(`src/content/blog/${slug}.md`, 'utf8');
  return new Date((md.match(/^updatedDate: *(\S+)/m) ?? md.match(/^pubDate: *(\S+)/m))?.[1] ?? '').toISOString();
};

export default defineConfig({
  site: 'https://getdailyvitality.com',
  output: 'static',
  trailingSlash: 'ignore',
  // The shop's Three.js scene (~540 kB, ~140 kB gzipped) is lazy-loaded after first paint.
  vite: { build: { chunkSizeWarningLimit: 600 } },
  // Google Fonts files are downloaded at build time and served from our own domain (faster, and no visitor data goes to Google).
  fonts: [
    { provider: fontProviders.google(), name: 'Cormorant Garamond', cssVariable: '--font-display', weights: [300, 400, 500], styles: ['normal', 'italic'], subsets: ['latin', 'latin-ext'], fallbacks: ['Georgia', 'serif'] },
    { provider: fontProviders.google(), name: 'Alex Brush', cssVariable: '--font-script', weights: [400], styles: ['normal'], subsets: ['latin'], fallbacks: ['cursive'] },
    { provider: fontProviders.google(), name: 'Inter', cssVariable: '--font-sans', weights: [400, 500, 600, 700], styles: ['normal'], subsets: ['latin', 'latin-ext'], fallbacks: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'] },
  ],
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/ig/'),
      serialize: (item) => {
        const slug = item.url.match(/\/blog\/([^/]+)\/$/)?.[1];
        return slug ? { ...item, lastmod: postDate(slug) } : item;
      },
    }),
  ],
});
