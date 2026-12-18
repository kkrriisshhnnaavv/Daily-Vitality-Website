/**
 * Recolours the site covers (src/assets/covers/*) into the warm "earth" collection:
 * navy background -> each book's own shade, white lettering -> espresso, gold rules/logo -> antique gold.
 * Each pixel is re-mixed by how far it sits from navy toward white or gold, so text edges stay crisp.
 *   node scripts/earth-covers.mjs [outDir]   (default: src/assets/earth, the covers the site shows)
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const OUT = process.argv[2] || 'src/assets/earth';
mkdirSync(OUT, { recursive: true });

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const LIGHT = { ink: '#39352F', gold: '#7A6235' };
const DARK = { ink: '#F6F1E8', gold: '#D9C08A' };
const BOOKS = {
  'cover-meta.jpg':     { bg: '#B9A995', ...LIGHT }, // warm taupe
  'cover-fast.jpg':     { bg: '#E4DACA', ...LIGHT }, // soft stone
  'cover-protein.jpg':  { bg: '#A6AA91', ...LIGHT }, // muted sage
  'cover-supp.jpg':     { bg: '#CDBFA8', ...LIGHT }, // stone beige
  'cover-blood.jpg':    { bg: '#EDE5D8', ...LIGHT }, // cream (free guide)
  'cover-surprise.jpg': { bg: '#626A51', ...DARK },  // deep olive (bonus)
};

for (const [file, pal] of Object.entries(BOOKS)) {
  const { data, info } = await sharp(`src/assets/covers/${file}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = [data[0], data[1], data[2]]; // top-left corner is plain background
  const W = [245, 241, 234], G = [201, 166, 107];
  const C = hex(pal.bg), E = hex(pal.ink), A = hex(pal.gold);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const dW = dist(N, W), dG = dist(N, G);
  for (let i = 0; i < data.length; i += 3) {
    const p = [data[i], data[i + 1], data[i + 2]];
    // gold is warm (red well above blue); white is neutral
    const warm = Math.max(0, Math.min(1, (p[0] - p[2] - 10) / 60));
    const tW = Math.min(1, dist(p, N) / dW), tG = Math.min(1, dist(p, N) / dG);
    const t = tW * (1 - warm) + tG * warm;
    for (let c = 0; c < 3; c++) {
      const target = E[c] * (1 - warm) + A[c] * warm;
      data[i + c] = Math.round(C[c] + (target - C[c]) * t);
    }
  }
  await sharp(data, { raw: info }).jpeg({ quality: 88, mozjpeg: true }).toFile(`${OUT}/${file}`);
  console.log('wrote', `${OUT}/${file}`);
}
