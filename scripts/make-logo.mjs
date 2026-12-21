/**
 * Daily Vitality logo (v5 earth, 21 Dec 2026): the original round seal, recoloured to espresso + antique gold.
 *   node scripts/make-logo.mjs
 * - Full seal (ring text "DAILY VITALITY · LIVE LONGER. LIVE BETTER.") for book covers, Instagram, Payhip, email.
 * - Small sizes (nav, footer, favicon): the seal's swooshed DV inside a clean ring, no ring text,
 *   beside the wordmark "DAILY Vitality" (Cormorant caps + Alex Brush, turned into outlines).
 * Reads:  brand/daily-vitality-logo-4k-transparent.png (original seal), video/launch-film/assets/fonts/*.woff2
 * Writes: src/assets/brand/logo-lockup.svg (site; ink = currentColor, gold = --logo-gold, inlined by Logo.astro)
 *         public/favicon.svg|png, public/apple-touch-icon.png, public/email-logo.png, brand/logo/*
 */
import fs from 'node:fs';
import sharp from 'sharp';
import { create } from 'fontkitten';

const SRC = 'brand/daily-vitality-logo-4k-transparent.png';
const C = { ink: '#39352F', gold: '#9A7B45', inkR: '#F6F1E8', goldR: '#D9C08E', ivory: '#F6F1E8', olive: '#626A51' };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/* ---------- 1. split the original into an ink mask (letters) and a gold mask (rings, swoosh, dots) ---------- */
const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const N = info.width * info.height, inkM = Buffer.alloc(N), goldM = Buffer.alloc(N);
let dvInk, dvGold;
for (let p = 0; p < N; p++) {
  const b = data[p * 4 + 2], a = Math.max(0, (data[p * 4 + 3] / 255 - 0.06) / 0.94); // drop the faint backdrop
  const t = Math.min(1, Math.max(0, (b - 100) / 40)); // navy letters (b≈93) → 0, blue accents (b≈145) → 1
  goldM[p] = Math.round(255 * a * t);
  inkM[p] = Math.round(255 * a * (1 - t));
}
dvInk = Buffer.from(inkM); dvGold = Buffer.from(goldM);
const raw = { raw: { width: info.width, height: info.height, channels: 1 } };
const mask = (buf, region, size) => sharp(buf, raw).extract(region).resize(size, size).png().toBuffer();

/** Paint the two masks in ink/gold over an optional background → PNG buffer. */
async function paint(ink, gold, region, size, bg) {
  const layer = async (m, col) => {
    const [r, g, b] = hex(col);
    const a = await sharp(m, raw).extract(region).resize(size, size).extractChannel(0).raw().toBuffer();
    const px = Buffer.alloc(size * size * 4);
    for (let i = 0; i < size * size; i++) { px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; px[i * 4 + 3] = a[i]; }
    return sharp(px, { raw: { width: size, height: size, channels: 4 } }).png().toBuffer();
  };
  const base = sharp({ create: { width: size, height: size, channels: 4, background: bg ?? { r: 0, g: 0, b: 0, alpha: 0 } } });
  return base.composite([{ input: await layer(inkM, ink) }, { input: await layer(goldM, gold) }]).png().toBuffer();
}

const W = info.width; // 4096; the seal is centred at (0.4995, 0.4788) of the canvas
const CX = W * 0.4995, CY = W * 0.4788;
const box = (r) => ({ left: Math.round(CX - W * r), top: Math.round(CY - W * r), width: Math.round(2 * W * r), height: Math.round(2 * W * r) });
const SEAL = box(0.36);
const DV = box(0.225); // the DV + swoosh only, inside the ring text
// small emblem: keep only what is inside the ring text (radius 0.225 of the canvas)
for (let y = 0; y < info.height; y++) for (let x = 0; x < W; x++) {
  if (Math.hypot(x - CX, y - CY) > W * 0.222) { const p = y * W + x; dvInk[p] = 0; dvGold[p] = 0; }
}

/* ---------- 2. wordmark outlines ---------- */
const serif = create(fs.readFileSync('video/launch-film/assets/fonts/cormorant-300.woff2'));
const script = create(fs.readFileSync('video/launch-film/assets/fonts/alex-brush.woff2'));
function outline(font, text, size, x, y, tracking = 0) {
  const k = size / font.unitsPerEm;
  let pen = x, d = '';
  for (const ch of text) {
    const g = font.glyphForCodePoint(ch.codePointAt(0)), ox = pen;
    d += g.path.commands.map(({ command, args }) => {
      const pts = [];
      for (let i = 0; i < args.length; i += 2) pts.push(`${(ox + args[i] * k).toFixed(2)} ${(y - args[i + 1] * k).toFixed(2)}`);
      return { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' }[command] + pts.join(' ');
    }).join('');
    pen += g.advanceWidth * k + tracking;
  }
  return { d, end: pen - tracking };
}

/* ---------- 3. the small emblem: ring + DV, as SVG with the DV as two luminance masks ---------- */
const dataUri = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
const [mInk, mGold] = await Promise.all([mask(dvInk, DV, 240), mask(dvGold, DV, 240)]);
// emblem occupies a 112 × 112 box at (x, y); DV image inset inside the ring
const emblem = (x, y, ink, gold, id = 'dv') => {
  const s = 112, inset = 9;
  return `<defs><mask id="${id}i" maskUnits="userSpaceOnUse"><image href="${dataUri(mInk)}" x="${x + inset}" y="${y + inset}" width="${s - 2 * inset}" height="${s - 2 * inset}"/></mask>` +
    `<mask id="${id}g" maskUnits="userSpaceOnUse"><image href="${dataUri(mGold)}" x="${x + inset}" y="${y + inset}" width="${s - 2 * inset}" height="${s - 2 * inset}"/></mask></defs>` +
    `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2 - 2}" fill="none" stroke="${gold}" stroke-width="2.6"/>` +
    `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2 - 6.5}" fill="none" stroke="${gold}" stroke-width="1"/>` +
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${ink}" mask="url(#${id}i)"/>` +
    `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${gold}" mask="url(#${id}g)"/>`;
};
const daily = outline(serif, 'DAILY', 27, 134, 51, 9);
const vit = outline(script, 'Vitality', 62, 128, 103);
const ruleX = daily.end + 12, LW = Math.ceil(Math.max(vit.end, ruleX + 46) + 6), LH = 124;
const words = (ink, gold) => `<path d="${daily.d}" fill="${ink}"/><line x1="${ruleX.toFixed(1)}" y1="42" x2="${(ruleX + 46).toFixed(1)}" y2="42" stroke="${gold}" stroke-width="1.2"/><path d="${vit.d}" fill="${ink}"/>`;
const lockup = (ink, gold) => emblem(0, 6, ink, gold) + words(ink, gold);
const svg = (vb, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${extra}>${body}</svg>\n`;

fs.mkdirSync('src/assets/brand', { recursive: true });
fs.rmSync('brand/logo', { recursive: true, force: true });
fs.mkdirSync('brand/logo', { recursive: true });
// site file: ink follows currentColor, gold follows --logo-gold (style, since presentation attributes can't hold var())
const site = svg(`0 0 ${LW} ${LH}`, lockup('currentColor', 'var(--logo-gold, #9A7B45)'), ' aria-hidden="true"')
  .replace(/(fill|stroke)="(var\([^"]+\))"/g, 'style="$1:$2"');
fs.writeFileSync('src/assets/brand/logo-lockup.svg', site);
for (const f of ['src/assets/brand/logo-mark.svg']) fs.rmSync(f, { force: true });

const lockIvory = svg(`0 0 ${LW} ${LH}`, lockup(C.ink, C.gold));
const lockRev = svg(`0 0 ${LW} ${LH}`, lockup(C.inkR, C.goldR));
fs.writeFileSync('brand/logo/daily-vitality-lockup-ivory.svg', lockIvory);
fs.writeFileSync('brand/logo/daily-vitality-lockup-reversed.svg', lockRev);

/* ---------- 4. raster exports ---------- */
const lockPng = (s, w, out, bg) => {
  let img = sharp(Buffer.from(s), { density: Math.round(72 * (w / LW) * 1.3) }).resize({ width: w });
  if (bg) img = img.flatten({ background: bg });
  return img.png().toFile(out);
};
const sq = async (inner, size, bg, pad, out) => {
  const i = await sharp(inner).resize(size - 2 * pad).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: i, left: pad, top: pad }]).png().toFile(out);
};
const emblemSvg = (ink, gold, bg) => svg('0 0 112 112', (bg ? `<circle cx="56" cy="56" r="56" fill="${bg}"/>` : '') + emblem(0, 0, ink, gold));

const seal = await paint(C.ink, C.gold, SEAL, 2000);
const sealRev = await paint(C.inkR, C.goldR, SEAL, 2000);
await Promise.all([
  sharp(seal).toFile('brand/logo/daily-vitality-seal-transparent.png'),
  sharp(sealRev).toFile('brand/logo/daily-vitality-seal-reversed-transparent.png'),
  sq(seal, 1080, C.ivory, 140, 'brand/logo/instagram-profile-ivory.png'),
  sq(sealRev, 1080, C.olive, 140, 'brand/logo/instagram-profile-olive.png'),
  lockPng(lockIvory, 2400, 'brand/logo/daily-vitality-lockup-transparent.png'),
  lockPng(lockIvory, 2400, 'brand/logo/daily-vitality-lockup-on-ivory.png', C.ivory),
  lockPng(lockRev, 2400, 'brand/logo/daily-vitality-lockup-on-olive.png', C.olive),
  lockPng(lockIvory, 480, 'public/email-logo.png'),
]);
const fav = emblemSvg(C.ink, C.gold, C.ivory);
fs.writeFileSync('public/favicon.svg', fav);
await sharp(Buffer.from(fav), { density: 200 }).resize(64).png().toFile('public/favicon.png');
await sq(await sharp(Buffer.from(emblemSvg(C.ink, C.gold)), { density: 400 }).png().toBuffer(), 180, C.ivory, 14, 'public/apple-touch-icon.png');
console.log(`wrote seal logo: lockup ${LW}×${LH}, favicons, email logo, brand/logo/*`);
