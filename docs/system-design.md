# System design — DivCodexer

Two independent toolchains in one repository; no shared packages.

## 1. `src/` — Next.js web prototype

Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui + Monaco +
zustand. A static mockup of the IDE chrome:

```
src/app/page.tsx → components/layout/IDELayout
  ├─ ActivityBar         view switcher → store/workspace.sidebarView
  ├─ Sidebar → sidebar/*Panel          mock explorer/search/git/extensions
  ├─ dashboard/WelcomeDashboard        quick actions + mock recents
  └─ assistant/AIAssistantPanel        mock chat + model picker
store/workspace.ts  (zustand: sidebar, aiPanel, recents)
```

The AI panel renders `**bold**` markdown as React `<strong>` elements
(this derivative removed a `dangerouslySetInnerHTML` path).

## 2. `desktop/` — Electron app (the real product)

```
electron/main.ts      BrowserWindow (frame:false, contextIsolation,
                      nodeIntegration:false, sandbox:false)
                      ├─ dev: loadURL(:5173) / prod: loadFile(dist/index.html)
                      └─ setWindowOpenHandler → openExternal https/mailto only
electron/preload.ts   contextBridge → window.electronAPI (invoke/send/on)
electron/ipc/
  window.ts   minimize/maximize/close (focused window)
  fs.ts       openFolder dialog, readDir, readFile, write/create/rename/
              delete/exists — absolute paths, sync fs
  git.ts      simple-git 4: status(+branch/ahead/behind), commit, push,
              pull, stage/unstage/discard
  terminal.ts node-pty sessions map; create (invoke) + input/resize/destroy
              (send); broadcast terminal:data/exit to all windows
  store.ts    JSON map at userData/divcodexer-store.json; proto-keys rejected

src/ (Vite renderer)
  features/explorer   FileTree (lazy depth-4), ContextMenu, useFileTree
  features/editor     EditorPane (Monaco), TabBar, CommandPalette (Fuse)
  features/git|search|terminal|assistant  panels (terminal = xterm.js)
  services/*          thin window.electronAPI wrappers
  stores/*            zustand: editor (tabs/dirty/viewState),
                      workspace (path/tree/recent), ui (panels/shortcuts)
  hooks               useShortcuts (Ctrl+S/I/`), usePersistence (store:)
```

### Data flow

```
renderer service → ipcRenderer.invoke → electron/ipc handler → OS (fs/git/pty)
pty output → webContents.send("terminal:data") → renderer onTerminalData → xterm
zustand subscribe → services/persistence → store:set → JSON on disk
```

## 3. Trust boundaries

- Renderer ↔ main: only via the preload bridge; no Node APIs exposed.
- IPC handlers trust renderer paths/commands (local-app model — same as any
  Electron IDE); network-facing surface is none (no remote content loaded).
- `node-pty` and `simple-git` run with the user's privileges — expected.
- External URLs: only `https?`/`mailto` may reach `shell.openExternal`.

## 4. Build

- Root: `next build` (web mock) — excludes `desktop/`.
- Desktop: `tsc -p tsconfig.electron.json` (main/preload → `dist-electron/`,
  CommonJS) + `vite build` (renderer → `dist/`, rolldown via Vite 8).
- `npm run dist` → electron-builder (NSIS/DMG/AppImage config in
  `desktop/package.json`; 13 transitive dev-only audit findings remain).

## 5. Diagrams

- `diagrams/architecture.mmd` — two-process structure and IPC surface.
- `diagrams/ipc-flow.mmd` — terminal session sequence.
