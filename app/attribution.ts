// Only these coarse labels can cross the form boundary. Referrers and campaign
// markers are hints supplied by the browser, never proof of an organic visit.
const sources = new Set([
  'google_ads', 'paid_campaign', 'campaign', 'google_referral',
  'external_referral', 'direct_or_unreported',
]);
const landingPages = new Set([
  '/', '/about-us', '/meet-our-team', '/meet-nikoo', '/service-areas',
  '/our-cute-moments', '/resources', '/our-services', '/getting-started',
  '/contact', '/make-a-referral', '/privacy', '/accessibility',
]);
const key = 'nik.visit.v1';
type Attribution = {source: string; landing: string};
const unknown = (): Attribution => ({source: 'unknown', landing: 'unknown'});

// Used on both sides. Never pass through arbitrary strings or extra fields.
export function sanitizeAttribution(value: unknown): Attribution {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return unknown();
  const {source, landing} = value as Partial<Attribution>;
  return {
    source: typeof source === 'string' && sources.has(source) ? source : 'unknown',
    landing: typeof landing === 'string' && landingPages.has(landing) ? landing : 'unknown',
  };
}

function firstTouch(): Attribution {
  const {origin, pathname, search} = window.location;
  const ref = document.referrer ? new URL(document.referrer) : null;
  if (ref && (!['http:', 'https:'].includes(ref.protocol) || ref.origin === origin ||
    ref.hostname === 'niksupports.com' || ref.hostname === 'www.niksupports.com')) {
    // Arrived from another internal page without a saved visit.
    return unknown();
  }
  const params = new URLSearchParams(search);
  const tagged = (name: string) => Boolean(params.get(name)?.trim());
  const paid = /^(cpc|ppc|paid|paidsearch|paid_search|paid_social|paidsocial|display|cpm)$/i
    .test(params.get('utm_medium')?.trim() || '');
  const google = /^(google|googleads|google_ads)$/i.test(params.get('utm_source')?.trim() || '');
  let source: string;
  if (['gclid', 'wbraid', 'gbraid'].some(tagged) || (google && paid)) source = 'google_ads';
  else if (paid || tagged('msclkid')) source = 'paid_campaign';
  else if (['utm_source', 'utm_medium', 'utm_campaign'].some(tagged)) source = 'campaign';
  else if (!ref) source = 'direct_or_unreported';
  else if (/^(www\.)?google\.(com|com\.au)$/.test(ref.hostname)) source = 'google_referral';
  else source = 'external_referral';
  return sanitizeAttribution({source, landing: pathname});
}

// The first page in this tab wins, including across full-page internal links.
// Storage and malformed referrers must never prevent an enquiry.
export function readAttribution(): Attribution {
  if (typeof window === 'undefined') return unknown();
  try {
    const nav = window.navigator as Navigator & {globalPrivacyControl?: boolean};
    const storage = window.sessionStorage;
    if (nav.globalPrivacyControl || nav.doNotTrack === '1' || nav.doNotTrack === 'yes') {
      storage.removeItem(key);
      return unknown();
    }
    const stored = storage.getItem(key);
    if (stored !== null) return sanitizeAttribution(JSON.parse(stored));
    const visit = firstTouch();
    storage.setItem(key, JSON.stringify(visit));
    return visit;
  } catch {
    return unknown();
  }
}
