# Walking Field: First Delivery

This delivery includes the decorative field, section layouts, parallax, reveals,
reading progress, and a Motion toggle. Data-driven blocks and the production age
gate are separate deliveries. Do not publish the sample demo as site content.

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

DA owns content and sheets; GitHub owns scripts and styles. Preview the DA pages
and required data sheets before reviewing code on a feature-branch preview.
Publish content and data deliberately; merging code does not publish DA content.
Confirm the local Git remote's connection to the `bstrohm84` site before pushing.

Before a production launch, remove or resolve UNVERIFIED content, complete the
age-notice fragments and production age gate, and configure CSP as response
headers using the site's current configuration service. The local demo uses a
self-hosted-script CSP; no inline scripts or third-party libraries are added.
Do not treat the demo's age notice as a production age-verification mechanism.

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

The dependency audit reports 14 development-dependency advisories, including one
critical transitive advisory. Dependency remediation and the production launch
safeguards above remain follow-up work; this first delivery is for review only.