# 04 — Profiles & Buttons

> Define buttons, modes, and hotkeys via JSON. This page explains the schema and common patterns.

## Where profiles live
- Path: app/src/profiles/*.json
- Default file: app/src/profiles/default.json
- @NOTE: Because the profile JSON is imported by App.jsx, edits require a rebuild to take effect in Electron.
- @CMD: npx vite build

## Profile file shape (high level)
- name: string
- grid: { cols, rows, gutter }
- buttons: array of button objects
- @DOC: Keep ids unique; grid defines the visual layout (columns/rows/gap).

Example (abridged):
    {
      "name": "Daily Driver",
      "grid": { "cols": 4, "rows": 3, "gutter": 16 },
      "buttons": [
        { "id": "mute", "label": "Mute", "mode": "toggle",
          "hotkey": "Ctrl+D",
          "action": { "type": "system.muteToggle" },
          "stateProbe": { "type": "system.muteState" } }
      ]
    }

## Button fields
- id (string): unique key used for state and persistence (e.g., cycle index).
- label (string): text shown on the tile; can change dynamically for cycle mode.
- icon (string, optional): reserved for future icon packs.
- mode (string): "toggle" | "cycle" | "macro" | (optional) "momentary".
- hotkey (string, optional): accelerator like "Ctrl+K", "Ctrl+Shift+S".
- action / macro / cycle: one of the following sections.
- stateProbe (object, optional): check external state (e.g., mute).

## Modes

### 1) Toggle
- Click or hotkey flips an internal on/off state; optional action fires on press.
- The visual state (outline) is stored in memory only unless you also use a stateProbe.
- Example:
    {
      "id": "mute",
      "label": "Mute",
      "mode": "toggle",
      "hotkey": "Ctrl+D",
      "action": { "type": "system.muteToggle" },
      "stateProbe": { "type": "system.muteState" }
    }
- @NOTE: On Windows baseline, mute probe returns "unknown"; the outline indicates the app’s local state.

### 2) Cycle
- Each press advances to the next item and runs its action; label updates to the current item’s label.
- Cycle index is persisted in localStorage under key cts.cycle.<id>.
- Example (KVM ports):
    {
      "id": "kvmCycle",
      "label": "KVM",
      "mode": "cycle",
      "hotkey": "Ctrl+K",
      "cycle": {
        "items": [
          { "label": "Port 1", "action": { "type": "kvm.send", "sequence": "scroll,scroll,1,enter" } },
          { "label": "Port 2", "action": { "type": "kvm.send", "sequence": "scroll,scroll,2,enter" } },
          { "label": "Port 3", "action": { "type": "kvm.send", "sequence": "scroll,scroll,3,enter" } },
          { "label": "Port 4", "action": { "type": "kvm.send", "sequence": "scroll,scroll,4,enter" } }
        ],
        "remember": true
      }
    }

### 3) Macro
- A list of steps, executed in order; supports delays and actions.
- Example (Mic + Cam):
    {
      "id": "streamStart",
      "label": "Mic+Cam",
      "mode": "macro",
      "hotkey": "Ctrl+Shift+S",
      "macro": [
        { "type": "system.keystroke", "keys": "CTRL+SHIFT+M" },
        { "type": "delay", "ms": 120 },
        { "type": "system.keystroke", "keys": "CTRL+SHIFT+O" }
      ]
    }
- @NOTE: Delays are milliseconds; add small waits between steps that trigger external apps.

### 4) Momentary (optional convention)
- Treat like a press-only action (no local state). Use "mode": "momentary" and an "action".
- Example:
    { "id": "kiosk", "label": "Kiosk", "mode": "momentary", "hotkey": "Ctrl+Alt+K",
      "action": { "type": "app.kioskToggle" } }

## Actions (supported types)
- ui.setTheme: { "type": "ui.setTheme", "name": "DarkRoast" }
- system.muteToggle / system.muteState
- system.keystroke: { "type": "system.keystroke", "keys": "CTRL+SHIFT+M" }
- kvm.send: { "type": "kvm.send", "sequence": "scroll,scroll,2,enter" }
- app.fullscreenToggle / app.kioskToggle / app.exitFullscreen
- @DOC: Bridge routing — renderer → preload (ipc) → main.cjs handlers; local HTTP bridge is a dev fallback.

## Hotkeys (how they’re matched)
- Format: "Ctrl+D", "Ctrl+Shift+S", "Ctrl+Alt+K" (spaces ignored; case-insensitive).
- On macOS, Command (⌘) is treated like Ctrl for matching.
- Letter keys normalize to upper-case; other keys kept as-is.
- Debug overlay uses Ctrl+Shift+D by default to avoid colliding with "Ctrl+D".
- @NOTE: Hotkeys are ignored when typing into inputs/selects/contentEditable.

## Grid basics
- grid.cols / grid.rows define how many tiles appear; extra buttons will still render (flow by CSS grid).
- grid.gutter controls the gap (px) between tiles.
- @DOC: For exact placement or per-button sizing, consider future “layout” extensions (not in baseline).

## Add a new button (workflow)
1) Edit app/src/profiles/default.json and append an object in buttons[].
2) If it needs a new action type, ensure main.cjs handles it or local bridge supports it.
3) Rebuild the UI:
   - @CMD: npx vite build
4) Launch:
   - @CMD: npm start
5) Verify with a hotkey and a click.
- @SHOT: Tooltip on the new tile showing the hotkey (hover the tile).

## Troubleshooting
- Hotkey not firing:
  - Ensure the window is focused; OS-level global shortcuts may consume some combos.
  - Check the exact spelling (Ctrl vs Control) and modifiers (Alt/Shift).
  - Confirm JSON has no trailing commas or syntax errors.
  - Rebuild after profile edits (npx vite build).
- Cycle label doesn’t change:
  - Ensure each cycle item has a "label"; verify localStorage cts.cycle.<id> updates.
- Action seems to do nothing:
  - Check main.cjs handler for that action type.
  - For Windows mute, install NirCmd or swap to a supported tool in main.cjs/local-bridge.js.

## What to capture for docs later
- @SHOT: Profile JSON snippet highlighting a new button.
- @DOC: One paragraph on each mode (toggle/cycle/macro) and when to use which.
- @CMD: The exact steps you used to add a button and rebuild.

