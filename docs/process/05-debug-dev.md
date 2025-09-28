# 05 — Debug & Dev Aids

> Tools and habits for diagnosing issues quickly (overlay, DevTools, logs, bridge tests).

## Debug overlay (in-app)
- Toggle: Ctrl+Shift+D (or click “Coffee Touch” in the top bar).
- Shows: scale, theme, profile, viewport, base size, buttonStates.
- Change hotkey: App.jsx → DEBUG_HOTKEY
- Disable entirely: set DEBUG_HOTKEY to a value you won’t press (e.g., "DISABLED") and rely on clicking the title.
- @SHOT: Overlay open with scale and viewport visible.
- @DOC: Hotkeys are ignored when typing in inputs/selects/contentEditable.

## DevTools
- Renderer DevTools (easy way):
  - In main.cjs temporarily uncomment the line: win.webContents.openDevTools()
  - Start the app and inspect Console/Elements.
  - Re-comment before release.
- Main-process logs:
  - console.log in main.cjs prints to the terminal where you ran npm start.
  - @SHOT: Terminal showing [CTS] UI: … and any errors.
- @DOC: You can also add a temporary global shortcut in main.cjs if you want a key to open DevTools; remove it before release.

## Quick test commands (run in Renderer DevTools > Console)
- @CMD: Bridge.run({ type: "system.muteState" })
- @CMD: Bridge.run({ type: "system.muteToggle" })
- @CMD: Bridge.run({ type: "app.fullscreenToggle" })
- @CMD: Bridge.run({ type: "app.kioskToggle" })
- @CMD: localStorage.getItem("cts.theme")
- @CMD: localStorage.getItem("cts.cycle.kvmCycle")
- @NOTE: On Windows baseline, muteState may return "unknown" (helper not wired); muteToggle needs NirCmd or your chosen tool on PATH.

## Rebuild + run loop (baseline workflow)
- @CMD: npx vite build
- @CMD: npm start
- Expected terminal line: [CTS] UI: <path>\app\dist\index.html
- @DOC: If you often edit UI files, consider adding a dev script later to load the Vite server; for now we use build → Electron.

## Hotkey checks
- Verify: Ctrl+D (Mute), Ctrl+K (KVM), Ctrl+Shift+S (Mic+Cam), Ctrl+L (Theme).
- Debug overlay: Ctrl+Shift+D (separate from Ctrl+D to avoid conflict).
- @NOTE: Ensure the app window is focused; OS/global tools can consume some combos.

## Logging tips
- Renderer: use console.log in App.jsx; view in DevTools Console.
- Main: use console.log in main.cjs; view in terminal.
- @DOC: Add concise @NOTE markers next to tricky branches so we can sweep them into docs later.

## Common pitfalls
- Blank UI:
  - Ensure app/dist/index.html exists (run npx vite build).
  - Ensure vite.config.js has base: './' and assets are in app/public/.
- Unreadable labels (Windows):
  - styles.css forces button/select color to inherit; verify those rules exist.
- Hotkey not firing:
  - Check the exact accelerator string in profile JSON and rebuild after edits.

## What to capture for docs later
- @SHOT: DevTools open (Console tab) with Bridge.run test.
- @CMD: The exact commands you used to open DevTools and run tests.
- @NOTE: Any OS-specific quirks you hit while debugging.
