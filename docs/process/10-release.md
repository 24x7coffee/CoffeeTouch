# 10 — Release Checklist

> One page to confirm build quality, write notes, and publish a tagged release.

## 1) Preflight
- [ ] Version to release: **vX.Y.Z**  (@DOC: use SemVer; bump MINOR for new features, PATCH for fixes)
- [ ] Clean working tree
  - @CMD: git status
  - @CMD: git add -A
  - @CMD: git commit -m "docs: finalize process pages"   (if needed)
- [ ] Build UI (from repo root)
  - @CMD: npx vite build
  - Verify: app/dist/index.html exists and Electron loads it
- [ ] Launch & quick smoke
  - @CMD: npm start
  - Terminal shows: [CTS] UI: ...\app\dist\index.html

## 2) QA / Smoke Tests
- **Window controls**
  - [ ] F11 toggles fullscreen on the current monitor
  - [ ] Ctrl+Alt+K toggles kiosk (locked fullscreen, on-top)
  - [ ] Ctrl+Alt+Esc exits fullscreen/kiosk
- **Hotkeys / buttons**
  - [ ] Ctrl+D → Mute (Windows requires NirCmd or your tool on PATH)
  - [ ] Ctrl+K → KVM cycle (labels advance Port 1 → Port 4)
  - [ ] Ctrl+Shift+S → Mic+Cam macro steps run
  - [ ] Ctrl+L → Theme cycle (DarkRoast/Latte/Matcha)
- **Scaling / layout**
  - [ ] Resolution = “Use Viewport” reflects your actual screen
  - [ ] Status pill shows correct base and scale (e.g., 1920×1080 @ 100%)
  - [ ] Canvas centered; no “black to east/south” anchoring
- **Debug**
  - [ ] Ctrl+Shift+D toggles overlay; data looks correct (viewport, base, scale)
- @SHOT: Final UI (DarkRoast), theme dropdown open, status pill visible
- @NOTE: On Windows baseline, muteState may be “unknown”; acceptable for v0.x

## 3) Docs sweep (markers)
- Find open markers:
  - @CMD: git grep -nE "@DOC:|@SHOT:|@CMD:|@NOTE:"
- Resolve or move any remaining markers into a follow-up issue if not closing now
- Update these pages minimally for this release:
  - [ ] 00-overview
  - [ ] 01-install-run
  - [ ] 02-layout-scaling
  - [ ] 03-themes
  - [ ] 04-profiles-buttons
  - [ ] 05-debug-dev
  - [ ] 06-window-controls
  - [ ] 07-action-bridge
  - [ ] 08-portability
  - [ ] 09-troubleshooting
- @SHOT: 3–5 key screenshots saved under docs/img (see naming in markers.md)

## 4) Changelog & version bump
- Create or update CHANGELOG with highlights:
  - Golden Baseline v2 UI
  - Scaling/centering rewrite; Resolution presets (Use Viewport)
  - Theme packs (DarkRoast/Latte/Matcha)
  - Hotkeys per button; debug overlay on Ctrl+Shift+D
  - Window controls: fullscreen/kiosk global shortcuts
  - Windows readability fixes for buttons/selects
- @CMD: git add CHANGELOG.md docs
- @CMD: git commit -m "chore(release): vX.Y.Z notes and docs"

## 5) Tag & publish (source release)
- Tag:
  - @CMD: git tag vX.Y.Z -m "Coffee Touch vX.Y.Z"
- Push:
  - @CMD: git push origin main
  - @CMD: git push origin vX.Y.Z
- GitHub Release (web UI), paste CHANGELOG, attach screenshots from docs/img
- @NOTE: No installers yet; this is a source-only release (Electron packaging is future work)

## 6) Post-release housekeeping
- Open tracking issues for next sprint:
  - [ ] Refine background design and theme packs (@DOC items from 03-themes)
  - [ ] Expand button modes (momentary, long-press, hold-to-repeat)
  - [ ] Prepare portability (Raspberry Pi kiosk + HID gadget path)
- Add “Known limitations” to README (short list)
- @CMD: git add .; git commit -m "docs: open next-sprint issues and known limits"; git push

## Known limitations (record here for the release)
- Windows muteState probe returns “unknown” in baseline; toggle requires helper on PATH
- KVM actions on Windows not wired to HID; Pi HID gadget planned
- No packaging/installer; dev build + Electron run only

## Resetting local state (optional)
- If you want a clean demo after release:
  - In DevTools Console:
    - localStorage.removeItem("cts.cycle.kvmCycle")
    - localStorage.removeItem("cts.theme")
    - localStorage.removeItem("cts.basePreset")

## Quick command block (copy when releasing)
- @CMD: npx vite build
- @CMD: npm start
- @CMD: git add -A
- @CMD: git commit -m "docs: finalize vX.Y.Z"
- @CMD: git tag vX.Y.Z -m "Coffee Touch vX.Y.Z"
- @CMD: git push origin main
- @CMD: git push origin vX.Y.Z
