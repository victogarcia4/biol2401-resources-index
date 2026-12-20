# Validation results

Reviewed locally in Chromium using Playwright CLI. Build and data checks pass with Node.js 24.14.1. The app has no npm runtime/build dependencies.

| Check | Result |
| --- | --- |
| Google Doc versus supplied Markdown | All 1,925 URL destinations match |
| Source versus generated JSON | All source links preserved exactly once |
| Source versus complete HTML index | All 1,925 links preserved exactly once |
| Catalog | 12 chapters; 171 objectives; 55 extra activities; 969 slides |
| Chapter selection and outcome expansion | Passed; first CH01 outcome exposes its 6 source slides |
| Global search | Passed; homeostasis returns matches across 2 chapters |
| Extra-practice filter | Passed; excludes learning outcomes |
| Video filter | Passed; excludes audio/slides and retains Brandon Pletsch attribution |
| Empty results and reset | Passed; reset restores 12 chapter cards |
| Dialog and keyboard | Opens, Escape closes, focus returns to trigger |
| Reading size and contrast | 200% text and high contrast tested |
| Reflow | No page overflow at 390 px; no page overflow at 320 px with 200% text |
| axe-core 4.10.3 | No WCAG A/AA violations detected in home, expanded outcome, dialog, and 200%-text/high-contrast states |
| Offline | Cached shell, chapter navigation and global search work after offline reload |
| Offline complete index | All 1,925 external links remain listed |
| JavaScript disabled | Complete HTML index lists all 1,925 external links |
| PWA | Manifest, raster/maskable icons, service worker and cache verified |
| Chromium installability | Only reported issue: the automated browser runs in incognito; actual installation was not performed |

The offline cache contains 13 app assets. Third-party destinations are not cached. The cache version is derived from built file contents and changes on a build that changes an app asset.

Screenshots and local browser-review snippets are in `output/playwright/` and are intentionally ignored by Git. Automated checks are not a legal compliance certification. Screen-reader review, real iOS/Android installation, human accessibility review, and linked resource playback/access remain outstanding. Deployment links and update commands are recorded in the README.
