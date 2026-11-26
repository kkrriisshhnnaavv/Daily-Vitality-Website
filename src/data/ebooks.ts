/**
 * ALL product data lives here. Every page reads from this file.
 *
 * - `price: null`  → the site shows "Price coming soon" and disables the Buy button.
 * - `checkoutUrl`  → full URL of your external checkout (Payhip, Gumroad, Lemon Squeezy…).
 *                    Leave as 'TODO' until it exists; the Buy button stays disabled.
 * - `cover`        → file name inside src/assets/covers/.
 */
import type { ImageMetadata } from 'astro';
import coverBlood from '../assets/covers/cover-blood.jpg';
import coverMeta from '../assets/covers/cover-meta.jpg';
import coverFast from '../assets/covers/cover-fast.jpg';
import coverProtein from '../assets/covers/cover-protein.jpg';
import coverMeal from '../assets/covers/cover-meal.jpg';

export const CURRENCY = 'USD';

export interface Ebook {
  slug: string;
  title: string;
  free: boolean;
  cover: string;
  price: number | null;
  checkoutUrl: string;
  /** Small uppercase label shown above the title. */
  tag: string;
  subtitle: string;
  /** One-line pitch for cards. */
  pitch: string;
  inside: string[];
  forWho: string;
}

export const ebooks: Ebook[] = [
  {
    slug: 'longevity-blood-work-cheat-sheet',
    title: 'The Longevity Blood Work Cheat Sheet',
    free: true,
    cover: 'cover-blood.jpg',
    price: 0,
    checkoutUrl: '',
    tag: 'Free guide · Know your numbers',
    subtitle:
      'Why “normal” on a lab report isn’t the same as healthy, and the eleven numbers that tell you more.',
    pitch:
      'A practical guide to important blood markers, what they measure, and what to discuss with your doctor.',
    inside: [
      'The Silent Decade, drawn out',
      'The thin-fat phenotype, explained',
      'Eleven markers read against preventive targets',
      'Ratios you can calculate yourself',
      'Scripts for your doctor, a testing plan and a two-test tracker',
      'An honest page on when a number needs a doctor this week',
    ],
    forWho:
      'Anyone who wants to understand their health a little better, whether you’re curious about your results, preparing for an appointment, or simply learning about longevity.',
  },
  {
    slug: 'early-metabolic-damage',
    title: 'Early Metabolic Damage',
    free: false,
    cover: 'cover-meta.jpg',
    price: null,
    checkoutUrl: 'TODO',
    tag: 'Executive briefing · Metabolic series',
    subtitle:
      'The hidden burnout behind silent diabetes, and the decade-long window to protect your energy, focus and metabolic edge.',
    pitch: 'Spot the early signs of metabolic strain, years before a diagnosis.',
    inside: [
      'The insulin curve, drawn out',
      'Seven early markers to know',
      'Four levers built for a 60-hour week',
      'A 12-week protocol with a run sheet',
    ],
    forWho:
      'Busy professionals who feel the energy dips and want to understand what is happening metabolically, and what everyday habits can support.',
  },
  {
    slug: 'fasting-guide',
    title: 'The Fasting Guide',
    free: false,
    cover: 'cover-fast.jpg',
    price: null,
    checkoutUrl: 'TODO',
    tag: 'Nutrition · Fasting',
    subtitle:
      'Intermittent and religious fasting: what works, who should avoid it, and how to fast safely.',
    pitch: 'What the evidence says about fasting, and how to do it safely.',
    inside: [
      'Intermittent, time-restricted and religious fasts, compared',
      'Who should not fast without medical advice',
      'What to eat in your eating window',
      'Stop signs and a personal safety workbook',
    ],
    forWho:
      'Anyone curious about fasting, or already fasting, who wants a calm, safety-first explanation of the options.',
  },
  {
    slug: 'protein-playbook',
    title: 'The Protein Playbook',
    free: false,
    cover: 'cover-protein.jpg',
    price: null,
    checkoutUrl: 'TODO',
    tag: 'Nutrition · The Protein Playbook',
    subtitle:
      'Eat enough. Choose wisely. Build strength. A practical guide to protein for vegetarian, vegan and mixed diets.',
    pitch: 'How much protein you need, and how to get it from the foods you already eat.',
    inside: [
      'How much you need for your situation',
      'A portion guide and meal builder',
      'Protein-powder safety, uric acid and gout',
      'Four recipe modules and a 7-day workbook',
    ],
    forWho:
      'Anyone building strength or ageing well, on any diet, who wants clear numbers instead of gym-floor folklore.',
  },
  {
    slug: 'thirty-day-meal-framework',
    title: 'The 30-Day Meal Framework',
    free: false,
    cover: 'cover-meal.jpg',
    price: null,
    checkoutUrl: 'TODO',
    tag: 'Nutrition · The 30-Day Framework',
    subtitle:
      'Three targets. No recipes required. Fibre, protein and plants, with the evidence behind each.',
    pitch: 'Three daily targets that make better eating simple, with no recipes required.',
    inside: [
      'The protein curve and plate template',
      'A 30-day ramp with a run sheet',
      'A plant tally and shopping blueprint',
      'An honest page on who should check with a clinician first',
    ],
    forWho:
      'Anyone who wants a simple structure for eating better that fits around real life, without following a strict diet.',
  },
];

export const bundle = {
  title: 'The Complete Longevity Collection',
  price: null as number | null,
  checkoutUrl: 'TODO',
};

/* ---------- helpers (no need to edit below) ---------- */

const covers: Record<string, ImageMetadata> = {
  'cover-blood.jpg': coverBlood,
  'cover-meta.jpg': coverMeta,
  'cover-fast.jpg': coverFast,
  'cover-protein.jpg': coverProtein,
  'cover-meal.jpg': coverMeal,
};

export function coverOf(book: Pick<Ebook, 'cover'>): ImageMetadata {
  const img = covers[book.cover];
  if (!img) throw new Error(`Cover "${book.cover}" not found in src/assets/covers/`);
  return img;
}

export const freeGuide = ebooks.find((b) => b.free)!;
export const paidEbooks = ebooks.filter((b) => !b.free);

export function formatPrice(price: number | null): string {
  if (price === null) return 'Price coming soon';
  if (price === 0) return 'Free';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY }).format(price);
}

/** True when the item has a price and a real checkout link. */
export function canBuy(item: { price: number | null; checkoutUrl: string }): boolean {
  return item.price !== null && /^https?:\/\//.test(item.checkoutUrl);
}

/** Sum of the paid guides bought separately, or null if any price is still unset. */
export function separateTotal(): number | null {
  if (paidEbooks.some((b) => b.price === null)) return null;
  return paidEbooks.reduce((sum, b) => sum + (b.price ?? 0), 0);
}

export function bundleSavings(): number | null {
  const total = separateTotal();
  if (total === null || bundle.price === null) return null;
  return Math.max(0, total - bundle.price);
}
