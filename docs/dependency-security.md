# Dependency security notes

Recorded from `npm audit` on 2026-12-10 for the installed tree (`vite@5.4.21`, `esbuild@0.21.5`, `react-router-dom@6.30.6`). The advisory database changes daily; re-run `npm audit` before acting. **No breaking upgrade was made in the frontend release, and `npm audit fix --force` must not be used** (it would jump to Vite 8 and React Router 7 in one step).

## 1. Vite 5 and esbuild (development tooling)

| Package | Installed | Affected | Advisory (summary) | Fixed in |
|---|---|---|---|---|
| esbuild | 0.21.5 | `<=0.24.2` | GHSA-67mh-4wv8-2f99: any website can send requests to the esbuild dev server and read the response | 0.25.0 (comes with Vite 6.x or newer) |
| vite | 5.4.21 | `<=6.4.3` (several advisories) | GHSA-4w7w-66w2-5vf9 path traversal in optimized-deps `.map` handling (`<=6.4.1`); GHSA-9jrq-w75r-8gcw cross-origin script execution via custom middleware; GHSA-rq7h-c2jc-7f22 and GHSA-fx2h-pf6j-xcff `server.fs` allow/deny bypass cases (Windows alternate paths); `launch-editor` issues on Windows (GHSA-v6wh-96g9-6wx3, GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-587h-7wmj-h5pm) | `audit` offers Vite 8.4.2 (breaking) |

**Exposure:** all of these concern the **development server** (`npm run dev`), not the built site. The production bundle in `dist/` contains no Vite or esbuild code, and Vercel serves static files only. Risk is limited to a developer who opens a malicious web page while `npm run dev` is running; mitigate by not browsing untrusted sites during development, and by not exposing the dev server to the network (`--host`).

**Recommended upgrade path (separate maintenance task):**
1. New branch. Upgrade `vite` and `@vitejs/plugin-react` together, one major at a time (5 → 6 → latest), reading each migration guide; check the Node version required.
2. Re-check `vite.config.ts`, `tsconfig`, the `@/` alias and the Tailwind/PostCSS setup after each step.
3. Run `npm run build`, `npm run test:unit`, then `npm run test:e2e` and `npm run test:a11y` against `npm run preview` (see `docs/testing-guide.md`).
4. Review the bundle sizes and the Vercel preview before merging.

## 2. React Router (shipped in the browser bundle)

`npm audit` also reports `react-router` / `react-router-dom` 6.30.6 (affected range 6.0.0 – 7.18.2, severity high). There is **no fix inside the 6.x line**; the fixed versions are 7.18.0 and 7.18.3.

| Advisory | Affects | Relevance to this app |
|---|---|---|
| GHSA-wrjc-x8rr-h8h6 open redirect via backslash in `<Link>` / `useNavigate` (`>=6.0.0 <7.18.0`) | client navigation | Every `to=` and `navigate()` target in `src` is a constant internal path or a number-based path (for example `/student/map?juz=${n}`); no navigation target is built from user input or a query string. |
| GHSA-7m2v-44vx-v55w open redirect via tab character in `redirect()` paths (`>=6.4.0 <7.18.3`) | `redirect()` in data routers | The app does not use `redirect()`, loaders or actions (plain `<Routes>`). |
| GHSA-337j-9hxr-rhxg constructor injection in `deserializeErrors()` during SSR hydration (`>=6.4.0 <7.18.0`) | server rendering | No SSR in this project. |
| GHSA-x8j4-g9rr-8j87 polynomial-time ReDoS in `matchPath` / `matchRoutes` trailing-slash handling (`>=6.0.0 <7.18.3`) | route matching | Runs in the visitor's own browser on the URL they opened. The effect is at most a slow tab for that visitor; it cannot affect a server or other users. |

This is an assessment of the current code, not a guarantee: any future feature that builds a redirect or navigation target from user input must be reviewed against the open-redirect advisories first.

**Recommended upgrade path (separate maintenance task):** move to `react-router-dom` 7.18.3 or newer. React Router 7 is designed as the upgrade of 6.x: the app already opts in to the `v7_startTransition` future flag, so enable the remaining `v7_*` future flags on 6.30 first, fix any warnings, then change the dependency (`react-router-dom` v7 re-exports the same API; imports may move to `react-router`), and re-run the checks above. Test navigation, `?student=` / `?child=` query handling and the not-found routes explicitly.

## 3. Other

- `playwright-core` and `axe-core` are dev dependencies for the checks in `tests/` and are not part of the production bundle.
- Fonts are self-hosted (SIL OFL, see `public/fonts/LICENSES.md`); there is no runtime third-party request.
