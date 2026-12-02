/**
 * Turns the real book covers (assets/books/*.png, exported from the Word files) into site covers:
 * the descriptive paragraph under the subtitle is painted out so the cover shows just the topic.
 *   node scripts/real-covers.mjs
 */
import sharp from 'sharp';

const BOOKS = { meta: 'cover-meta.jpg', fast: 'cover-fast.jpg', protein: 'cover-protein.jpg', supplement: 'cover-supp.jpg' };
// The paragraph sits in the same band on every cover (1654x2339 source).
const BAND = { top: 1440, height: 230 };

for (const [name, out] of Object.entries(BOOKS)) {
  const src = sharp(`assets/books/${name}.png`);
  const { width } = await src.metadata();
  const { data } = await src.clone().extract({ left: 20, top: BAND.top + 10, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const patch = await sharp({ create: { width, height: BAND.height, channels: 3, background: { r: data[0], g: data[1], b: data[2] } } }).png().toBuffer();
  // composite runs after resize in sharp, so flatten at full size first
  const painted = await src.composite([{ input: patch, left: 0, top: BAND.top }]).png().toBuffer();
  await sharp(painted).resize(910).jpeg({ quality: 88, mozjpeg: true }).toFile(`src/assets/covers/${out}`);
  console.log('wrote', out);
}

/* ---------- Covers re-lettered on the blood cover's frame (same navy, logo and gold rule) ---------- */
async function relabel(out, { label, title, sub, foot, extra = '' }) {
  const src = sharp('assets/books/blood.png');
  const { width, height } = await src.metadata();
  const { data } = await src.clone().extract({ left: 20, top: 1500, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const bg = `rgb(${data[0]},${data[1]},${data[2]})`;
  const gold = '#c9a66b';
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const lines = title.map((t, i) => `<text x="158" y="${1185 + i * 120}" font-family="Georgia, serif" font-size="104" fill="#f5f1ea">${esc(t)}</text>`).join('');
  const subY = 1185 + (title.length - 1) * 120 + 95;
  const footSvg = foot ? `<rect x="${width - 700}" y="2180" width="700" height="60" fill="${bg}"/>
    <text x="${width - 158}" y="2218" text-anchor="end" font-family="Segoe UI, Arial" font-weight="700" font-size="25" letter-spacing="7" fill="${gold}">${esc(foot)}</text>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect x="0" y="1010" width="${width}" height="${Math.max(700, subY - 960)}" fill="${bg}"/>
    <text x="158" y="1060" font-family="Segoe UI, Arial" font-weight="700" font-size="25" letter-spacing="7" fill="${gold}">${esc(label)}</text>
    ${lines}
    <text x="158" y="${subY}" font-family="Georgia, serif" font-style="italic" font-size="40" fill="${gold}">${esc(sub)}</text>
    ${extra}${footSvg}
  </svg>`;
  const painted = await src.composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer();
  await sharp(painted).resize(910).jpeg({ quality: 88, mozjpeg: true }).toFile(`src/assets/covers/${out}`);
  console.log('wrote', out);
}

// The free guide is sold on the site as "The Longevity Blood Work Cheat Sheet", so its cover says so.
await relabel('cover-blood.jpg', {
  label: 'FREE GUIDE · PREVENTIVE DIAGNOSTICS',
  title: ['The Longevity', 'Blood Work', 'Cheat Sheet'],
  sub: 'Why “normal” is not the same as healthy.',
});

await relabel('cover-surprise.jpg', {
  label: 'BONUS · COMPLETE COLLECTION ONLY',
  title: ['The Surprise', 'Edition'],
  sub: 'Revealed when you unlock the collection.',
  foot: 'BONUS EDITION',
  extra: `<g transform="translate(827 1720)"><circle r="118" fill="none" stroke="#c9a66b" stroke-width="3" stroke-dasharray="6 14"/>
      <text y="52" text-anchor="middle" font-family="Georgia, serif" font-size="150" fill="#c9a66b">?</text></g>`,
});
