/**
 * Regenerates the site logo + favicon (navy on white). Book covers: scripts/real-covers.mjs.
 *   node scripts/make-covers.mjs
 * Reads:  assets/logo.png (original emblem)
 * Writes: src/assets/logo.png, public/favicon.png, public/apple-touch-icon.png
 * Fonts: Bahnschrift + Segoe UI (Windows system fonts). Edit the COVERS array to change wording.
 */
import sharp from 'sharp';


/* ---------- 1. Recolour the emblem: gold -> accent, ivory -> white, navy -> background ---------- */
const LOGO_BG = [255, 255, 255]; // white site background
const LOGO_INK = [22, 41, 74]; // #16294a navy lettering
const LOGO_ACC = [44, 82, 145]; // #2c5291 blue swoosh/ring
async function paint(bgc, acc, ink = [255, 255, 255]) {
  const { data, info } = await sharp('assets/logo.png').ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const t = Math.min(1, Math.max(0, (L - 0.06) / 0.62)); // how far from the background
    const warmth = Math.min(1, Math.max(0, (r - b) / 110)); // gold ~1, ivory ~0.2
    const fg = [0, 1, 2].map((k) => ink[k] + (acc[k] - ink[k]) * Math.min(1, warmth * 1.25));
    for (let k = 0; k < 3; k++) data[i + k] = Math.round(bgc[k] + (fg[k] - bgc[k]) * t);
  }
  return sharp(data, { raw: info });
}
async function recolourLogo() {
  const site = await paint(LOGO_BG, LOGO_ACC, LOGO_INK);
  await site.clone().png().toFile('src/assets/logo.png');
  await site.clone().resize(64, 64).png().toFile('public/favicon.png');
  await site.clone().resize(180, 180).png().toFile('public/apple-touch-icon.png');
}

await recolourLogo();
console.log('wrote logo + favicons (covers now come from scripts/real-covers.mjs)');
