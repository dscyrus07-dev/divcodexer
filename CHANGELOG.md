# Changelog

## 0.1.1 — maintained derivative (2026)

Fixed upstream defects and hardened the desktop surface; full details in
[`docs/technical-audit.md`](docs/technical-audit.md).

### Security

- Removed `dangerouslySetInnerHTML` from the assistant chat bubble
  (`src/components/assistant/AIAssistantPanel.tsx`) — arbitrary markup in
  message content executed; `**bold**` now renders as React `<strong>`.
- `shell.openExternal` in `desktop/electron/main.ts` now allowlists
  `https?`/`mailto:` — previously any URI scheme reached the OS handler.
- `terminal:resize` clamps renderer-supplied cols/rows to finite
  `1..500`/`1..200` before `pty.resize`.
- `store:set` rejects `__proto__`/`constructor`/`prototype` keys.
- simple-git 3 → 4 (critical `@simple-git/argv-parser` advisory);
  monaco-editor → 0.58 with `dompurify@^3.5.1` override; next → 16.5.3;
  electron 31 → 45; vite 5 → 8; electron-builder 24 → 26; eslint 8 → 9
  toolchain refresh.
- Added `LICENSE` (MIT, Divyanshu Mishra) — upstream declared MIT in
  `desktop/package.json`/README but shipped no file.

### Fixed

- `desktop/npm install` ERESOLVE failure — removed unused `@eslint/js@^10`
  devDep that conflicted with `eslint@^8`.
- `next build` failing with ~120 type errors — root `tsconfig.json` now
  excludes `desktop/` (its `@/*` alias collided with the web one).
- Root `eslint` linting `desktop/dist*` build output (~1,700 findings) —
  added to `globalIgnores`.
- `react-hooks/set-state-in-effect` error in `CommandPalette.tsx` —
  render-phase reset replaces the effect; `Fuse` index now `useMemo`'d.
- simple-git v4 named-export migration in `desktop/electron/ipc/git.ts`.
- vite.config migrated to rolldown `codeSplitting.groups` and
  `import.meta.dirname`.

### Docs

- `docs/technical-audit.md`, `system-design.md`, `MRD.md`, `PRD.md`,
  `diagrams/{architecture,ipc-flow}.mmd`; README desktop section +
  attribution.
