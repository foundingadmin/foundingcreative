// Tracking, behind cookie consent, by category:
//   necessary  the consent choice itself (localStorage fc-consent); always on
//   analytics  Google Analytics 4 (gtag.js)
//   marketing  the LinkedIn Insight Tag
// Google Consent Mode v2 starts with everything denied (set inline in
// Analytics.astro before anything else runs). No tag is downloaded until its
// category is accepted, and tags only run on foundingcreative.com in a
// production build with their ID set: previews, vercel.app and local builds
// never send anything. A Global Privacy Control or Do Not Track signal counts
// as a refusal of marketing, whatever the banner says.
//
// Events (mark generate_lead and book_meeting as key events in GA4 Admin,
// see CLAUDE.md):
//   generate_lead  the contact form's Formspree response came back OK
//   book_meeting   a click on any link to the meeting scheduler
//   email_click    a click on a mailto: link
//   phone_click    a click on a tel: link
//   cta_click      a click on a primary CTA button, with cta_location

type Consent = { analytics: boolean; marketing: boolean };

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    _linkedin_partner_id?: string;
    _linkedin_data_partner_ids?: string[];
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const STORAGE_KEY = 'fc-consent';
const PRODUCTION_HOST = 'foundingcreative.com';
const onProductionHost = location.hostname === PRODUCTION_HOST;
const measurementId = onProductionHost ? document.documentElement.dataset.gaId : undefined;
const linkedInId = onProductionHost ? document.documentElement.dataset.liId : undefined;
const optOutSignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';

/** The saved choice, or null if the visitor hasn't chosen yet. Reads the
 * older single-choice values ('granted' meant analytics only). */
function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value === 'granted') return { analytics: true, marketing: false };
    if (value === 'denied') return { analytics: false, marketing: false };
    const parsed = value ? JSON.parse(value) : null;
    if (parsed && typeof parsed.analytics === 'boolean' && typeof parsed.marketing === 'boolean') {
      return { analytics: parsed.analytics, marketing: parsed.marketing };
    }
  } catch {
    // Unreadable or blocked storage: ask again.
  }
  return null;
}

function saveConsent(consent: Consent) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...consent, savedAt: new Date().toISOString() }));
  } catch {
    // Private mode: the choice lasts for this page only.
  }
}

function addScript(src: string) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
}

let analyticsOn = false;
let gtagAdded = false;
let linkedInAdded = false;

function apply(consent: Consent) {
  const marketing = consent.marketing && !optOutSignal;
  window.gtag('consent', 'update', {
    analytics_storage: consent.analytics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  });

  analyticsOn = consent.analytics && Boolean(measurementId);
  if (analyticsOn && !gtagAdded) {
    gtagAdded = true;
    addScript(`https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
    window.gtag('js', new Date());
    window.gtag('config', measurementId);
  }

  // The Insight Tag can't be unloaded; a withdrawn choice takes effect on the
  // next page load, when it simply isn't added.
  if (marketing && linkedInId && !linkedInAdded) {
    linkedInAdded = true;
    window._linkedin_partner_id = linkedInId;
    window._linkedin_data_partner_ids = [linkedInId];
    addScript('https://snap.licdn.com/li.lms-analytics/insight.min.js');
  }
}

/** Sends a GA4 event, only while the visitor has accepted analytics. */
function track(name: string, params: Record<string, string> = {}) {
  if (analyticsOn) window.gtag('event', name, params);
}

// Consent banner and the footer's "Manage consent" button
const banner = document.querySelector<HTMLElement>('[data-consent-banner]');
const panel = banner?.querySelector<HTMLElement>('[data-consent-panel]');
const toggles = {
  analytics: banner?.querySelector<HTMLInputElement>('[data-consent-category="analytics"]'),
  marketing: banner?.querySelector<HTMLInputElement>('[data-consent-category="marketing"]'),
};
const manageButton = banner?.querySelector<HTMLButtonElement>('[data-consent-manage]');
const saveButton = banner?.querySelector<HTMLButtonElement>('[data-consent-save]');

// With a GPC or Do Not Track signal, marketing stays off and the banner says why.
if (optOutSignal && toggles.marketing) {
  toggles.marketing.checked = false;
  toggles.marketing.disabled = true;
  banner?.querySelector<HTMLElement>('[data-consent-signal]')?.removeAttribute('hidden');
}

function showPanel(open: boolean) {
  if (!panel || !manageButton || !saveButton) return;
  panel.hidden = !open;
  manageButton.hidden = open;
  saveButton.hidden = !open;
  manageButton.setAttribute('aria-expanded', String(open));
}

function decide(consent: Consent) {
  saveConsent(consent);
  if (banner) banner.hidden = true;
  apply(consent);
}

banner?.querySelector('[data-consent-accept]')?.addEventListener('click', () =>
  decide({ analytics: true, marketing: true }),
);
banner?.querySelector('[data-consent-decline]')?.addEventListener('click', () =>
  decide({ analytics: false, marketing: false }),
);
manageButton?.addEventListener('click', () => {
  showPanel(true);
  toggles.analytics?.focus();
});
saveButton?.addEventListener('click', () =>
  decide({ analytics: Boolean(toggles.analytics?.checked), marketing: Boolean(toggles.marketing?.checked) }),
);

for (const button of document.querySelectorAll('[data-consent-open]')) {
  button.addEventListener('click', () => {
    if (!banner) return;
    const saved = readConsent() ?? { analytics: false, marketing: false };
    if (toggles.analytics) toggles.analytics.checked = saved.analytics;
    if (toggles.marketing) toggles.marketing.checked = saved.marketing && !optOutSignal;
    banner.hidden = false;
    showPanel(true);
    toggles.analytics?.focus();
  });
}

const saved = readConsent();
if (saved) apply(saved);
else if (banner) banner.hidden = false;

// Events
document.addEventListener('contact:success', () => track('generate_lead', { form: 'contact' }));

// Primary CTAs: the holographic buttons and the header's "Let's talk".
const PRIMARY_CTA = '.button--primary, .site-header__cta, .mobile-menu__cta';
const scheduler = /^https:\/\/calendar\.google\.com\/calendar\/(u\/\d+\/)?appointments\/|^\/coffee(-30)?\/?$/;

/** Where a CTA sits: an explicit data-cta-location, else the header, the
 * footer, or the section it is in (its id, label, or first class). */
function ctaLocation(link: HTMLElement): string {
  const explicit = link.closest<HTMLElement>('[data-cta-location]')?.dataset.ctaLocation;
  if (explicit) return explicit;
  if (link.closest('.site-header, #mobile-menu')) return 'header';
  if (link.closest('footer')) return 'footer';
  const section = link.closest<HTMLElement>('section');
  return section?.id || section?.getAttribute('aria-labelledby') || section?.classList[0] || 'main';
}

document.addEventListener('click', (event) => {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
  if (!link) return;
  const href = link.getAttribute('href') ?? '';
  const text = link.textContent?.trim().replace(/\s+/g, ' ') ?? '';

  if (scheduler.test(href)) track('book_meeting', { link_text: text, link_url: link.href });
  if (href.startsWith('mailto:')) track('email_click', { link_url: href });
  if (href.startsWith('tel:')) track('phone_click', { link_url: href });
  if (link.matches(PRIMARY_CTA)) {
    track('cta_click', { cta_location: ctaLocation(link), link_text: text, link_url: link.href });
  }
});
