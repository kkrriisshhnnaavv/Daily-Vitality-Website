/**
 * Regenerates the ebook covers (navy) + site logo/favicon (navy on white).
 *   node scripts/make-covers.mjs
 * Reads:  assets/logo.png (original emblem)
 * Writes: src/assets/logo.png, public/favicon.png, src/assets/covers/cover-*.jpg
 * Fonts: Bahnschrift + Segoe UI (Windows system fonts). Edit the COVERS array to change wording.
 */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const BG = [22, 41, 74]; // #16294a
const GREEN = [125, 178, 255]; // #7db2ff
const W = 910, H = 1287;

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
  // navy round copy for compositing onto the covers (no square edge)
  const out = await paint(BG, GREEN);
  const circle = Buffer.from('<svg width="160" height="160"><circle cx="80" cy="80" r="79" fill="#fff"/></svg>');
  return sharp(await out.clone().resize(160, 160).png().toBuffer())
    .composite([{ input: circle, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

/* ---------- 2. Covers ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const COVERS = [
  {
    file: 'cover-blood.jpg',
    label: 'KNOW YOUR NUMBERS · FREE GUIDE',
    title: ['The Longevity', 'Blood Work', 'Cheat Sheet'],
    sub: ['Why “normal” on a lab report is not the same as healthy –', 'and the eleven numbers that tell you more.'],
    body: [
      'The Silent Decade drawn out, the thin-fat phenotype explained, eleven markers read',
      'against preventive targets, the ratios you can calculate yourself, the scripts for your',
      'doctor, a testing plan, a two-test tracker – and the honest page on when a number',
      'needs a doctor this week.',
    ],
    foot: 'BLOOD WORK CHEAT SHEET · FREE GUIDE',
  },
  {
    file: 'cover-meta.jpg',
    label: 'EXECUTIVE BRIEFING · THE METABOLIC SERIES',
    title: ['Early Metabolic', 'Damage'],
    sub: ['The hidden executive burnout behind silent diabetes – and the', 'decade-long window to protect your energy, focus and metabolic edge.'],
    body: [
      'Why a routine check-up can print “normal” while your pancreas runs in overdrive, the',
      'insulin curve drawn out, seven early markers that see it 5–10 years sooner, four levers',
      'built for a 60-hour week, the client-dinner and travel playbook, a 12-week protocol with',
      'run sheet – and the honest page on when to see a doctor.',
    ],
    foot: 'METABOLIC SERIES · EXECUTIVE BRIEFING',
  },
  {
    file: 'cover-fast.jpg',
    label: 'NUTRITION · FASTING',
    title: ['The Fasting', 'Guide'],
    sub: ['Intermittent and religious fasting – what works, who should avoid it,', 'and how to fast safely.'],
    body: [
      'Intermittent, time-restricted and religious fasting – what the research really shows,',
      'who should not fast without medical advice, how to plan around diabetes, kidney and',
      'heart conditions, the myths, what to eat in your eating window, the stop signs, and a',
      'personal safety workbook.',
    ],
    foot: 'NUTRITION SERIES · FASTING GUIDE',
  },
  {
    file: 'cover-protein.jpg',
    label: 'NUTRITION · THE PROTEIN PLAYBOOK',
    title: ['The Protein', 'Playbook'],
    sub: ['Eat enough. Choose wisely. Build strength.'],
    body: [
      'A practical, evidence-informed guide to protein for vegetarian, vegan and mixed diets –',
      'how much you need for your situation, how to count it without the raw-versus-cooked',
      'trap, a portion guide and meal builder, high uric acid and gout, clinical modifications,',
      'protein-powder safety, four recipe modules and a 7-day workbook.',
    ],
    foot: 'NUTRITION SERIES · PROTEIN PLAYBOOK',
  },
  {
    file: 'cover-meal.jpg',
    label: 'NUTRITION · THE 30-DAY FRAMEWORK',
    title: ['The 30-Day', 'Meal Framework'],
    sub: ['Three targets. No recipes required.'],
    body: [
      'Thirty grams of fibre a day, thirty to forty grams of protein a meal, thirty plants a week –',
      'the evidence behind each, the protein curve drawn out, the plate template for any kitchen,',
      'the energy-balance maths, a 30-day ramp with run sheet, a plant tally, a shopping',
      'blueprint – and the honest page on who should check with a clinician first.',
    ],
    foot: 'NUTRITION SERIES · MEAL FRAMEWORK',
  },
  {
    file: 'cover-surprise.jpg',
    label: 'BONUS · COMPLETE COLLECTION ONLY',
    title: ['The Surprise', 'Edition'],
    sub: ['A bonus guide, revealed when you unlock', 'the Complete Longevity Collection.'],
    body: [],
    foot: 'BONUS EDITION · SEALED',
    surprise: true,
  },
];

function rays() {
  // sunburst ticks around a centre near the top-right, like the original covers
  const cx = 760, cy = 200, r1 = 250, r2 = 305;
  let s = '';
  for (let a = 92; a <= 400; a += 6.5) {
    const rad = (a * Math.PI) / 180, long = Math.round(a) % 4 === 0;
    const x1 = cx + Math.cos(rad) * r1, y1 = cy + Math.sin(rad) * r1;
    const x2 = cx + Math.cos(rad) * (long ? r2 + 12 : r2), y2 = cy + Math.sin(rad) * (long ? r2 + 12 : r2);
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }
  return `<g stroke="#7db2ff" stroke-opacity=".38" stroke-width="2" stroke-linecap="round">${s}</g>`;
}

function coverSvg(c) {
  const titleY = c.surprise ? 640 : 590;
  const lh = 74;
  const titleSvg = c.title
    .map((t, i) => `<text x="96" y="${titleY + i * lh}" class="t">${esc(t)}</text>`)
    .join('');
  const subY = titleY + (c.title.length - 1) * lh + 76;
  const subSvg = c.sub.map((t, i) => `<text x="96" y="${subY + i * 32}" class="s">${esc(t)}</text>`).join('');
  const ruleY = subY + (c.sub.length - 1) * 32 + 40;
  const bodySvg = c.body.map((t, i) => `<text x="96" y="${ruleY + 46 + i * 26}" class="b">${esc(t)}</text>`).join('');
  const surprise = c.surprise
    ? `<g transform="translate(455 1010)">
         <circle r="120" fill="none" stroke="#7db2ff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="4 10"/>
         <circle r="84" fill="#7db2ff" fill-opacity=".08" stroke="#7db2ff" stroke-width="2"/>
         <text y="42" text-anchor="middle" class="q">?</text>
       </g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="glow" cx="80%" cy="14%" r="70%">
      <stop offset="0" stop-color="#7db2ff" stop-opacity=".22"/>
      <stop offset=".45" stop-color="#7db2ff" stop-opacity=".05"/>
      <stop offset="1" stop-color="#7db2ff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d3560"/><stop offset="1" stop-color="#112040"/>
    </linearGradient>
    <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M44 0H0V44" fill="none" stroke="#ffffff" stroke-opacity=".035" stroke-width="1"/>
    </pattern>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7db2ff"/><stop offset="1" stop-color="#4f8fea"/>
    </linearGradient>
  </defs>
  <style>
    .l { font: 700 17px 'Segoe UI'; letter-spacing: 3.4px; fill: #7db2ff; }
    .t { font: 700 70px 'Bahnschrift'; fill: #ffffff; letter-spacing: -0.5px; }
    .s { font: italic 400 22px 'Segoe UI'; fill: #b5d3ff; }
    .b { font: 400 17px 'Segoe UI'; fill: #c9d6ec; }
    .f { font: 600 14px 'Segoe UI'; letter-spacing: 3px; fill: #b9c7e0; }
    .fg { font: 600 14px 'Segoe UI'; letter-spacing: 3px; fill: #7db2ff; }
    .q { font: 700 120px 'Bahnschrift'; fill: #7db2ff; }
  </style>
  <rect width="${W}" height="${H}" fill="url(#fade)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  ${rays()}
  <rect x="0" y="0" width="10" height="${H}" fill="url(#bar)" opacity=".9"/>
  <text x="96" y="${titleY - 82}" class="l">${esc(c.label)}</text>
  ${titleSvg}
  ${subSvg}
  <line x1="96" y1="${ruleY}" x2="745" y2="${ruleY}" stroke="#ffffff" stroke-opacity=".14"/>
  ${bodySvg}
  ${surprise}
  <line x1="96" y1="1203" x2="814" y2="1203" stroke="#ffffff" stroke-opacity=".14"/>
  <text x="96" y="1232" class="f">LIVE LONGER. LIVE BETTER.</text>
  <text x="814" y="1232" class="fg" text-anchor="end">${esc(c.foot)}</text>
</svg>`;
}

mkdirSync('src/assets/covers', { recursive: true });
const emblem = await recolourLogo();
for (const c of COVERS) {
  const base = sharp(Buffer.from(coverSvg(c)));
  await base
    .composite([{ input: emblem, left: 84, top: 90 }])
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(`src/assets/covers/${c.file}`);
  console.log('wrote', c.file);
}
