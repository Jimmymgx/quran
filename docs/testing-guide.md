# Testing guide

The project has no test framework. The checks are small Node scripts that drive a real Chromium through `playwright-core`, plus one pure unit check. They were written during phases R4–R10.1 and are kept in `tests/`. They exercise the **mock-data frontend only**; nothing here tests a backend.

## Prerequisites

- Node 18 or newer (developed on Node 22).
- `npm install` (installs `playwright-core` and `axe-core` as dev dependencies).
- A Chromium: either run `npx playwright-core install chromium` once, or point `CHROME_PATH` at an installed Chrome/Chromium binary.
- The app running somewhere. For the most trustworthy results use the production build:

```bash
npm run build
npm run preview -- --port 4173        # then BASE_URL=http://localhost:4173
# or: npm run dev                      # default BASE_URL http://localhost:5173
```

Environment variables (all optional):

| Variable | Meaning | Default |
|---|---|---|
| `BASE_URL` | Address of the running app | `http://localhost:5173` |
| `CHROME_PATH` | Chromium/Chrome executable | the Playwright-managed browser |
| `W` | Comma-separated viewport widths for the accessibility check | `1440,390,360,430,768,1024,1280,1920,2560` |
| `N` | Repetitions for `load-stability-live-pages` | `12` |

Screenshots and reports are written to `tests/output/` (git-ignored).

## Running

```bash
npm run test:unit                       # pure Node, no browser, no server
npm run test:e2e                        # every e2e check except the load-* diagnostics
npm run test:e2e -- recitation          # only files whose name contains "recitation"
npm run test:a11y                       # axe + overflow + broken images on every route
node tests/e2e/no-external-requests.mjs # a single check
```

Most scripts print `PASS …` / `FAIL …` lines. A few print a summary for you to read instead (`shell-navigation`, `click-crawler`, `table-filter-settling`, the `load-*` diagnostics, the accessibility and visual checks); `npm run test:e2e` only counts the `FAIL` lines, so read those summaries too. The unit check exits non-zero on failure. The e2e checks share the in-memory demo state per page load, so they are order-independent but must run against a fresh page load of the app (they do). Run them one at a time on a quiet machine: changing files under `src/` while they run makes the dev server reload and causes false timeouts.

## What each check is for

### `tests/unit/`
| File | Purpose |
|---|---|
| `juz-coverage.test.mjs` | The 30 juz segments cover all 6,236 verses exactly once, in order, and agree with `juzOf`. Transpiles `src/data/quranMeta.ts` in memory. |

### `tests/e2e/`
| File | Purpose |
|---|---|
| `shell-navigation.mjs` | Smoke check (prints a summary, no PASS/FAIL lines): teacher shell screenshot, mobile admin search, the four public routes render without page errors, the login button navigates. |
| `public-site.mjs` | Landing page sections, level explorer, FAQ, apply form (does **not** send; ends with "not sent yet"), login, mobile menu. |
| `admin-portal.mjs` | Applications (level test, accept, reject), students, transfers, teachers, schedule conflicts, exams and promotion, levels calculator, reports, settings. |
| `teacher-portal.mjs` | Teacher overview, recitation logger, attendance, grades, exams, notes, student profile, live page states. |
| `teacher-recitation-flow.mjs` | Finished-surah passage picker (no invented homework), charts, mobile exam dialog. |
| `recitation-scoring.mjs` | **Scoring integrity**: all criteria start unassessed, zero is accepted and shown, save is blocked until all four are scored, total and homework suggestion appear only when complete, Arabic digits accepted, out-of-range rejected. |
| `recitation-first-score-zero.mjs` | A new student's first recitation scored 0 shows ٠ (not "not assessed") and later averages correctly. |
| `student-portal.mjs` | Student home, assignments, map, grades, achievements, certificates (print), profile. |
| `parent-portal.mjs` | Parent home, child switching, progress, attendance, reports, recommendations, messages. |
| `live-classroom.mjs` | Simulated classroom: Mushaf panel with real text, controls, queue, ended state, teacher and student views. |
| `table-filter-settling.mjs` | Regression for a table that briefly shows stale rows after a filter change (router transition delay). |
| `click-crawler.mjs` | Clicks every visible button on every route; reports clicks with no effect, page errors and console errors. Known: the `/design-system` specimen buttons do nothing by design. |
| `no-external-requests.mjs` | No request leaves the app origin and the self-hosted fonts load from `/fonts/` (200 or 304). |
| `load-*.mjs` | **Diagnostics, not pass/fail**: repeated loads of the live pages, time to network idle, request timeline. Used to investigate reported connection errors. Excluded from the default run. |

### `tests/accessibility/`
| File | Purpose |
|---|---|
| `axe-and-overflow.mjs` | For every route and width: axe-core violations, horizontal overflow, broken images, console errors, undersized touch targets (informational). Writes `tests/output/r10a.json`. |

### `tests/visual/`
| File | Purpose |
|---|---|
| `about-image-density.mjs` | Measures the About image frame against the file's pixel width at 1×, 2× and 3× device pixel ratios and reports "sharp" or the upscale factor. Also saves screenshots to `tests/output/`. |

Screenshots are for **human review**; no check compares images pixel by pixel.

## Known limitations

- Chromium only; no Firefox, Safari, screen-reader or physical-device coverage.
- Assertions use Arabic UI text, so a copy change can break a check on purpose; update the check together with the copy.
- The checks assume the seeded demo data and the fixed demo date (Saturday 2026-12-05 17:35).
- `tests/lib/env.mjs` changes the working directory to `tests/output/` so relative screenshot names land there.
