# Technical audit — DivCodexer

| | |
| --- | --- |
| Source repository | https://github.com/divyanshu-iitian/DivCodexer-An-open-source-IDE- |
| Audited commit | `fa33b8e` (`main`, 4-commit history) |
| Derivative repository | https://github.com/dscyrus07-dev/divcodexer |
| License | MIT — **upstream shipped no `LICENSE` file**; declared via `desktop/package.json` `"license": "MIT"` and README "License: MIT". A `LICENSE` file was added in this derivative consistent with that declaration. |
| Audit date | 2026 |

## 1. Summary

DivCodexer is an AI-IDE *shell* in two halves:

- **`src/`** — Next.js 16 + React 19 marketing/prototype UI: VS Code-style
  layout (activity bar, sidebar panels, status bar), welcome dashboard, AI
  assistant panel — all mock data, no backend.
- **`desktop/`** — a separate Electron 31 + Vite + React 18 app with **real**
  integrations: filesystem IPC handlers, `simple-git` source control,
  `node-pty` terminals, xterm.js, Monaco tabs, command palette (Fuse.js),
  JSON persistence store.

The desktop half is the substantive component: `electron/main.ts` +
`preload.ts` (contextIsolation on, nodeIntegration off) + five IPC modules
(`window`, `fs`, `git`, `terminal`, `store`) under ~500 LOC, with a Vite
renderer (`features/{explorer,editor,git,terminal,search,assistant}`,
three zustand stores, service layer wrapping `window.electronAPI`).

## 2. Audit method

1. Read all Electron main/preload/IPC sources and the renderer
   hooks/services/stores; skimmed the Next.js components.
2. Baseline: root `npm install` ok → `npm run lint` **1 error**
   (`react-hooks/set-state-in-effect`), `npm audit` **34 vulnerabilities
   (3 critical)**; `next build` **fails** (~120 TS errors — see 3.1.6).
   Desktop `npm install` **fails outright** (ERESOLVE — see 3.1.5).
3. History secret scan — clean (4 commits).

## 3. Findings

### 3.1 Fixed in this derivative

| # | Severity | File | Issue |
| --- | --- | --- | --- |
| 1 | **High** | `src/components/assistant/AIAssistantPanel.tsx` | **XSS via `dangerouslySetInnerHTML`.** Chat message content — user text and future model output — was injected as HTML after a regex that only wraps `**bold**`; any markup (e.g. `<img onerror>`) executed. **Fix:** `**bold**` rendered as React `<strong>` elements; `dangerouslySetInnerHTML` removed. |
| 2 | **High** | `desktop/electron/main.ts` | **Unrestricted `shell.openExternal`.** `setWindowOpenHandler` forwarded *any* URL to the OS handler — `file://`, custom URI schemes, phishing links from renderer content. **Fix:** allowlist `https?:`/`mailto:`; window still denied. |
| 3 | Medium | `desktop/package.json` | **`npm install` fails (ERESOLVE).** Unused devDep `@eslint/js@^10` (never imported by `eslint.config.mjs`) demands `eslint@^10` while `eslint@^8` is pinned; lockfile was produced with `--legacy-peer-deps`. **Fix:** dropped `@eslint/js`; clean `npm install` now works. |
| 4 | Medium | `tsconfig.json` (root) | **`next build` fails.** `include: ["**/*.ts","**/*.tsx"]` swept `desktop/src` into the Next typecheck where `@/*` maps to `./src/*` — ~120 `TS2305`/`TS2724` errors on a clean clone. **Fix:** `"exclude": [..., "desktop"]` (desktop has its own tsconfig + Vite build). |
| 5 | Medium | `eslint.config.mjs` (root) | **Lint covered build output.** `globalIgnores` lacked `desktop/dist/**`, `desktop/dist-electron/**`, `desktop/release/**` → ~1,700 findings on generated bundles after `npm run build`. **Fix:** ignores added. |
| 6 | Medium | `desktop/src/features/editor/CommandPalette.tsx` | `react-hooks/set-state-in-effect` **lint error** (`setSelectedIndex(0)` in an effect) + a new `Fuse` index rebuilt every render. **Fix:** React-endorsed render-phase reset (`prevQuery` compare) + `useMemo`'d index. |
| 7 | Low | `desktop/electron/ipc/terminal.ts` | `terminal:resize` passed renderer-supplied `cols`/`rows` straight to `pty.resize` — NaN/negative/huge values reach the native layer. **Fix:** clamp to finite integers in `1..500`/`1..200`. |
| 8 | Low | `desktop/electron/ipc/store.ts` | `store:set` accepted `__proto__`/`constructor`/`prototype` keys — prototype-pollution foot-gun on a persisted map. **Fix:** keys rejected. |
| 9 | Low | — | **Toolchain staleness/blockers:** simple-git 3 (critical `argv-parser` advisory) → 4 (named-export migration in `ipc/git.ts`); Electron 31 → 45; Vite 5 → 8 (rolldown: `manualChunks` → `codeSplitting.groups`, `__dirname` → `import.meta.dirname`); electron-builder 24 → 26; eslint 8 → 9 + `@typescript-eslint` 7 → 8 + `eslint-plugin-react-hooks` → 5; Next/eslint-config-next 16.2.9 → 16.5.3; monaco-editor → 0.58; `dompurify` override → 3.5.1 (monaco bundles a vulnerable copy; no fixed monaco release exists). |

### 3.2 Verified design choices (not bugs)

- `nodeIntegration: false`, `contextIsolation: true`, preload-only bridge —
  correct Electron posture. `sandbox: false` is required for `node-pty`.
- `fs:*` handlers accept absolute paths — by design for a local IDE (the
  renderer is the user's own code, same trust model as VS Code's extensions
  host); not treated as a vuln, but noted as the trust boundary.
- Terminal data is broadcast to all windows — single-window app; harmless.
- `desktop/.gitignore` covers `dist/`/`release/`/`node_modules`.

### 3.3 Residual risks (documented, not fixed)

- **13 moderate/high audit findings remain inside `electron-builder`'s
  vendored deps** (`app-builder-lib`'s nested `tar`/`minimatch`/`semver`/
  `glob`). They are build-time-only (packaging tool, never shipped in the
  app) and every fix path violates the tool's declared ranges — left
  deliberately; revisit when electron-builder cuts a patched release.
- `node-pty` prebuilds for Electron 45's ABI may require a local rebuild
  (`electron-rebuild`) on some platforms — flag for `npm run dev` setup.
- `fs:readFile` returns raw UTF-8 for any file — binary files open as mojibake.
- No CSP on `loadFile`/`loadURL`; renderer is bundled-only, so impact is low.

## 4. Validation evidence

| Check | Result |
| --- | --- |
| Root `npm install` | clean |
| Root `npm run lint` | 0 errors, 1 benign warning |
| Root `npm run build` (Next 16.5.3) | **green** (was ~120 errors) |
| Root `npm audit` | **0 vulnerabilities** (was 34) |
| Desktop `npm install` | **clean** (was ERESOLVE failure) |
| Desktop `npm run lint` (eslint 9 flat) | clean |
| Desktop `npm run build` (tsc + vite 8 + tsc-electron) | **green** |
| Desktop `npm audit` | 13 residual, all inside electron-builder (build-time only) |
| History secret scan | clean |

## 5. Derivative changes

Code: `src/components/assistant/AIAssistantPanel.tsx`,
`desktop/electron/main.ts`, `desktop/electron/ipc/{terminal,store,git}.ts`,
`desktop/src/features/editor/CommandPalette.tsx`, `desktop/vite.config.mts`,
`eslint.config.mjs`, `tsconfig.json`, `package.json` + lockfile,
`desktop/package.json` + lockfile. New: `LICENSE` (MIT, Divyanshu Mishra —
per upstream's declared licence), `docs/`, README desktop section +
attribution.
