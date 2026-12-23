/**
 * /llms.txt — a plain-text map of the site for AI assistants (llmstxt.org format).
 * Built from ebooks.ts and the blog, so it never goes out of date.
 */
import type { APIRoute } from 'astro';
import { SITE } from '../config';
import { freeGuide, paidEbooks, pairs, collection, booksOf, formatPrice } from '../data/ebooks';
import { getPosts } from '../lib/posts';

export const GET: APIRoute = async ({ site }) => {
  const u = (path: string) => new URL(path, site).href;
  const posts = await getPosts();
  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description} ${SITE.tagline}`,
    '',
    'Daily Vitality publishes short, evidence-led health-education ebooks (PDF) for adults in the US, UK and EU, priced in USD.',
    'The content is educational only: it does not diagnose or treat any condition and is not medical advice.',
    'Guides are sold in bundles (four pairs and a complete collection), not one by one. One guide is free via email sign-up.',
    '',
    '## Main pages',
    `- [Home](${u('/')}): overview and the free guide sign-up`,
    `- [Shop](${u('/shop/')}): all bundles and what each guide covers`,
    `- [Blog](${u('/blog/')}): free articles`,
    `- [About](${u('/about/')}): who we are and how the guides are written`,
    '',
    '## Free guide',
    `- [${freeGuide.title}](${u('/#free-guide')}): ${freeGuide.pitch}`,
    '',
    '## Bundles',
    ...pairs.map((p) => `- [${p.title}](${u(`/shop/${p.slug}/`)}) (${formatPrice(p.price)}): ${booksOf(p).map((b) => b.title).join(' + ')}. ${p.tagline}`),
    `- [${collection.title}](${u(`/shop/${collection.slug}/`)}) (${formatPrice(collection.price)}): ${collection.intro}`,
    '',
    '## Guides',
    ...paidEbooks.map((b) => `- [${b.title}](${u(`/shop/${b.slug}/`)}): ${b.pitch}`),
    '',
    '## Articles',
    ...posts.map((p) => `- [${p.data.title}](${u(`/blog/${p.id}/`)}): ${p.data.description}`),
    '',
    '## Optional',
    `- [Disclaimer](${u('/disclaimer/')})`,
    `- [Privacy](${u('/privacy/')})`,
    `- [Terms](${u('/terms/')})`,
    `- [Sitemap](${u('/sitemap-index.xml')})`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
