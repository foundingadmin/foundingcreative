import { test, expect, type Page } from '@playwright/test';

// Before the visitor consents, no tracking may run: no analytics or ad cookie,
// and not one request to Google Analytics, Google Tag Manager or LinkedIn.
// Checked twice: as the site is served (works against a Vercel preview), and
// as a production build on foundingcreative.com with tag IDs set, where the
// tags really would load if the consent gate broke. Tag hosts are stubbed, so
// nothing reaches Google or LinkedIn either way.

test.use({ storageState: { cookies: [], origins: [] } });

const TRACKER = /google-analytics\.com|analytics\.google\.com|googletagmanager\.com|linkedin\.com|licdn\.com/;
// Cookies the site itself may set: none. Vercel's preview protection sets
// _vercel_* when a bypass secret is used; those are not tracking.
const ALLOWED_COOKIE = /^_vercel/;

function watchTrackers(page: Page) {
  const requests: string[] = [];
  page.on('request', (request) => TRACKER.test(new URL(request.url()).hostname) && requests.push(request.url()));
  return requests;
}

/** Loads a page, scrolls to the bottom so lazy content runs, and lets it settle. */
async function visit(page: Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState('load');
  await page.evaluate(async () => {
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((resolve) => setTimeout(resolve, 1000));
  });
}

async function trackingCookies(page: Page) {
  return (await page.context().cookies()).map((c) => `${c.name} (${c.domain})`).filter((c) => !ALLOWED_COOKIE.test(c));
}

test('homepage without consent: no tracking cookies or tracker requests', async ({ page }) => {
  const requests = watchTrackers(page);
  await visit(page, '/');
  await expect(page.getByRole('region', { name: 'Cookies' })).toBeVisible();
  expect(requests, 'requests to analytics or ad hosts').toEqual([]);
  expect(await trackingCookies(page), 'cookies set').toEqual([]);
});

test.describe('on the production host with tag IDs set', () => {
  test.skip(!!process.env.PLAYWRIGHT_BASE_URL, 'needs the local build served as foundingcreative.com');

  const origin = 'http://foundingcreative.com';

  test.beforeEach(async ({ page, baseURL }) => {
    // Serve the local build as foundingcreative.com with the tag IDs a
    // production build would put on <html>.
    await page.route(`${origin}/**`, async (route) => {
      const url = new URL(route.request().url());
      const response = await route.fetch({ url: new URL(url.pathname + url.search, baseURL).href });
      const isHtml = response.headers()['content-type']?.includes('text/html');
      const body = isHtml
        ? (await response.text()).replace('<html lang="en"', '<html lang="en" data-ga-id="G-TEST123" data-li-id="1234567"')
        : undefined;
      await route.fulfill({ response, body });
    });
    await page.route(TRACKER, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
  });

  test('without consent: no tracking cookies or tracker requests', async ({ page }) => {
    const requests = watchTrackers(page);
    await visit(page, `${origin}/`);
    await expect(page.getByRole('region', { name: 'Cookies' })).toBeVisible();
    expect(requests, 'requests to analytics or ad hosts').toEqual([]);
    expect(await trackingCookies(page), 'cookies set').toEqual([]);

    const consent = await page.evaluate(() =>
      window.dataLayer.map((entry) => Array.from(entry as ArrayLike<unknown>)).filter((a) => a[0] === 'consent'),
    );
    expect(consent).toEqual([
      [
        'consent',
        'default',
        { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' },
      ],
    ]);
  });

  test('rejecting all keeps everything off, across page loads', async ({ page }) => {
    const requests = watchTrackers(page);
    await visit(page, `${origin}/`);
    await page.getByRole('button', { name: 'Reject all' }).click();
    await visit(page, `${origin}/about-us/`);
    await expect(page.getByRole('region', { name: 'Cookies' })).toBeHidden();
    expect(requests).toEqual([]);
  });

  test('each tag waits for its own category', async ({ page }) => {
    const requests = watchTrackers(page);
    await visit(page, `${origin}/`);
    const banner = page.getByRole('region', { name: 'Cookies' });
    await banner.getByRole('button', { name: 'Manage preferences' }).click();
    await banner.getByRole('checkbox', { name: /Analytics/ }).check();
    await banner.getByRole('button', { name: 'Save preferences' }).click();
    await expect.poll(() => requests.some((url) => url.includes('googletagmanager.com/gtag/js'))).toBe(true);
    expect(requests.filter((url) => url.includes('licdn')), 'LinkedIn without marketing consent').toEqual([]);

    await page.getByRole('contentinfo').getByRole('button', { name: 'Manage consent' }).click();
    await expect(banner.getByRole('checkbox', { name: /Analytics/ })).toBeChecked();
    await banner.getByRole('checkbox', { name: /Marketing/ }).check();
    await banner.getByRole('button', { name: 'Save preferences' }).click();
    await expect.poll(() => requests.some((url) => url.includes('snap.licdn.com'))).toBe(true);
  });

  test('a Global Privacy Control signal keeps marketing off even after Accept all', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
    const requests = watchTrackers(page);
    await visit(page, `${origin}/`);
    await page.getByRole('button', { name: 'Accept all' }).click();
    await expect.poll(() => requests.some((url) => url.includes('gtag/js'))).toBe(true);
    await visit(page, `${origin}/about-us/`);
    expect(requests.filter((url) => url.includes('licdn'))).toEqual([]);
  });
});
