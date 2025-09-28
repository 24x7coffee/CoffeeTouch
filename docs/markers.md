# Markers (TODO system for process documentation)

Use these inline tags while you work. We’ll sweep for them at the end to write/process the docs quickly.

## Legend
- `@DOC:` — Something we must document (what/why/how, decisions, pitfalls)
- `@SHOT:` — Screenshot to capture (what to show on screen)
- `@CMD:` — Command to record in docs (exact CLI to run)
- `@NOTE:` — Nuance/gotcha/edge case worth calling out

> Keep each marker on its **own line** and be concise.

## Quick find later
```bash
git grep -nE "@DOC:|@SHOT:|@CMD:|@NOTE:"
