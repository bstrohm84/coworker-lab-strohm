# The Story Of Tequila: Authoring

The review stack includes the field, walking layouts, editorial blocks, citations,
search, directories, map, quiz and launch controls. Code does not create or publish
DA documents. Do not publish the sample demos or fixtures as site content.

## Immersive Articles And Navigation

History, production, additive-free, traditions, regions, tasting, educator and
methodology articles automatically become immersive reading walks. Their H1
opens the story; top-level H2 headings create alternating chapter stops. A leading
photo becomes hero media. Existing heading IDs, body copy, citations and blocks
are preserved. Explicit Walk/Depth metadata or authored walking styles take
precedence over automatic chapter splitting.

Articles include a sticky breadcrumb/reading bar, chapter picker, desktop chapter
rail, map/search links and an All pages dialog. The header and dialog both use
the authored `/nav` fragment: The story, Craft, Additive-free, Explore, Learn and
Sources, currently 27 links. Keep nested lists in DA; the header code decorates
them as desktop dropdowns or a mobile accordion drawer. Publish `/nav` when its
content changes. No hardcoded duplicate of the menu is required.

The exact four-column production table with headings `Step`, `What happens`,
`What the NOM says`, `Source` becomes Process Steps. Other tables stay tables;
code does not infer regulatory meaning from unrelated layouts. Map, directory,
glossary, timeline, search and bibliography tools keep their compact layouts.

Run `npm run test:articles` against localhost, or set `ARTICLE_BASE_URL` to a
branch/live origin. It checks three representative articles at 375, 768, 1100
and 1280px, all menu groups/links, chapter jumps, page-index filtering/Escape,
production-step keyboard interaction, overflow and scoped WCAG A/AA checks.
The unchanged authored footer is excluded from that scoped accessibility gate:
its current correction-fragment markup contains an invalid direct list child.

## Section Metadata

Separate sections with a horizontal rule. Add this two-column table at the end
of a section; the first row is the table's block-name heading.

| Section Metadata | |
| --- | --- |
| Style | left, card |
| Walk | The field |
| Depth | 1 |

- `Style`: comma-separated `left`, `right`, `center`, `wide`, `mid`, `card`, or `gap`.
- `Walk`: optional section label. It creates a stable anchor for the forthcoming walk navigation.
- `Depth`: optional number from -2 to 2; defaults to zero. Values outside the range are clamped.
- `card`: a translucent paper surface. All blocks in that section share the same surface.
- `gap`: an empty spacer of about 38vh. Authored content is never hidden to make a spacer.
- `intro`: an additional style for a title section with white text over a contrast scrim.

Example combinations: `left, card`, `right, card`, `center, mid, card`, and
`center, wide, card`. Keep body text on a paper surface or the intro scrim.
This repo's vendored loader does not interpret Section Metadata, so the project
decorator consumes it before block discovery. It currently handles Style, Walk,
and Depth only. Fragment sections receive the same decoration.

## Motion And Mood

The system's reduced-motion preference is the default. The visible Motion toggle
overrides it and remembers only `on` or `off` in localStorage. If storage is blocked,
the toggle still works for the current page. Motion off means a static field,
no content parallax, and no reveal transitions. Resize redraws the static frame.

Optional page metadata:

| Metadata | |
| --- | --- |
| field-mood | golden |

Allowed moods are `dawn`, `day`, and `golden`. Without a valid mood, light follows
scroll progress. A fixed mood changes lighting, not the walking distance.

## Local Review

Use a supported Node version (24 or newer) and install devDependencies:

```sh
npm ci
npm test
npm run lint
npx -y @adobe/aem-cli up --url https://main--coworker-lab-strohm--bstrohm84.aem.page --html-folder drafts --html-mount /drafts --no-stop-other
```

Open `http://localhost:3000/drafts/field-demo`. The HTML, nav, and footer are local
fixtures. Content and data not in drafts come from the preview site. `drafts/`,
`docs/`, and tests are excluded from Code Sync delivery in `.hlxignore`.

If the CLI reports a filesystem watcher error for a Git socket, prefix the start
command with `CHOKIDAR_USEPOLLING=1`. If npm's default cache is not writable, pass
`--cache /tmp/tequila-npm-cache`; no elevated permissions are needed.

## Preview And Publish

The canonical homepage is `/`, not `/tequila`. Chapter and directory routes stay
under `/tequila/`. Use `/` for home links; the crawl inventory and breadcrumb
structured data follow that convention.

DA owns content and sheets; GitHub owns scripts and styles. Preview the DA pages
and required data sheets before reviewing code on a feature-branch preview.
Publish content and data deliberately; merging code does not publish DA content.
Confirm the local Git remote's connection to the `bstrohm84` site before pushing.

Before production, remove or resolve UNVERIFIED content, approve the legal-age
policy, and configure response headers using the site's current configuration
service. Scripts are self-hosted, with no executable inline scripts or CDN
dependencies. The map uses third-party raster tiles, with attribution and a
local schematic fallback. Self-attestation is not verified age or identity.

## Verification Scope

Unit tests cover metadata, defensive decoration, motion preferences, canvas
singleton behavior, the DPR cap, static rendering, loop settling, and visibility.
Review the demo at 375, 768, and 1280 pixels, including keyboard use and reduced
motion. The renderer measures its own drawing time and reduces plant density
after 30 consecutive frames over 4ms. Real mid-range-phone performance and the
production Lighthouse budget require device and deployed-site measurements.

### First-Delivery Review Results

Local mobile Lighthouse: performance 99, accessibility 100, best practices 100;
FCP and LCP 0.8 seconds, total blocking time 110ms, and CLS 0. This is a demo
measurement, not a production score or a comparison against a deployed baseline.

Browser checks at 375, 768, and 1280 pixels found no horizontal overflow or
header-control overlap. Keyboard toggling, saved preferences, static reduced-motion
rendering, and nonblank canvas output passed. Axe found no WCAG violations;
canvas-background contrast still requires manual review. Five unit tests and the
repository-wide lint gate passed. CI runs both lint and the unit tests.

The first delivery reported 14 development-tool advisories. Non-breaking audit
remediation in the full-build review removed all high and critical findings.
Six moderate findings remain in the legacy ESLint/glob chain; a major lint-stack
migration has not been forced. This stack remains for review, not production.

## Block Contracts

Each block README contains its exact DA table and data contract. The first table
row is the block name, not a row of content labels. Each subsequent row is data.
Authors can omit optional cells; do not omit required text or citations.

| Block | Contract |
| --- | --- |
| Hero | [Hero](blocks/hero/README.md) |
| Walk Nav | [Walk Nav](blocks/walk-nav/README.md) |
| Key Facts | [Key Facts](blocks/key-facts/README.md) |
| Process Steps | [Process Steps](blocks/process-steps/README.md) |
| Compare Toggle | [Compare Toggle](blocks/compare-toggle/README.md) |
| Quote | [Quote](blocks/quote/README.md) |
| Callout Disputed | [Callout Disputed](blocks/callout-disputed/README.md) |
| Timeline | [Timeline](blocks/timeline/README.md) |
| Type Card | [Type Card](blocks/type-card/README.md) |
| Tequila Map | [Tequila Map](blocks/tequila-map/README.md) |
| Site Search | [Site Search](blocks/site-search/README.md) |
| Brand Index | [Brand Index](blocks/brand-index/README.md) |
| Distillery Detail | [Distillery Detail](blocks/distillery-detail/README.md) |
| Glossary | [Glossary](blocks/glossary/README.md) |
| Quiz | [Quiz](blocks/quiz/README.md) |
| Flavor Wheel | [Flavor Wheel](blocks/flavor-wheel/README.md) |
| FAQ | [FAQ](blocks/faq/README.md) |
| Source List | [Source List](blocks/source-list/README.md) |
| Table | [Table](blocks/table/README.md) |
| Corrections CTA | [Corrections CTA](blocks/corrections-cta/README.md) |
| Article Nav | [Article Nav](blocks/article-nav/README.md) |
| Age Gate | [Age Gate](blocks/age-gate/README.md) |

Paragraphs, headings, lists and images remain default content. Write citation
IDs as `[L-001]`, including adjacent IDs such as `[L-001][L-002]`. They become
keyboard-operable source buttons; Escape closes the source dialog and restores
focus. Native links, code, form controls and source-list entries are not rewritten.
If the sheet fails, original citation text remains readable.

Link glossary terms to `/tequila/learn/glossary#agave` using the stable term slug.
Definitions appear on hover/focus; Escape dismisses the tooltip. The underlying
link remains usable. A term rename requires updating incoming anchors.

## Data Editing

Edit the existing nine DA sheets under `/data`, not a CSV copy in this repo.
Keep column names unchanged. Preview a sheet to check its `/data/name.json`
endpoint, then preview its dependent pages. Publish the sheet separately only
after evidence review. Single-sheet responses must contain data, total and offset;
the loader uses limit/offset paging, skips malformed rows and caches in memory.
One worksheet needs no special name; the multi-sheet default convention is
`shared-default`, not the retired name from the initial brief.

Brand rows are brand/NOM associations, which may be historical or unresolved.
`third-party-verified`, `brand-claim` and `unverified` must remain distinct.
`additive_free_source` may be explanatory text, not a URL. Never turn a claim
into a certification. Resolve citations through the sources sheet.

Coordinate precision remains visible. Municipality centroids are not plant
entrances or designation boundaries. Low-confidence map records appear only
with `?review=1`; normal visitors see the same filtered records in the map and
list. No region polygons are fabricated when the documented GeoJSON is absent.
Review mojibake in the DA source; code does not silently rewrite names.

## Article Metadata

| Metadata | |
| --- | --- |
| template | article |
| author | Approved author name |
| publication-date | YYYY-MM-DD |
| modified-date | YYYY-MM-DD |
| breadcrumb-labels | Tequila\|History\|Origins |
| description | Accurate page description |
| nom | Four-digit NOM, on a specific distillery page only |

Article and breadcrumb JSON-LD derive from visible titles and metadata; dates and
authors are never invented. FAQ blocks generate matching FAQPage JSON-LD from
visible questions. Keep only one FAQ block per page. Configure canonical and
social metadata in DA with the actual production domain and supplied imagery.

## Full-Build Review

With the same local server running, open
`http://localhost:3000/drafts/build-demo`. It contains sample editorial copy and
reads the preview sheets. This is a local QA page, not an authored production page.
Add `?dev=1` for the preview-only Show blocks checkbox and Block inventory drawer.
Production never enables these controls from a query parameter.

```sh
npm test
npm run lint
npm run test:browser
npm run test:crawl
```

The browser runner requires Chrome, or a supported Playwright channel supplied
in PLAYWRIGHT_CHANNEL. It checks 375/768/1280px, saves review screenshots, tests
keyboard controls and citation Escape, checks canvas pixels, and runs axe.
Default browser data uses 5 distilleries, 12 brands and 20 timeline events clearly
marked SAMPLE; existing NOM identifiers are not claims about the sample names.
Use `REVIEW_REAL_DATA=1 npm run test:browser` for live preview sheets. Fixtures,
tests, docs and drafts are excluded from Code Sync delivery.

The route crawler defaults to the exact 51 master-document paths. Override
CRAWL_BASE_URL for a branch preview, or CRAWL_PATHS with comma-separated paths.
It fails on missing content or console/page errors and writes the readiness
report to [docs/review/crawl.json](docs/review/crawl.json). A failing content crawl
is not permission to invent, upload or publish DA pages.

See [Launch Handoff](docs/LAUNCH.md) for verified results, route mapping, current
configuration responsibilities and remaining approval gates.