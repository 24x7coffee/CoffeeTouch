# 08 — Portability

> Running Coffee Touch beyond a dev PC: Windows/macOS/Linux kiosk, Raspberry Pi options, and autostart.

## Goals
- Same UI and hotkeys on multiple devices.
- Kiosk/fullscreen on the target display.
- Minimal external dependencies.
- @DOC: Decide primary deployment targets (Windows desktop? Pi panel? Both?)

## Paths to run the UI

### A) Electron from source (current baseline)
- Works on Windows/macOS/Linux with Node installed.
- @CMD: npx vite build
- @CMD: npm start
- @NOTE: Fastest path during development; no installer.

### B) Static build + Chromium kiosk (good for Pi)
- Build UI once, open app/dist/index.html via file:// in Chromium.
- Local action bridge handles system actions.
- @CMD: npx vite build
- @CMD: node tools/local-bridge.js   (starts :8711)
- @DOC: Ensure Bridge fallback uses http://127.0.0.1:8711 when preload isn’t present.

### C) Electron package (future)
- Package per-OS binaries (arm64/amd64).
- @DOC: Use electron-builder or forge; set publish targets.
- @NOTE: Add CLI flags (e.g., --kiosk) to launch modes at startup.

## Raspberry Pi (kiosk panel)

### Option 1 — Chromium kiosk (recommended to start)
- Install Chromium and Node (for the local bridge).
- Autostart Chromium to load file:///home/pi/CoffeeTouch/app/dist/index.html
- Run the bridge at boot.
- @DOC: Create a systemd user unit for bridge + kiosk launcher.
- @CMD: node tools/local-bridge.js
- @NOTE: If file:// fetches are blocked by CORS in any future changes, serve via localhost (lightweight HTTP server).

### Option 2 — Electron on Pi (arm64/aarch64)
- Build/package for arm64 and run as a regular Electron app.
- @DOC: Configure electron-builder for linux/arm64; set appImage or deb as target.
- @NOTE: Keep preload security settings; consider GPIO integrations in future.

### Touch input & display
- @DOC: Calibrate touch; rotate/scale if needed (xinput/libinput).
- @NOTE: Overscan/underscan and DPI can affect readability; adjust theme tokens if necessary.
- @SHOT: Kiosk on Pi with readable tiles and header.

## KVM / HID strategy (future)
- Plan: Pi Zero 2 W in USB gadget/HID mode to send Scroll Lock sequences to hardware KVM.
- @DOC: Map UI actions (kvm.send) to HID reports on Pi.
- @NOTE: Keep current dev path (xdotool/AppleScript/NirCmd) for desktop testing until HID is ready.

## Autostart by platform (pointers)
- Windows: Task Scheduler or Startup folder to run npm start or packaged app.
- macOS: launchd plist for packaged app; or AppleScript wrapper if needed.
- Linux/PI: systemd user services (bridge + Chromium/Electron).
- @DOC: Provide sample unit files in docs/ when finalized.

## Security & resilience
- Kiosk: lock to one display; hide chrome; always-on-top.
- Network: bind any HTTP helpers to 127.0.0.1; no remote control by default.
- Recovery: Ctrl+Alt+Esc to exit kiosk; log paths for crash diagnosis.
- @NOTE: Document how to regain control if the panel is unattended.

## What to capture for docs later
- @SHOT: Pi kiosk booted into the UI.
- @CMD: Exact systemd service files and commands you used.
- @DOC: Final decision on packaging vs kiosk browser for each target.
