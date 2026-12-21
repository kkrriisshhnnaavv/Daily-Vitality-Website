// Post-build: allow only the inline scripts we ship (by SHA-256 hash) and write the
// Content-Security-Policy into dist/_headers. Any injected script is then blocked.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const DIST = 'dist';
const htmlFiles = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
});

const hashes = new Set();
for (const file of htmlFiles(DIST)) {
  const html = readFileSync(file, 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /application\/ld\+json/.test(attrs) || !body.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}
if (!hashes.size) throw new Error('csp: no inline scripts found; is dist/ built?');

const csp = [
  "default-src 'self'",
  `script-src 'self' https://static.cloudflareinsights.com ${[...hashes].sort().join(' ')}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // style="" attributes; no script risk
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' https://app.kit.com https://cloudflareinsights.com", // Cloudflare Web Analytics beacon
  "form-action 'self' https://app.kit.com",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

const headers = join(DIST, '_headers');
const current = readFileSync(headers, 'utf8');
writeFileSync(headers, current.replace(/^(\/\*\n)/m, `$1  Content-Security-Policy: ${csp}\n`));
console.log(`csp: ${hashes.size} inline script hashes written to ${headers}`);
