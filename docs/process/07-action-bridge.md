# 07 — Action Bridge

> How UI actions (mute, KVM, app controls) flow from the renderer to the system.

## Purpose
- Provide a single `Bridge.run(action)` call in the renderer that:
  1) Uses the **preload** IPC path when available (window.bridge.invoke → main).
  2) Falls back to a **local HTTP** helper during dev (http://127.0.0.1:8711/run).
- @DOC: Keeps UI decoupled from OS-specific tools; main/bridge choose the implementation.

## Paths

### 1) Preload → Main (preferred)
- preload.cjs exposes `window.bridge.invoke(channel='bridge:invoke', action)`.
- main.cjs listens via `ipcMain.handle('bridge:invoke', (evt, action) => …)`.
- @DOC: Electron security: `contextIsolation: true`, `nodeIntegration: false`.
- @NOTE: Validate `action.type` server-side (main), not in renderer.

### 2) Local HTTP (dev fallback)
- tools/local-bridge.js exposes POST /run { "type": "<action>" }.
- Renderer falls back to fetch('http://127.0.0.1:8711/run', { body: JSON }).
- @CMD: node tools/local-bridge.js
- @SHOT: Terminal showing the bridge listening on :8711.

## Supported actions (baseline)
- UI: `ui.setTheme` (handled in renderer)
- App window: `app.fullscreenToggle`, `app.kioskToggle`, `app.exitFullscreen` (handled in main.cjs)
- System: `system.muteToggle`, `system.muteState`, `system.keystroke`
- KVM: `kvm.send` (e.g., "scroll,scroll,2,enter")
- @DOC: Document where each action is implemented (renderer/main/local bridge).

## Example calls (Renderer Console)
- @CMD: Bridge.run({ type: "system.muteState" })
- @CMD: Bridge.run({ type: "system.muteToggle" })
- @CMD: Bridge.run({ type: "kvm.send", sequence: "scroll,scroll,2,enter" })
- @CMD: Bridge.run({ type: "app.kioskToggle" })

## Windows helpers (baseline)
- Mute toggle on Windows uses **NirCmd** (or similar) placed on PATH.
- @DOC: Swap to SoundVolumeView, AHK, or a native module as preferred later.
- @NOTE: `system.muteState` returns "unknown" on Windows baseline (probe not wired).

## Adding a new action type
1) Choose where it belongs:
   - Pure UI → handle inside App.jsx (no IPC).
   - Window control / OS action → add a case in main.cjs `ipcMain.handle(...)`.
   - External tooling → add to local-bridge.js for dev; keep main.cjs authoritative.
2) Implement:
   - main.cjs: add a `case 'your.type':` and run the command/tool.
   - local-bridge.js: mirror the endpoint if useful for dev.
3) Rebuild & test:
   - @CMD: npx vite build
   - @CMD: npm start
4) Verify via Renderer Console or a button/hotkey in the profile.
- @SHOT: Screenshot of the new action working.

## HTTP testing (fallback bridge)
- With bridge running:
  - @CMD: Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8711/run -Body (@{ type = "system.muteToggle" } | ConvertTo-Json) -ContentType "application/json"
  - @CMD: Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8711/run -Body (@{ type = "kvm.send"; sequence = "scroll,scroll,1,enter" } | ConvertTo-Json) -ContentType "application/json"
- @NOTE: Keep this dev-only; production should prefer preload → main IPC.

## Logging & diagnostics
- Renderer: console.log around Bridge.run calls.
- Main: console.log in cases; terminal shows output.
- Local bridge: logs each POST /run request.
- @DOC: Add @NOTE markers at tricky branches to sweep into docs later.

## Security notes
- Keep `contextIsolation: true`, `nodeIntegration: false`.
- Never trust renderer input—validate `action` in main/bridge.
- Prefer whitelists of allowed action types and arguments.
- @NOTE: If you ever expose network controls, bind to 127.0.0.1 and consider auth.

## Troubleshooting
- “Nothing happens”:
  - Check terminal logs; ensure your case handles the action.type.
- “Fetch failed”:
  - Start local-bridge.js or rely on preload path.
- “Helper not found” (Windows):
  - Ensure NirCmd (or chosen tool) is on PATH; test it manually.

## What to capture for docs later
- @SHOT: DevTools Console running Bridge.run tests.
- @CMD: The exact NirCmd/SV commands used on Windows.
- @DOC: One paragraph on the two-path strategy (IPC primary, HTTP fallback).
