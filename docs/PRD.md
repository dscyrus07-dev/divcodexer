# Product requirements — DivCodexer

## 1. Product statement

A readable, working Electron IDE shell: open a real folder, edit files in
Monaco, run a real terminal, commit with git — in ~100 source files a
developer can fully understand, fork, and extend.

## 2. User stories

- As a **learner**, I read `electron/ipc/*.ts` and understand the whole
  main-process surface in one sitting.
- As a **forker**, I `npm install && npm run dev` and get a working IDE
  immediately. *(broken upstream — fixed in this derivative)*
- As a **maintainer**, `npm run lint` covers the source, not `dist/`.
  *(broken upstream — fixed in this derivative)*

## 3. Feature requirements

| Requirement | Detail | Status |
| --- | --- | --- |
| Web prototype | Next.js IDE-chrome mockup, mock data | shipped |
| Desktop shell | Frameless window, activity bar, status bar, tabbed editor | shipped |
| File ops | open dialog, lazy tree (depth ≤4), CRUD via IPC | shipped |
| Git | status/stage/unstage/discard/commit/push/pull | shipped (simple-git 4) |
| Terminal | node-pty + xterm, resize clamp, session map | shipped |
| Palette | Fuse.js fuzzy commands | shipped (memoized index) |
| Persistence | recents + last workspace JSON store | shipped |
| XSS-free chat | React-rendered `**bold**`, no innerHTML | **this derivative** |
| Scheme allowlist | `https?`/`mailto` only via openExternal | **this derivative** |
| Store hardening | `__proto__`/`constructor`/`prototype` keys rejected | **this derivative** |
| Clean install/build | both package trees | **this derivative** |
| LICENSE file | MIT text matching declared licence | **this derivative** |

## 4. Release-quality gates (this derivative)

- Root: `npm install`, `lint`, `next build`, `audit` → clean / 0 vulns.
- Desktop: `npm install`, `lint`, `build` → clean; `audit` → 0 runtime,
  13 dev-only findings inside electron-builder (documented).
- No tests exist upstream; none added (no harness — UI/e2e only; noted).

## 5. Non-goals for this derivative

- No AI backend, LSP, or debugger wiring — shell only.
- No auto-updater, signing, or release pipeline.
- No new runtime dependencies.