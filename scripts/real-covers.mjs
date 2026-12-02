/**
 * Turns the real book covers (assets/books/*.png, exported from the Word files) into site covers:
 * the descriptive paragraph under the subtitle is painted out so the cover shows just the topic.
 *   node scripts/real-covers.mjs
 */
import sharp from 'sharp';

const BOOKS = { blood: 'cover-blood.jpg', meta: 'cover-meta.jpg', fast: 'cover-fast.jpg', protein: 'cover-protein.jpg', supplement: 'cover-supp.jpg' };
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

/* ---------- Surprise bonus cover: the blood cover's frame with new wording ---------- */
{
  const src = sharp('assets/books/blood.png');
  const { width, height } = await src.metadata();
  const { data } = await src.clone().extract({ left: 20, top: 1500, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
  const bg = `rgb(${data[0]},${data[1]},${data[2]})`;
  const gold = '#c9a66b';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <rect x="0" y="1010" width="${width}" height="700" fill="${bg}"/>
    <rect x="${width - 700}" y="2180" width="700" height="60" fill="${bg}"/>
    <text x="158" y="1060" font-family="Segoe UI, Arial" font-weight="700" font-size="25" letter-spacing="7" fill="${gold}">BONUS · COMPLETE COLLECTION ONLY</text>
    <text x="158" y="1185" font-family="Georgia, serif" font-size="104" fill="#f5f1ea">The Surprise</text>
    <text x="158" y="1305" font-family="Georgia, serif" font-size="104" fill="#f5f1ea">Edition</text>
    <text x="158" y="1400" font-family="Georgia, serif" font-style="italic" font-size="40" fill="${gold}">Revealed when you unlock the collection.</text>
    <g transform="translate(827 1720)"><circle r="118" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="6 14"/>
      <text y="52" text-anchor="middle" font-family="Georgia, serif" font-size="150" fill="${gold}">?</text></g>
    <text x="${width - 158}" y="2218" text-anchor="end" font-family="Segoe UI, Arial" font-weight="700" font-size="25" letter-spacing="7" fill="${gold}">BONUS EDITION</text>
  </svg>`;
  const painted = await src.composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer();
  await sharp(painted).resize(910).jpeg({ quality: 88, mozjpeg: true }).toFile('src/assets/covers/cover-surprise.jpg');
  console.log('wrote cover-surprise.jpg');
}
