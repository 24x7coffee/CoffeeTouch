# 02 — Layout & Scaling

> How the UI fits any screen, stays centered, and remains readable.

## Concepts
- Base size (W×H): the virtual canvas the UI is designed for.
- Viewport: the actual window/screen size.
- Scale: computed as min(viewportW / baseW, viewportH / baseH), applied via CSS transform.

## Resolution presets (top-right dropdown)
- Use Viewport — base matches the live window for 1:1 mapping.
- 1920×1080 (1080p), 1280×720 (720p), 800×480 (small panels).
- @DOC: Changing the default preset: localStorage key cts.basePreset or the default in App.jsx.

## Status pill
- Shows “<baseW>×<baseH> @ <scale>%”.
- @SHOT: Status pill visible with a non-100% scale.

## Centering & scaling (renderer)
- The canvas centers with CSS: stage is positioned absolute, translated -50%/-50%, then scaled.
- Key CSS (already in styles.css):
  - .stageWrap provides an absolute container.
  - .stage gets width=baseW, height=baseH, transform: translate(-50%,-50%) scale(S).
- @DOC: Why translate + scale is used (keeps pointer math stable, avoids top-left anchoring).
- @SHOT: Window resized small; canvas remains centered with letterboxing.

## Kiosk/fullscreen behavior (main process)
- Fullscreen (F11): fills the current display without chrome.
- Kiosk (Ctrl+Alt+K): locked fullscreen, on-top, stretches to the current display.
- placeOnDisplay() sets the BrowserWindow bounds to the monitor it’s on before entering fullscreen/kiosk.
- @NOTE: For 1:1 mapping with the monitor, choose “Use Viewport” first, then toggle Kiosk.
- @SHOT: Kiosk mode on a secondary monitor.

## DPI & readability
- Text and tiles are sized for 100% OS scaling; Electron handles DPI automatically.
- On Windows, button labels force-inherit theme color so they’re readable on dark backgrounds.
- @NOTE: If fonts look too small on very dense panels, bump the theme token contrast or tile min-height.

## Tuning the layout
- Grid padding: styles.css → .grid { padding: 24px }.
- Tile height: styles.css → .tile { min-height: 72px }.
- Edge/Depth: styles.css → .stage box-shadow and optional guide grid (:after).
- Backgrounds: themes/*.json background.image should live under app/public/bg.

## Troubleshooting
- Canvas stuck in top-left or “black to east/south”:
  - @DOC: Ensure .stage uses translate(-50%,-50%) scale(S) and .stageWrap is absolute, overflow hidden.
- Blank screen after build:
  - @NOTE: vite.config.js must set base: './' and assets belong in app/public.
- Text too dim on Windows:
  - @DOC: styles.css enforces button/select to inherit theme text color.

## What to capture for docs later
- @SHOT: Three screenshots — windowed (66%), fullscreen, kiosk.
- @DOC: One paragraph explaining presets vs “Use Viewport”.
- @CMD: The exact keys you used: F11, Ctrl+Alt+K, Ctrl+Alt+Esc.

