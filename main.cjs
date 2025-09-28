// Electron main with Coffee Touch V2 bridge + fullscreen/kiosk shortcuts
const { app, BrowserWindow, ipcMain, globalShortcut, screen } = require('electron')
const path = require('path')
const fs = require('fs')
const { spawn } = require('child_process')

function run(cmd, args = []) {
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { shell: true })
    let out = ''; p.stdout.on('data', d => out += d.toString())
    p.on('close', () => resolve(out.trim()))
  })
}

let win

function createWindow () {
  win = new BrowserWindow({
    width: 1600, height: 900,            // comfortable default; canvas scales inside
    backgroundColor: '#0e0e0f',
    autoHideMenuBar: true,               // hide OS menu bar
    fullscreenable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  const dist = path.join(__dirname, 'app', 'dist', 'index.html')
  const fallback = path.join(__dirname, 'index.html')
  if (fs.existsSync(dist)) win.loadFile(dist)
  else win.loadFile(fallback)

  // Optional: open devtools if needed
  // win.webContents.openDevTools()
}

/* ---------- Display helpers: use the monitor the window is on ---------- */
function getDisplayFor(w) {
  if (!w) return screen.getPrimaryDisplay()
  const bounds = w.getBounds()
  // Electron 28+: getDisplayMatching; fallback to primary if not available
  return screen.getDisplayMatching ? screen.getDisplayMatching(bounds) : screen.getPrimaryDisplay()
}

function placeOnDisplay(w) {
  const d = getDisplayFor(w).bounds
  // Move/resize to the target display before fullscreen/kiosk so it stretches correctly
  w.setBounds(d)
}

/* ---------- Fullscreen / Kiosk toggles ---------- */
function toggleFullscreen(w) {
  if (!w) return
  if (w.isFullScreen()) {
    w.setFullScreen(false)
    w.setMenuBarVisibility(false)
    w.setAlwaysOnTop(false)
  } else {
    placeOnDisplay(w)
    w.setMenuBarVisibility(false)
    w.setAlwaysOnTop(false)
    w.setFullScreen(true)
  }
}

function toggleKiosk(w) {
  if (!w) return
  if (w.isKiosk()) {
    w.setKiosk(false)
    w.setAlwaysOnTop(false)
  } else {
    placeOnDisplay(w)
    w.setAlwaysOnTop(true, 'screen-saver') // keep on top in kiosk
    w.setKiosk(true)                       // locked fullscreen (no chrome)
  }
}

function exitAllFullscreen(w) {
  if (!w) return
  if (w.isKiosk()) w.setKiosk(false)
  if (w.isFullScreen()) w.setFullScreen(false)
  w.setAlwaysOnTop(false)
  w.setMenuBarVisibility(false)
}

/* ---------- App lifecycle ---------- */
app.whenReady().then(() => {
  createWindow()

  // Global shortcuts
  const target = () => BrowserWindow.getFocusedWindow() || win
  globalShortcut.register('F11',             () => toggleFullscreen(target()))
  globalShortcut.register('Control+Alt+K',   () => toggleKiosk(target()))
  globalShortcut.register('Control+Alt+Escape', () => exitAllFullscreen(target()))

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

/* ---------- Bridge actions from renderer ---------- */
ipcMain.handle('bridge:invoke', async (_evt, action) => {
  const type = action?.type
  switch (type) {
    /* App/window control (optional if you prefer using the global shortcuts) */
    case 'app.fullscreenToggle':  return toggleFullscreen(win)
    case 'app.kioskToggle':       return toggleKiosk(win)
    case 'app.exitFullscreen':    return exitAllFullscreen(win)

    /* System / media helpers */
    case 'system.muteToggle':
      if (process.platform === 'darwin') return run('osascript', ['-e', 'set volume output muted not (output muted of (get volume settings))'])
      if (process.platform === 'linux')  return run('bash', ['-lc', 'amixer set Master toggle || pactl set-sink-mute @DEFAULT_SINK@ toggle'])
      if (process.platform === 'win32')  return run('nircmd.exe', ['mutesysvolume', '2']) // install NirCmd or swap tool
      break

    case 'system.muteState':
      if (process.platform === 'darwin') return run('osascript', ['-e', 'output muted of (get volume settings)'])
      if (process.platform === 'linux')  return run('bash', ['-lc', "amixer get Master | awk '/Mono:|Front Left:|Right:/{print}' | grep -q '\\[off\\]' && echo true || echo false"])
      if (process.platform === 'win32')  return 'unknown'
      break

    case 'system.keystroke': {
      const keys = action.keys || ''
      if (process.platform === 'darwin') return run('osascript', ['-e', `tell application "System Events" to keystroke ${JSON.stringify(keys)}`])
      if (process.platform === 'linux')  return run('bash', ['-lc', `xdotool key --delay 0 ${JSON.stringify(keys)}`])
      if (process.platform === 'win32')  return 'TODO: implement keystroke helper'
      break
    }

    case 'kvm.send': {
      const seq = String(action.sequence || '').split(',').map(s => s.trim())
      if (process.platform === 'linux')  return run('bash', ['-lc', `xdotool key ${seq.map(x=>x==='scroll'?'Scroll_Lock':x).join(' ')}`])
      if (process.platform === 'darwin') return run('osascript', ['-e', 'beep']) // placeholder
      if (process.platform === 'win32')  return 'TODO (prefer Pi HID gadget)'
      break
    }

    default:
      return 'noop'
  }
})
