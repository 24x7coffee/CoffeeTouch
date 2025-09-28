# Coffee Touch — Golden Baseline v2 (Main Branch Patch)
This bundle adds a Vite/React UI under `app/`, auto-scaling, theme packs, profiles, and an Electron bridge with mute/KVM actions.

## Apply
1. Back up your repo.
2. Copy `app/`, `vite.config.js`, `tools/local-bridge.js` into the repo root.
3. Replace `main.js` and `preload.cjs` with the versions in this bundle (or merge the diffs manually).
4. Install deps and build:
   ```bash
   npm i react react-dom
   npm i -D vite
   npm run build   # or: npx vite build --config vite.config.js --root app
   ```
5. (Optional) Start local bridge: `node tools/local-bridge.js`
6. Run Electron as you normally do. The main process will load `app/dist/index.html` if present, else fall back to root `index.html`.

## Package.json Scripts (suggested)
Add:
```json
{
  "scripts": {
    "dev": "vite --config vite.config.js --root app",
    "build": "vite build --config vite.config.js --root app",
    "preview": "vite preview --config vite.config.js --root app",
    "bridge": "node tools/local-bridge.js"
  }
}
```

## Notes
- Windows mute requires `nircmd.exe` on PATH or swap to SoundVolumeView/AutoHotkey.
- For hardware-reliable KVM switching, use a Raspberry Pi HID gadget and forward `kvm.send` to it via `tools/local-bridge.js`.
