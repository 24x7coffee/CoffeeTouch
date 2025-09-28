# Coffee Touch — Documentation

This folder holds process docs, quick references, and images used in the README and project wiki.

- **Markers:** We tag work-in-progress with `@DOC:`, `@SHOT:`, `@CMD:`, `@NOTE:` so we can sweep and finish docs fast.
- **Images:** Put screenshots in `docs/img/` and reference them with relative paths.

## Quick sweep
```bash
git grep -nE "@DOC:|@SHOT:|@CMD:|@NOTE:"

docs/
  README.md
  markers.md
  img/
  process/
    00-overview.md
    01-install-run.md
    02-layout-scaling.md
    03-themes.md
    04-profiles-buttons.md
    05-debug-dev.md
    06-window-controls.md
    07-action-bridge.md
    08-portability.md
    09-troubleshooting.md
    10-release.md

Index (click through)

00 — Overview

01 — Install & Run

02 — Layout & Scaling

03 — Themes

04 — Profiles & Buttons

05 — Debug & Dev Aids

06 — Window Controls

07 — Action Bridge

08 — Portability

09 — Troubleshooting

10 — Release Checklist

Contributing to docs

Be explicit about OS (Windows/macOS/Linux) when a step differs.

Use exact command lines (copy/pasteable).

Prefer short sections with images over long paragraphs.