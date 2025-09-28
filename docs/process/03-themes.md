# 03 — Themes

> How themes work, where to edit them, and how to add your own.

## Where themes live
- Path: app/src/themes/*.json
- Files included: darkroast.json, latte.json, matcha.json
- Background images must live under: app/public/bg

## Theme file shape
- Required fields:
  - name: string (e.g., "DarkRoast")
  - tokens: key/value CSS variables that the app applies to :root
  - background (optional): { image, opacity, blur }
- Common tokens (edit these for most visual changes):
  - --bg, --bg-accent
  - --text, --muted
  - --primary, --primary-contrast, --ring
  - --card, --card-border
  - --danger, --success
- @DOC: Describe how tokens map to UI (bg/topbar/tiles/status).
- @NOTE: Keep token names as-is; the UI reads them directly.

## Background images
- Put images in app/public/bg (not src).
- In theme JSON, set background.image to a relative path like: "bg/coffee-classic.jpg"
- Opacity is 0..1; blur is pixels.
- @CMD: mkdir -Force .\app\public\bg
- @CMD: Copy-Item C:\path\to\your\image.jpg .\app\public\bg\coffee-classic.jpg
- @DOC: Vite copies everything from app/public; vite.config.js uses base: './' so Electron file:// loads work offline.

## Switch themes in-app
- Top-right dropdown sets the active theme and stores it in localStorage key: cts.theme
- The “Theme” button cycles via action type: ui.setTheme (values must match theme.name)
- @SHOT: Screenshot of theme dropdown open (DarkRoast, Latte, Matcha).
- @NOTE: Changing a token is live at next load; rebuild not required unless assets changed.

## Add a new theme (example workflow)
1) Duplicate an existing JSON (e.g., copy latte.json to mocha.json).
2) Edit:
   - name: "Mocha"
   - tokens: adjust colors (start with text and card for readability).
   - background.image: "bg/mocha.jpg" (optional; place file in app/public/bg)
3) Add "Mocha" to the theme cycle button if you want it in the profile’s cycle list.
4) Rebuild UI (only needed if you added/renamed assets):
   - @CMD: npx vite build
5) Launch app:
   - @CMD: npm start
- @SHOT: Before/after showing token changes (tile and top bar).

## Contrast and readability
- Aim for strong contrast between --text and backgrounds (--bg, --card).
- On Windows, <button> labels now inherit color from --text (handled in styles.css).
- @NOTE: If tiles feel flat, slightly lighten tile background or bump border contrast.

## Troubleshooting
- Background not visible:
  - Ensure the image is under app/public/bg and the path starts with "bg/…"
- Looks white/blank after a theme change:
  - Verify vite.config.js has base: './' and assets were copied (rebuild if new assets).
- Theme not appearing in dropdown:
  - Ensure its file exports valid JSON and is imported in App.jsx; name must be unique.

## What to capture for docs later
- @SHOT: Each built-in theme (DarkRoast/Latte/Matcha) on the home screen.
- @DOC: One paragraph on how tokens map to UI parts.
- @CMD: The exact commands used to add a background and rebuild.
