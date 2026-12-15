# Launch Handoff

## Status

The implementation stack is review code. Main has not been merged and no DA
content or site configuration has been changed or published by this work.

The master-document inventory is [routes.json](routes.json): 51 paths, updated
to use the confirmed homepage `/` rather than the original `/tequila` entry,
including 18 specific NOM pages and five navigation/footer/shared fragments.
The local proxy uses main's preview content with the current local code.
The latest inventory crawl found **48 reachable paths and three HTTP 404 paths**.
All 18 planned individual NOM pages are now reachable. The following still
return 404 both through the local proxy and directly on main's AEM preview host:

- `/tequila/traditions/palenques-and-tahona`
- `/tequila/traditions/agave-spirits-heritage`
- `/tequila/traditions/voices-and-sources`

This does not establish that their documents are absent from DA; check document
paths and preview status. See [the current report](review/crawl.json). `/tequila`
is not a required homepage route and is no longer counted as a missing page.

## Evidence And Authoring Gates

1. Use `/` as the canonical homepage and in home links. Keep the chapter paths
  under `/tequila/`; do not require a separate `/tequila` homepage document.
2. Verify and preview the three unavailable paths listed above. Convert the master document's
   ordinary tables/default prose into the intended interactive block contracts
   deliberately; code must not infer legal classifications from arbitrary text.
3. Use the existing DA data sheets. Preserve confidence, coordinate precision,
   historic/unresolved NOM associations, additive-free claim status, dates and
   citations. Repair encoding in DA after checking original spellings.
4. Resolve or remove every UNVERIFIED claim before publication. Review source
   URLs and citation IDs, not just whether a link is clickable.
5. Add the Corrections CTA on methodology under the authored `corrections`
   anchor, and the legal-age/responsible-drinking fragments in shared content.
6. Approve the age self-attestation wording, applicable jurisdictions and exit
   destination. The production gate is in scripts/site-config.js and cannot be
   bypassed by `?dev=1`. Session storage holds only a non-sensitive confirmation.

## Distillery Routing

The Distillery Detail block accepts an explicit `nom` metadata value or the
last four-digit path segment. A per-record metadata value intentionally wins.

All 18 planned pages are now individually reachable. Keep approved prose around
the block and matching NOM metadata on those pages. This supports previewable
documents without relying on an unverified routing rule.

Optional complete-directory mapping proposal: after validating the current
site-configuration schema, map `/tequila/distilleries/{four-digit-NOM}` to one
shared DA template while preserving the original request pathname. Leave `nom`
metadata empty in that shared template. Resolve an individually authored path
before the generic template, so approved custom pages override it. Unknown NOMs
must return an intentional missing-record result, not a fabricated distillery.
Test a planned NOM, an unplanned real NOM, an authored override and an invalid
NOM. Do not apply a wildcard rule until those checks and site-owner approval.

Search selections use the existing `/tequila/distilleries?nom=1068` map route.
The 18 planned individual NOM pages are now reachable; additional directory NOMs
still need individual pages or the approved mapping before every possible
brand-table detail link can be treated as available. The 51-path crawl covers
the planned inventory, not every possible directory record.

## Current AEM Configuration

Use the site's configuration at tools.aem.live. AGENTS.md explicitly retires
fstab.yaml, helix-query.yaml and paths.json; no replacement legacy config has
been added. Configuration changes require separate review and authorization.

Query-index proposal for the current configuration UI/API: include the published
canonical homepage `/` and `/tequila/` content, excluding `/data`, `/fragments`, `/drafts`, `/docs`
and test assets. Required fields are path, title, description, template, author,
modified date, region and NOM. Confirm extraction expressions against actual
rendered metadata with one article, one region and one NOM page before rollout.
The interactive search already uses the verified JSON sheets and does not rely
on a missing query index. Never introduce a public search backend implicitly.

Sitemap proposal: use the platform's current sitemap configuration for canonical
published pages, including approved individual NOM routes; exclude fragments,
sample paths, query-state variants and noindex pages. Validate the generated
`/sitemap.xml`, canonical domain and published route set after content goes live.
Include `/` as the homepage, not `/tequila`. Do not advertise unavailable or
unreviewed pages as published canonical pages.

Preserve the existing nonce/Trusted Types bootstrap. Configure and verify real
response headers, not only local meta tags: CSP, frame-ancestors/clickjacking,
HSTS on the production HTTPS domain, nosniff and Referrer-Policy. Confirm the
approved tile provider in img-src, self-hosted module loading, structured data
and generated map styles under CSP. The existing permissive default Trusted Types
policy is not a general HTML sanitizer; new blocks use DOM/text APIs instead.

## Integrations Not Invented

- Correction submissions remain disabled until an approved same-origin endpoint
  exists. Add server Origin/schema/size checks, rate limits, abuse prevention and
  retention policy before activation; no auto-fetching untrusted source URLs.
- No region GeoJSON exists in the source dataset. Municipality points are used
  honestly; supply reviewed polygons and a defined same-origin schema separately.
- OpenStreetMap raster tiles are a third-party network request with attribution.
  Approve privacy disclosure and a production-scale provider before public traffic.
- Legal, identity/age verification, analytics and consent requirements need their
  own decisions. The new code does not pretend a banner supplies those services.

## Verified Review Results

- 38 unit tests cover data paging/retries/bad rows, URL safety, source parsing,
  editorial defensive rendering, keyboard states, search ranking, shared filters,
  offline map parity, launch policy, fixture labels and field/motion behavior.
- Repository-wide ESLint and Stylelint pass. Editor diagnostics are clean.
- Chrome review at 375, 768 and 1280px: no horizontal overflow, no page exceptions,
  zero axe WCAG A/AA violations. Screenshots are in review/build. Keyboard tabs,
  combobox selection, quiz feedback, citation Escape and map fallback pass.
- Live-sheet manual review loaded 53 glossary terms, 304 sources and 176 normal
  map/list directory records. Source confidence, not fabricated coordinates,
  controls the default location count.
- Full local mobile Lighthouse: performance 97, accessibility 100, best practices
  100; FCP 0.8s, LCP 2.6s, TBT 0ms, CLS 0.001, no warnings. The age notice was
  stabilized before this result. This is not a deployed-site or real-phone result;
  verify the LCP budget on representative authored pages and actual devices.
- The homepage and both local demos pass the console/error crawl. The latest
  51-path inventory crawl passes 48 paths without console/page errors and fails
  on three preview 404s listed above. All 18 planned NOM pages are reachable.
  Re-run after the remaining pages are previewed or paths corrected.
- Non-breaking npm audit fixes removed all high/critical findings. Six moderate
  development-only ESLint/glob-chain advisories remain; do not force an ESLint
  major upgrade without migrating Airbnb configuration and rerunning CI.

## Release Sequence

Review and merge the draft stack bottom-up only after approval. Re-run unit,
lint, browser, content-crawl, deployed Lighthouse and header checks on the final
branch. Preview reviewed DA pages/sheets, verify links and legal controls, then
obtain launch approval before merging main or publishing content. Merging code
and publishing DA content are separate operations. Keep a rollback commit and
content-version plan; never treat a green code build as content approval.