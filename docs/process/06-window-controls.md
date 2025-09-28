# 06 — Window Controls

> Fullscreen, kiosk, and display behavior driven by Electron (main.cjs).

## Shortcuts (global)
- F11 → Toggle fullscreen on the current monitor.
- Ctrl+Alt+K → Toggle kiosk (locked fullscreen, always-on-top).
- Ctrl+Alt+Esc → Exit fullscreen/kiosk and clear always-on-top.
- @DOC: These are registered via globalShortcut in main.cjs.
- @SHOT: Kiosk mode active on a secondary monitor.

## What each mode does
- Fullscreen
  - Hides window chrome; fills the target display.
  - Allows standard OS exits (F11 or platform escape).
- Kiosk
  - Locked fullscreen, no chrome, always-on-top.
  - Use Ctrl+Alt+Esc to force-exit in our app.
- @NOTE: autoHideMenuBar: true hides the menu bar even when not in fullscreen.

## Multi-monitor behavior
- We stretch to the display the window is on.
- main.cjs calls a helper before toggling:
  - placeOnDisplay(win) → setBounds to that display, then enter fullscreen/kiosk.
- @DOC: This prevents half-on-each-monitor issues when entering fullscreen across displays.

## Recommended flow
1) Move the window to the monitor you want.
2) Pick Resolution: “Use Viewport” if you want 1:1 mapping to that screen.
3) Press F11 or Ctrl+Alt+K.
- @SHOT: Three states — windowed, fullscreen, kiosk (same monitor).

## Programmatic control from UI (optional)
- Buttons can call:
  - { "type": "app.fullscreenToggle" }
  - { "type": "app.kioskToggle" }
  - { "type": "app.exitFullscreen" }
- @DOC: Those map to ipcMain handlers in main.cjs.

## Startup options (future)
- CLI flag plan:
  - --kiosk to start locked on current display.
  - --fullscreen to start in fullscreen.
- @DOC: Parse process.argv in main.cjs and invoke the same toggle functions.

## Focus & input
- Global shortcuts work when the app has focus (foreground).
- If OS or other apps register the same keys, they may win.
- @NOTE: Pick combos unlikely to collide with streaming/meeting tools.

## Troubleshooting
- “Fullscreen shows on wrong monitor”
  - Move the window; try the shortcut again (helper uses current window location).
- “Can’t exit kiosk”
  - Use Ctrl+Alt+Esc (our forced exit), or kill the app from Task Manager.
- “Menu bar keeps flashing”
  - Ensure autoHideMenuBar: true is set in BrowserWindow options.
- “Window has white flash entering fullscreen”
  - Ensure backgroundColor is set (e.g., #0e0e0f) and UI has a dark base.

## For documentation later
- @SHOT: Before/after sequence showing windowed → fullscreen → kiosk.
- @CMD: The exact keys you used during testing.
- @DOC: One paragraph on why placeOnDisplay() runs before toggling.
