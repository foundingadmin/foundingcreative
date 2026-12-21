// @ts-check
import { defineConfig, envField, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import caseStudyBands from './src/lib/case-study-bands.mjs';
import seoCheck from './src/integrations/seo-check.mjs';
import caseStudyCheck from './src/integrations/case-study-check.mjs';

// Pages marked `noindex` in src/data/seo.ts; keep this list in sync.
// Plus unlisted case studies (in client review): `unlisted: true` in their frontmatter.
const NOINDEX = ['/404/', '/case-study/jm-title-trinkler-law-website/', '/case-study/torch-systems-brand/', '/case-study/craft-master-brand-website/', '/case-study/musical-breathwork-brand/', '/case-study/musical-breathwork-website/'];

// Sitemap priority: Home first, then the main pages, then posts and case
// studies; legal pages last (they stay listed, just never prioritized).
const LEGAL = /\/(imprint|disclaimer|opt-out-preferences|cookie-policy-(eu|uk)|privacy-statement-(eu|uk|us))\/$/;
const MAIN = /\/(about-us|services|brandforge|fractional-creative|contact-us|case-studies|blog)\/$|\/services\/[^/]+\/$/;
/** @param {import('@astrojs/sitemap').SitemapItem} item */
function sitemapPriority(item) {
  const path = new URL(item.url).pathname;
  if (path === '/') return { ...item, priority: 1.0 };
  if (LEGAL.test(path)) return { ...item, priority: 0.1 };
  if (MAIN.test(path)) return { ...item, priority: 0.8 };
  return { ...item, priority: 0.6 };
}

// WordPress slugs all end in a trailing slash, so build every page as
// /slug/index.html and require the slash to keep URLs identical.
export default defineConfig({
  site: 'https://foundingcreative.com',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  // sitemap-index.xml for search engines (listed in public/robots.txt).
  // Pages marked noindex in src/data/seo.ts are left out here too.
  // Case studies get the live site's banded section layout at build time.
  markdown: {
    processor: satteri({ hastPlugins: [caseStudyBands] }),
  },
  integrations: [
    sitemap({ filter: (page) => !NOINDEX.some((path) => page.endsWith(path)), serialize: sitemapPriority }),
    // Fails the build on a missing description, not exactly one H1, a title
    // over 60 characters, or a description over 155.
    seoCheck({ title: 60, description: 155, enforceLengths: true }),
    caseStudyCheck(),
  ],
  // Manrope is downloaded at build time and served from this site, so
  // visitors never request Google Fonts. Gelica is Adobe Fonts and has to
  // load from Adobe's kit (see BaseLayout).
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Manrope',
      cssVariable: '--font-manrope',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    // Case study kickers ("USER JOURNEY MAPPING"), as on the live site.
    {
      provider: fontProviders.google(),
      name: 'Ubuntu Mono',
      cssVariable: '--font-ubuntu-mono',
      weights: [400],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['monospace'],
    },
  ],
  env: {
    schema: {
      // Formspree form IDs end up in the page HTML, so they are public, but
      // they live in env vars (Vercel and .env.local) per CLAUDE.md.
      FORMSPREE_FORM_ID: envField.string({ context: 'server', access: 'public', optional: true }),
      FORMSPREE_TEST_FORM_ID: envField.string({ context: 'server', access: 'public', optional: true }),
      // Set by Vercel at build time. Anything other than 'production' builds
      // with a noindex robots tag (see BaseLayout).
      VERCEL_ENV: envField.string({ context: 'server', access: 'public', optional: true }),
      // GA4 measurement ID (G-XXXXXXXXXX). Only production builds use it, and
      // GA4 only loads on foundingcreative.com after the visitor accepts
      // analytics cookies (src/components/Analytics.astro).
      GA_MEASUREMENT_ID: envField.string({ context: 'server', access: 'public', optional: true }),
      // LinkedIn Insight Tag partner ID (digits). Same rules as GA4, but it
      // waits for the visitor to accept marketing cookies.
      LINKEDIN_PARTNER_ID: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },
});
