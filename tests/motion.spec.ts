import { test, expect } from '@playwright/test';

// The live site's motion, rebuilt: scroll reveal, sliders, the logo marquee,
// and the banded case study layout.

test.use({ viewport: { width: 1440, height: 900 } });

test('content fades in as it scrolls into view', async ({ page }) => {
  await page.goto('/');
  const intro = page.locator('.section__intro', { has: page.locator('#testimonials-heading') });
  await expect(intro).not.toHaveClass(/is-revealed/);
  await intro.scrollIntoViewIfNeeded();
  await expect(intro).toHaveClass(/is-revealed/);
  await expect(intro).toHaveCSS('opacity', '1');
});

test('reduced motion shows everything in place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const intro of await page.locator('.section__intro').all()) {
    await expect(intro).toHaveCSS('opacity', '1');
  }
});

test('service sliders move with their buttons', async ({ page }) => {
  await page.goto('/');
  const track = page.locator('#service-0-work');
  const prev = page.locator('[data-carousel-prev][aria-controls="service-0-work"]');
  const next = page.locator('[data-carousel-next][aria-controls="service-0-work"]');
  await track.scrollIntoViewIfNeeded();
  await expect(prev).toBeDisabled();
  await next.click();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(prev).toBeEnabled();
});

test('service hero images wipe from one to the next', async ({ page }) => {
  await page.goto('/services/design-services/');
  const slider = page.getByRole('region', { name: 'Design Services examples' });
  const active = slider.locator('.wipe__slide.is-active');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveAttribute('aria-label', '1 of 3');
  await slider.getByRole('button', { name: 'Next image' }).click();
  await expect(active).toHaveAttribute('aria-label', '2 of 3');
  await expect(slider.locator('[data-wipe-current]')).toHaveText('02');
  await expect(slider.getByRole('button', { name: 'Show image 2' })).toHaveAttribute('aria-current', 'true');
  // Back past the first image wraps around to the last.
  await slider.getByRole('button', { name: 'Previous image' }).click();
  await slider.getByRole('button', { name: 'Previous image' }).click();
  await expect(active).toHaveAttribute('aria-label', '3 of 3');
  // Only the showing image is exposed to screen readers.
  await expect(slider.locator('.wipe__slide:not([aria-hidden])')).toHaveCount(1);
  const pause = slider.getByRole('button', { name: 'Pause slideshow' });
  await pause.click();
  await expect(pause).toHaveAttribute('aria-pressed', 'true');
});

test('service pages show their own case studies', async ({ page }) => {
  await page.goto('/services/design-services/');
  await expect(page.locator('#work-slider > li')).toHaveCount(3);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('BrandForge shows its workshop slider and branding work', async ({ page }) => {
  await page.goto('/brandforge/');
  await expect(page.getByRole('region', { name: 'BrandForge workshop examples' })).toBeVisible();
  // Two startup case studies (Sprint 2.3).
  await expect(page.locator('#work-slider > li')).toHaveCount(2);
  await expect(page.locator('.feature')).toHaveCount(6);
  // Stat numbers are real text in the page, whatever the count-up does.
  await expect(page.locator('.stat__value').first()).toHaveAttribute('data-count', '75%');
});

test('About team cards open a lightbox that links to their own LinkedIn', async ({ page }) => {
  await page.goto('/about-us/');
  await expect(page.locator('.person')).toHaveCount(6);
  const hrefs = await page.locator('.bio__linkedin').evaluateAll((els) => els.map((el) => el.getAttribute('href')));
  expect(new Set(hrefs).size).toBe(6);
  // Everyone has a bio.
  await expect(page.locator('.bio', { has: page.locator('.bio__text') })).toHaveCount(6);

  const opener = page.getByRole('button', { name: /^Tyler Lukey\s?: read bio$/ });
  const dialog = page.getByRole('dialog', { name: 'Tyler Lukey' });
  await expect(dialog).toBeHidden();

  // Anywhere on the card opens it, the photo included.
  const card = page.locator('.person', { has: opener });
  await card.scrollIntoViewIfNeeded();
  await card.click({ position: { x: 40, y: 40 } });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('img', { name: 'Tyler Lukey, Systems & Product Design' })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /^LinkedIn profile\s?: Tyler Lukey$/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/tylerlukey/',
  );

  // Escape, the close button and the backdrop all close it; focus goes back.
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await opener.press('Enter');
  await expect(dialog).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(dialog).toBeHidden();
});

test('hovering a case study card clears its tags and shows the client logo', async ({ page }) => {
  for (const [path, list] of [
    ['/case-studies/', '.work-grid'],
    ['/services/website-services/', '#work-slider'],
    ['/case-study/turntide-website/', '#work-slider'],
    ['/', '#service-1-work'],
  ]) {
    await page.goto(path);
    const card = page.locator(`${list} .case-card`).first();
    const veil = card.locator('.case-card__veil');
    await expect(veil).toHaveCSS('opacity', '0');
    await card.hover();
    await expect(veil).toHaveCSS('opacity', '1');
    await expect(card.locator('.case-card__image')).toHaveCSS('filter', 'blur(4px)');
    for (const tags of await card.locator('.case-card__tags').all()) await expect(tags).toHaveCSS('opacity', '0');
    await expect.poll(() => veil.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test('the process line fills as you scroll through the steps', async ({ page }) => {
  await page.goto('/services/branding-services/');
  const steps = page.locator('.timeline__step');
  await steps.first().scrollIntoViewIfNeeded();
  await expect(steps.first()).toHaveAttribute('data-reached', '');
  await steps.last().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  await expect(steps.last()).toHaveAttribute('data-reached', '');
});

test('home services show their case studies two at a time', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  // Selected Works and the Our Work slider are gone; the services carry the work.
  await expect(page.locator('[data-selected-works], #work-slider')).toHaveCount(0);
  const track = page.locator('#service-1-work');
  await expect(track.locator('> li').first().getByRole('link')).toHaveAttribute('href', '/case-study/turntide-website/');
  await track.scrollIntoViewIfNeeded();
  const inView = () =>
    track.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return [...el.children].filter((li) => {
        const r = li.getBoundingClientRect();
        return r.left >= box.left - 1 && r.right <= box.right + 1;
      }).length;
    });
  expect(await inView()).toBe(2);
  // Compact cards: no sector or service tags, and a link arrow on the photo
  // in place of the "View case study" line.
  await expect(track.locator('.case-card__tags, .case-card__more')).toHaveCount(0);
  await expect(track.locator('.case-card__arrow')).toHaveCount(4);
  // Next brings on the following pair.
  await track.locator('xpath=..').getByRole('button', { name: 'Next slides' }).click();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(300);
  await expect.poll(inView).toBe(2);
  // The third card now leads the row.
  await expect
    .poll(() => track.evaluate((el) => Math.abs(Math.round(el.children[2].getBoundingClientRect().left - el.getBoundingClientRect().left))))
    .toBe(0);
});

test('logo marquee can be paused', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Pause logo animation' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.clients__track')).toHaveCSS('animation-play-state', 'paused');
});

test('case studies are laid out in colored bands', async ({ page }) => {
  await page.goto('/case-study/turntide-website/');
  const tones = await page.locator('.case-band').evaluateAll((bands) => bands.map((b) => (b as HTMLElement).dataset.tone));
  expect(tones[0]).toBe('white');
  expect(tones).toContain('light');
  expect(tones).toContain('accent');
  expect(tones).toContain('dark');
  await expect(page.locator('.case-band--statement .statement').first()).toContainText('We made the Turntide site');
  await expect(page.locator('h1')).toHaveCount(1);
  // Wrapped images stay inside their dark boxes.
  for (const box of await page.locator('.on-dark').all()) {
    await expect(box.locator('img')).toHaveCount(1);
  }
  // The other listed case studies follow, not this one (unlisted ones never show).
  await expect(page.locator('#work-slider > li')).toHaveCount(13);
});
