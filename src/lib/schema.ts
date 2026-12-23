/** schema.org nodes shared by article and product pages. Only state what the page itself shows. */
import { SITE } from '../config';

export const ORG = { '@id': 'https://getdailyvitality.com/#org' };

export function breadcrumbs(site: URL, trail: [name: string, path: string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [[SITE.name, '/'] as [string, string], ...trail].map(([name, path], i) => ({
      '@type': 'ListItem', position: i + 1, name, item: new URL(path, site).href,
    })),
  };
}

/** Cut a description at a word, never mid-word. */
export function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:.]+$/, '')}…`;
}
