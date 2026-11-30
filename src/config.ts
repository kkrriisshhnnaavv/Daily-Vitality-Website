/** Site-wide settings. Edit here, not in individual pages. */
export const SITE = {
  name: 'Daily Vitality',
  tagline: 'Live longer. Live better.',
  description:
    'Evidence-led health guides on blood work, metabolic health, fasting, protein and everyday eating. Instant PDF downloads.',
  // TODO: replace with the real Instagram profile URL.
  instagram: 'https://instagram.com/',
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
