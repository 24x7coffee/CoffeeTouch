# 09 — Troubleshooting

> Fast fixes for the most common issues we hit during setup and UI work.

## Build errors

### “Missing script: build”
- Cause: package.json has no "build" script (we call Vite directly).
- Fix: run `npx vite build` from the **repo root** (where vite.config.js lives).
- @CMD: npx vite build

### “Could not resolve entry module "index.html"”
- Cause: running Vite from the wrong folder (e.g., app/src).
- Fix: build from repo root.
- @CMD: Set-Location "C:\path\to\Coffee-Touch-Screen"; npx vite build

### “Unknown option --root” (Vite)
- Cause: `--root` isn’t a Vite CLI flag (we set it in config).
- Fix: just run `npx vite build` (vite.config.js already sets root: 'app').

### “require is not defined in ES module scope”
- Cause: Electron main was treated as ESM due to "type": "module".
- Fix:
  1) Rename main.js → main.cjs
  2) Set `"main": "main.cjs"` in package.json
- @NOTE: Keep preload as preload.cjs; renderer stays ESM via Vite.

## Window shows white/black or wrong page

### Blank/white
- Cause: build missing; Electron loaded fallback `index.html`.
- Fix:
  - @CMD: npx vite build
  - Check terminal for `[CTS] UI: ...\app\dist\index.html` on launch.

### Black screen / assets not found
- Causes:
  - Vite base not set for file:// loads.
  - Assets not under app/public.
- Fix:
  - Ensure vite.config.js has `base: './'`.
  - Move images to `app/public/...` and reference with paths like `bg/coffee.jpg`.
  - Rebuild UI.
- @CMD: npx vite build

### Menu bar showing
- Fix: BrowserWindow option `autoHideMenuBar: true` (already set). At runtime: `win.setMenuBarVisibility(false)`.

## Scaling / centering issues

### “Black to east/south”, anchored top-left
- Cause: canvas not centered when larger than window.
- Fix: `.stage` must use `position:absolute; top:50%; left:50%; transform: translate(-50%,-50%) scale(S);` and `.stageWrap` must be absolute with overflow hidden.
- @DOC: Prefer “Use Viewport” preset when you want exact screen mapping.

### Wrong base/scale
- Fix: Use the **Resolution** dropdown → “Use Viewport” or pick a fixed base (1080p/720p).
- Status pill shows `<baseW>×<baseH> @ <scale>%`.

## Readability / UI contrast

### Button labels too dark on Windows
- Cause: native button color not inheriting.
- Fix in styles.css:
  - `button, input, select { color: inherit; font: inherit; }`
  - `.tile { color: var(--text); appearance: none; -webkit-appearance: none; }`
- @NOTE: DarkRoast tokens set strong contrast; adjust tokens if needed.

## Hotkeys not firing

- Window not focused → click the app, try again.
- Combo conflict with OS/app → choose a different accelerator.
- JSON typo → check `app/src/profiles/default.json` (no trailing commas).
- Didn’t rebuild after JSON change → run `npx vite build`.
- macOS: ⌘ is treated like Ctrl in our matcher; confirm the combo.
- Debug overlay conflicts → we moved it to **Ctrl+Shift+D**.
- @CMD: In DevTools Console, simulate: `Bridge.run({ type: "app.kioskToggle" })` to confirm IPC path.

## Fullscreen / Kiosk problems

- Wrong monitor:
  - Move window to desired monitor; hit F11 or Ctrl+Alt+K again.
  - `placeOnDisplay()` sets bounds to the current display first.
- Stuck in kiosk:
  - Use **Ctrl+Alt+Esc** (our forced exit).
- Flash on enter:
  - Ensure BrowserWindow `backgroundColor: '#0e0e0f'`.

## Actions (mute, KVM, macros)

### Mute does nothing on Windows
- Cause: helper not present on PATH.
- Fix: install **NirCmd** (or your preferred tool) and ensure it’s on PATH, or modify main.cjs to call your tool.
- Quick test (outside app): run the helper manually to confirm it works.

### `system.muteState` returns “unknown” on Windows
- Note: probe is not wired in baseline; acceptable for now.
- @DOC: Decide on SoundVolumeView/AHK/native addon later.

### KVM sequence not switching
- Desktop dev path uses xdotool (Linux) / AppleScript (macOS) placeholders.
- For Windows/hardware reliability, plan to drive a Pi in HID gadget mode later.
- @NOTE: Ensure your KVM expects “Scroll Lock” sequences; adjust labels/actions accordingly.

## DevTools & logs

- Open renderer DevTools:
  - Temporarily uncomment `win.webContents.openDevTools()` in main.cjs and launch.
- Logs:
  - Renderer `console.log` → DevTools Console.
  - Main `console.log` → PowerShell/terminal.
- @SHOT: Console showing a successful Bridge.run call.

## Paths with spaces (Windows)
- Use quotes around paths when needed; PowerShell’s Set-Location avoids most issues.
- Example:
  - @CMD: Set-Location "C:\CTS - Backup\Coffee-Touch-Screen"

## Resetting local state
- Clear cycle indices and theme/preset if UI looks “stuck”:
  - In DevTools Console:
    - `localStorage.removeItem("cts.cycle.kvmCycle")`
    - `localStorage.removeItem("cts.theme")`
    - `localStorage.removeItem("cts.basePreset")`

## Quick checklist (copy/paste when debugging)
- @CMD: Test-Path .\app\dist\index.html
- @CMD: Get-ChildItem .\app\dist\assets | Select-Object -First 5
- @CMD: npx vite build
- @CMD: npm start
- Confirm terminal shows: `[CTS] UI: ...\app\dist\index.html`
- Try F11 / Ctrl+Alt+K / Ctrl+Alt+Esc
- Try hotkeys: Ctrl+D, Ctrl+K, Ctrl+Shift+S, Ctrl+L

## What to capture for docs later
- @SHOT: Before/after of a fix (e.g., blank → working).
- @CMD: The exact commands used to resolve an issue.
- @DOC: Add short notes next to recurring fixes so we can roll them into the final docs.
