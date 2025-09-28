# 01 — Install & Run

> How to get Coffee Touch building and running locally on a fresh machine.

## Prerequisites
- Node.js 20+ (nvm optional), Git
- npm (or pnpm if you prefer)
- Electron is already in this repo; no extra install needed
- Windows: external helper (e.g., NirCmd) recommended for system mute
- @DOC: Note OS differences (Windows vs macOS/Linux helpers)

## First-time setup (repo root)
- @CMD: git pull
- @CMD: node -v
- @CMD: npm -v
- @CMD: npm i react react-dom
- @CMD: npm i -D vite
- @NOTE: If you use pnpm: corepack enable && corepack prepare pnpm@latest --activate

## Build the UI (Vite)
- Ensure files exist:
  - @CMD: Test-Path .\vite.config.js
  - @CMD: Test-Path .\app\index.html
- Build:
  - @CMD: npx vite build
- Output appears at:
  - @DOC: app/dist/index.html will be loaded by Electron

## Run the app (Electron)
- Start:
  - @CMD: npm start
- Expected:
  - Dark UI with header "Coffee Touch"
  - Status pill (e.g., 1920×1080 @ 100%)
  - Tiles visible and readable
- @SHOT: First launch after build

## Optional: Local Action Bridge (dev helper)
- Starts a tiny HTTP server on :8711 for actions when preload isn’t available
- @CMD: node tools/local-bridge.js
- @NOTE: Windows mute uses NirCmd (put it on PATH), or swap to another tool

## Window controls (quick)
- F11 → fullscreen (current monitor)
- Ctrl+Alt+K → kiosk (locked fullscreen, stays on top)
- Ctrl+Alt+Esc → exit fullscreen/kiosk
- @DOC: These are registered globally in main.cjs

## Common sanity checks
- Build present:
  - @CMD: Test-Path .\app\dist\index.html
- Files present:
  - @CMD: Get-ChildItem .\app\dist\assets | Select-Object -First 5
- Theme/resources load offline (Electron uses file://):
  - @DOC: vite.config.js sets base: './' so asset paths resolve

## Troubleshooting (first run)
- White/blank window:
  - @NOTE: Usually missing build; run npx vite build
- Unreadable button labels (Windows):
  - @DOC: styles.css forces button text to inherit theme color
- "Could not resolve entry module 'index.html'":
  - @NOTE: Run build from repo root (not app/src)
- ESM/CommonJS error in Electron main:
  - @DOC: Use main.cjs and set "main": "main.cjs" in package.json

## What to capture for docs later
- @SHOT: Clean first-run UI (DarkRoast)
- @CMD: Full command sequence you actually used
- @NOTE: Any deviations specific to your machine/OS
