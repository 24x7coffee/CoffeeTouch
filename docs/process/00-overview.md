START
# 00 — Overview

> High-level purpose of Coffee Touch and how the pieces fit.  
> Use the `@DOC`, `@SHOT`, `@CMD`, `@NOTE` markers as you work.

## What is Coffee Touch?
A touch-first control surface for daily workflows (mute, KVM, macros) that runs as an Electron app using a React/Vite UI.

- @DOC: Who uses this and in what scenarios (desk KVM, streaming, conference calls)?
- @SHOT: Home screen in DarkRoast theme with status pill visible.
- @NOTE: UI scales to the screen; can lock fullscreen/kiosk (see Window Controls page).

## Key features
- Profiles with multiple button modes: **toggle**, **cycle**, **macro**.
- Theme packs (DarkRoast, Latte, Matcha) using tokenized colors.
- Resolution presets + **Use Viewport** mode (UI matches screen automatically).
- Hotkeys per button (e.g., `Ctrl+D` for Mute), independent of tile focus.
- Debug overlay (Ctrl+Shift+D) with viewport/scale readout.
- Electron app controls: **F11** fullscreen, **Ctrl+Alt+K** kiosk, **Ctrl+Alt+Esc** exit.
- @DOC: Call out platform specifics (Windows mute helper requirements).

## Architecture (at a glance)
