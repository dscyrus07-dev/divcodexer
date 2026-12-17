# Market requirements — DivCodexer

## 1. Problem

Learning-oriented "build your own IDE" projects are usually either (a) pure
UI mockups with no real editing, or (b) production forks too large to study.
There is a niche for a **small, honest reference architecture**: a real
Electron IDE — file tree, Monaco, git, terminal — in a codebase a developer
can read end-to-end in an afternoon.

## 2. Target users

| Segment | Need |
| --- | --- |
| Developers studying Electron IPC patterns | A minimal-but-real main/preload/renderer split with security defaults on |
| Portfolio/hackathon builders | A forkable IDE shell to extend (AI panel, LSP, debuggers) |
| Tool builders | Reference for node-pty + simple-git + Monaco integration |

## 3. Market context

- VS Code/OSS Code: massive extension API surface — not a teaching artifact.
- Cursor/Windsurf: closed source.
- Existing tutorial IDEs: typically stop at "Monaco in a window" — no git,
  no terminal, no persistence.

## 4. Requirements

### Functional

- FR-1 Explorer reads a real directory (open dialog, lazy tree, CRUD).
- FR-2 Editor opens/saves real files with dirty tracking (`Ctrl+S`).
- FR-3 Git panel shows real status and stages/commits/pushes.
- FR-4 Terminal spawns real shells via node-pty with xterm.js.
- FR-5 Command palette fuzzy-searches commands.
- FR-6 Recents + last workspace persist across launches.
- FR-7 Window chrome handled in-app (frameless + IPC controls).

### Non-functional

- NFR-1 Electron security baseline: contextIsolation on, nodeIntegration
  off, preload bridge only; external links scheme-allowlisted. *(hardened
  in this derivative)*
- NFR-2 No unescaped HTML sinks in the renderer. *(fixed in this derivative)*
- NFR-3 `npm install`/`npm run build` must work on a clean clone.
  *(fixed in this derivative — upstream failed both trees)*
- NFR-4 Dependency hygiene: zero vulnerabilities in shipped/runtime deps;
  build-tool-only findings documented.

## 5. Out of scope

- A working AI backend (panel is a UI stub — "AI-powered" is aspirational).
- LSP/IntelliSense, debugging, extension marketplace (UI placeholders only).
- Auto-update distribution.