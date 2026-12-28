# Case study SOP v2

The work splits into two halves. Cowork (this project) researches and writes one brief file. Claude Code builds the page, makes the images and runs a visual QA gate before opening a PR. A new case study then needs one line: "Build the case study in briefs/<client>.md."

## Part A: the brief (Cowork)

1. **Inputs:** client name, client site URL, project Drive folder, and what FC delivered.
2. **Split:** brand and website get separate, cross-linked pages when both were delivered.
3. **Facts** from Drive, Gmail and the live client site. Mark anything inferred "confirm". Scope is only what FC built.
4. **Quotes:** public reviews (Trustpilot) are usable as is. Email lines need the client's OK, so draft the ask and leave it as a draft.
5. **Copy** in the house structure: eyebrow, H1, subhead (110 to 120 characters, also the card excerpt), lead (**one short sentence**, under about 20 words), The challenge (3), Our approach (3), The process (10 to 12), feature sections, Conclusion, Key outcomes (3), quote, cross-link. **Feature sections hold 2, 3 or 4 items, and the layout matches the count.** No credits, no em dashes, no invented numbers.
6. **SEO:** long-tail primary phrase tied to a service page target, checked in Ubersuggest. Title 60 characters max, description 155 max.
7. **Theme:** primary, light, accent and neutral hex codes from the client's brand guide.
8. **Image plan:** list every slot with its source (Drive file, live URL or "generate"). Each image is used once per page, except the hero and share image.
9. **Brand kit** (showcase pages): colors (name, hex, role, and CMYK from the brand guide if it gives one), fonts and weights, the logo and pattern files, up to four stats with their source, and a line on the brand's motif.
10. **Shot list** (showcase pages): 8 to 12 big visuals in order, each with its module (see "Showcase template v3"), its source file or "generate", and the one heading and 40 to 60 words that go with it.
11. **Flags:** typos in mockups, broken client links, client's-client logos, scope claims.
12. **Review:** the case study owner edits, then exports the doc as Markdown to `briefs/<client>.md`.

## Part B: the build (Claude Code)

1. **Read** CLAUDE.md, this SOP and the brief. Reuse the existing case study collection, theme fields and Events or service filters.
2. **Build** the entry or entries with copy word for word from the brief.
3. **Images** through the pipeline below.
4. **SEO:** seo.ts entry, CreativeWork and BreadcrumbList schema, internal links with descriptive text, alt text on every image.
5. **QA gate** (below), then a PR with the Vercel preview. Never merge without a partner's approval.

## Image pipeline

The rule: **AI never draws the client's UI or logo.** Nano Banana builds the scene. A script pastes real screenshots onto the screens, so every pixel of the website is true.

1. **Capture.** Use Playwright at 2x, 1440 and 390 wide. Scroll the full page first so lazy images and reveal animations load. Hide cookie banners with CSS and wait for fonts.
2. **Scene.** The Gemini image model (GEMINI_IMAGE_MODEL, currently Nano Banana 2.1) makes 4 variants at 2K, 16:9. Template prompt: photoreal 3D studio shot; laptop and phone both fully in frame; phone in front, overlapping the laptop's lower-right corner; screens a flat pure #00FF00; background in the client's primary color; soft studio light; no text or logos.
3. **Composite.** Detect each green screen's four corners, perspective-warp the real screenshot into it, then add a soft glare layer.
4. **Pick.** Save all variants to `review/<client>/`. Reject any with a cropped device, a phone behind the laptop, or unreadable UI text at 100%. The owner or Claude Code picks the winner.
5. **Brand scenes (optional).** Nano Banana can use the logo and mockup PNGs as references for in-the-wild shots of objects, like a road case backstage. Zoom to 100% and reject any distorted mark. These are art direction, so don't caption them as real events. Never generate people as the client's staff or crew.
6. **Export** AVIF and WebP: hero 2400px wide or more, gallery images 1600px or more, share image 1200x630 JPG.

**Key handling:** GEMINI_API_KEY lives in `.env.local`, which is gitignored. Scripts run locally, never in the Vercel build. Never paste the key into a chat. Cost is about 5 cents per 2K image, so under $2 per case study.

**No key yet:** the same capture plus flat device frames composed with sharp, under the same reject rules.

## Showcase template v3

Image-led pages: big visuals carry the story and the copy stays short. A case study opts in by adding `brandKit` and `showcase` to its frontmatter (schema in `src/content.config.ts`, modules in `src/components/showcase/Showcase.astro`). The Markdown body keeps only the lead and The challenge; everything after it is a list of modules.

**Copy diet:** one heading and 40 to 60 words per section. The lead is one short sentence. The process is a collapsed list behind a "See the full scope" button, under the kicker "The process", a short heading ("Secure, rebuild, launch") and one short sentence, the same on every case study. A page tops out around 400 words outside that list, with 8 to 12 big visuals.

| Module (`type`) | What it does | Reads |
| --- | --- | --- |
| `statement` | One sentence, huge, on the client's primary color, under the white logo if `logo: true` | `text` |
| `board` | Brand guide pages in a tilted grid that runs off both edges (always full width) | 4 to 9 page images |
| `colors` | Tall swatches that rise into place, labeled with name, role, hex and RGB | `brandKit.colors` |
| `logo` | The brand mark builds itself piece by piece (`brandKit.mark`, an SVG beside the entry); without one, the logo wipes in | `brandKit.mark` or `logo` |
| `lockups` | The full logo in each approved color pairing, under an optional construction drawing (the outlined logo over its guides, an SVG beside the entry) | `logo`, `versions`, `construction` |
| `type` | A big "Aa" and the brand font's weight names. Client fonts are never loaded: draw them as SVG outlines with `scripts/font-specimen.mjs` (`fonts[0].specimen` and `weightsArt`; variable fonts by weight, static fonts and .ttc collections by face name). Don't ship the site's own type as a stand-in | `brandKit.fonts` |
| `mockup` | One mockup sits inside the 1500px frame; a row of two to four runs edge to edge, and with one point per image each point sits under its image | images, `tone`, `points` |
| `scene` | A person using the real work, inside the 1500px frame; `concept: true` adds a "Concept" label | one image |
| `device` | The full-page capture scrolls inside a laptop as the page scrolls | full-page capture |
| `clip` | A short silent loop of the real site in use, over its poster; loads after the page and never plays under reduced motion | an MP4 in `public/media/`, a poster image |
| `numbers` | The brand kit's stats, large, with a credit line; or, with `panels`, two to four numbered panels for a client's framework | `brandKit.stats` or `panels` |
| `scope` | The long process list, collapsed | `steps` |
| `conclusion` | Conclusion beside Key outcomes | paragraphs, outcomes |

**Hero:** the cover is an over-the-shoulder scene of someone using the real site where the client's customers are (Turntide's factory floor, Aprilaire's living room, JM Title's home buyer outside a house), made with the `laptop-over-shoulder` scene and a `setting`. Never show a face. The client's white logo sits over it (`logo`, `logoAlt`); for two clients, one lockup SVG with both logos and a thin divider. Avoid zoomed-out, full-body shots.

**Width:** single visuals (one-image mockups, scenes) stop at 1500px wide and keep a gutter of 1rem on phones up to 3rem on desktop, so nothing meets the screen edge and no image color butts against a band of another color. Rows of two images stop at 1500px too, as two cards about 740px wide with a gap between. Only these run full width: the `board`, and rows of three or four images such as 82 South brand's "Ready on day one" and 82 South website's squircles row.

`hero` sets the page's opening image when it differs from the cover, which stays the card and share image. `heroCutout` (a transparent PNG) floats over `brandKit.pattern` instead. The pattern also runs faintly behind the "Next case study" band on the page that links to this one.

**Brand board pages:** render the brand guide PDF to 1600px images and pick up to nine. Leave out any page with a known typo, a placeholder title or third-party logos.

**Scenes:** `scripts/case-study-scene.mjs scene` has `laptop`, `laptop-desk` (alone on a desk in warm side light, takes a `setting`), `laptop-phone`, `two-phones`, `two-laptops`, `laptop-over-shoulder`, `laptop-in-hands` and `phone-in-hand`; the person scenes take an optional `setting`. Screens are flat green, and the real screenshot is composited on. **Never show made-up people as the client's employees:** no generated crew, staff or team in the client's branding. People in a scene are anonymous visitors using the work. Save four variants per scene to `review/<client>/v3/` and wait for the owner's picks.

**Layout:** headings and the points under a visual are centered. Neighboring modules on the same band color share one gap, so change color only where a new section starts. Don't show the client's own numbers (cities, countries, headcount) as stats: results are what our work did.

**Quote:** `testimonial` shows as a card right under the opening lead, with a square `portrait` if there is one. When the quote is a public Trustpilot review, use it word for word and set `verified` to the review's URL: the card gets a Verified pill (top right, linking to the review) and a "See more reviews" button hanging off its bottom edge (our Trustpilot page, `reviewsHref` in `src/data/navigation.ts`). Never use the Trustpilot logo. Job titles are in title case ("Real Estate Attorney, JM Title Services"), with small words like "of" and "and" lowercase.

Motion is CSS only: scroll timelines where the browser has them, still everywhere else and under `prefers-reduced-motion`.

**Clips:** `scripts/record-case-study-clip.mjs` records the live site with Playwright and writes an H.264 MP4 and a poster (needs ffmpeg). Keep a clip under 12 seconds and 1 MB, and check every frame against the brief's flags.

## QA gate (Claude Code checks each page at 1440 and 390, fixes, then checks again)

- No image appears twice on a page, except the hero and share image.
- Every grid row is full. Card count matches the column count.
- The lead is one sentence, and the gap above it matches the gap below it.
- Single visuals and rows of two stop at 1500px with a gutter; only the board and rows of three or four run full width.
- The type module shows the client's real font as outlines, never the site's own type.
- Devices are fully in frame, the phone sits in front, and UI text is readable at 100%.
- No image under 1600px wide, blurry or a placeholder.
- Copy matches the brief. No em dashes.
- Claims stay inside FC's scope. None of the client's clients' logos appear.
- Every link resolves, including the external client link.
- Title is 60 characters or less, description is 155 or less, there is one H1, and the schema validates.
- Lighthouse mobile is 95+ on all four scores, with LCP under 2.5s.
- Before and after screenshots are in the PR.

## After launch

If the client hasn't reviewed the page yet, ship it with `unlisted: true` in the frontmatter and its path in `NOINDEX` (`astro.config.mjs`): the page builds at its URL for them to check, but stays off the case studies page, homepage, footer, next links, sitemap and search. Remove both once they approve.

Request indexing in Search Console. Share on LinkedIn and tag the client. If the client has no public review yet, add them to the Trustpilot ask list.
