// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// TODO: replace with the real domain once it is bought.
export default defineConfig({
  site: 'https://getdailyvitality.com',
  output: 'static',
  trailingSlash: 'ignore',
  // The shop's Three.js scene (~540 kB, ~140 kB gzipped) is lazy-loaded after first paint.
  vite: { build: { chunkSizeWarningLimit: 600 } },
  integrations: [
    sitemap({ filter: (page) => !page.includes('/ig/') }),
  ],
});
