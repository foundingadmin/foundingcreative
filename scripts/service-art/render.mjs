// Renders the composite images on the service pages (user journey, design
// system, integrations...) from the HTML files in this folder, which lay out
// real case study work. Run after editing one:
//   node scripts/service-art/render.mjs [name ...]
// Needs Mulish and Manrope installed locally.
import { readdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const here = new URL('.', import.meta.url);
const only = process.argv.slice(2);
const names = readdirSync(here)
  .filter((file) => file.endsWith('.html'))
  .map((file) => file.replace('.html', ''))
  .filter((name) => !only.length || only.includes(name));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 } });
for (const name of names) {
  await page.goto(new URL(`${name}.html`, here).href, { waitUntil: 'networkidle' });
  const out = new URL(`../../src/assets/services/${name}.webp`, here).pathname;
  await sharp(await page.screenshot()).webp({ quality: 88 }).toFile(out);
  console.log(out);
}
await browser.close();
