/** Site-wide settings. Edit here, not in individual pages. */
export const SITE = {
  name: 'Daily Vitality',
  tagline: 'Live longer. Live better.',
  description:
    'Evidence-led health guides on blood work, metabolic health, fasting, protein and supplements. Instant PDF downloads.',
  instagram: 'https://www.instagram.com/dailyvitality_/',
  // TODO: replace with a real contact address.
  email: 'hello@getdailyvitality.com',
  /** Google Search Console → "HTML tag" method: paste only the content="..." value. */
  googleVerification: '',
  /** Bing Webmaster Tools → "HTML Meta Tag" method: paste only the content="..." value. */
  bingVerification: '',
};

/** Kit (ConvertKit) form that delivers the free guide. */
export const KIT_FORM_ID = '10235182';
export const KIT_FORM_ACTION = `https://app.kit.com/forms/${KIT_FORM_ID}/subscriptions`;

/** Hidden Instagram funnel (never linked from the public site). */
export const IG_LANDING_PATH = '/ig/free-guide';
export const IG_THANKS_PATH = '/ig/thanks';
/** sessionStorage key set on sign-up; /ig/thanks only opens when it's present. */
export const SIGNUP_FLAG = 'dv_signed_up';

/**
 * Pre-launch "First Edition" waitlist. While true: a top bar on every page, sign-ups say "Join the First Edition",
 * and buy buttons point to the sign-up instead of "· soon". Set to false on public launch day (once the Payhip
 * links are in src/data/ebooks.ts); a guide with a live checkout link always shows its real Buy button.
 */
export const WAITLIST = true;
export const WAITLIST_JOIN = '/#hero';
