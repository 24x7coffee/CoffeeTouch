import React, { useEffect, useMemo, useRef, useState } from 'react'
import profileJson from './profiles/default.json'
import dark from './themes/darkroast.json'
import latte from './themes/latte.json'
import matcha from './themes/matcha.json'
import './styles.css'
import { Bridge } from './bridge.js'

const THEMES = [dark, latte, matcha]

// Preset bases + a dynamic option that follows your current window
const BASE_PRESETS = [
  { key: 'viewport', label: 'Use Viewport', w: 0, h: 0 }, // 0 ⇒ use current window size
  { key: '1080p',    label: '1920×1080', w: 1920, h: 1080 },
  { key: '720p',     label: '1280×720',  w: 1280, h: 720  },
  { key: '800x480',  label: '800×480',   w: 800,  h: 480  },
]

// Change debug hotkey here (Ctrl+Shift+D by default)
const DEBUG_HOTKEY = 'Ctrl+Shift+D'

// Helpers to normalize and read accelerator strings like "Ctrl+D", "Ctrl+Alt+K"
function normalizeAccel(s = '') {
  return s.replace(/\s+/g, '').toLowerCase()
}
function eventAccel(e) {
  const parts = []
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl')
  if (e.altKey) parts.push('Alt')
  if (e.shiftKey) parts.push('Shift')

  // Prefer e.code for letter keys, fallback to e.key
  let key = e.code && e.code.startsWith('Key') ? e.code.slice(3) : e.key
  if (!key) key = ''
  // Normalize single letters to upper-case (D -> D), rest as-is
  if (key.length === 1) key = key.toUpperCase()
  parts.push(key)
  return parts.join('+')
}

export default function App() {
  const [profile] = useState(profileJson)
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('cts.theme')
    return THEMES.find(t => t.name === saved) || THEMES[0]
  })

  // Resolution preset (defaults to viewport so the app reflects the screen you’re on)
  const [basePreset, setBasePreset] = useState(() => {
    const saved = localStorage.getItem('cts.basePreset') || 'viewport'
    return BASE_PRESETS.find(p => p.key === saved) || BASE_PRESETS[0]
  })

  const [viewport, setViewport]   = useState({ w: 0, h: 0 })
  const [scale, setScale]         = useState(1)
  const [debug, setDebug]         = useState(false)
  const [buttonStates, setButtonStates] = useState({})
  const stageRef = useRef(null)

  // Apply theme tokens
  useEffect(() => {
    const root = document.documentElement
    Object.entries(theme.tokens).forEach(([k, v]) => root.style.setProperty(k, v))
    localStorage.setItem('cts.theme', theme.name)
  }, [theme])

  // Track window size and recompute scale
  useEffect(() => {
    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      setViewport({ w, h })
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // Compute effective base size from preset (viewport → use live window)
  const baseW = basePreset.w || viewport.w || 1920
  const baseH = basePreset.h || viewport.h || 1080

  // Compute scale (fit entire base inside the window)
  useEffect(() => {
    if (!viewport.w || !viewport.h) return
    const s = Math.min(viewport.w / baseW, viewport.h / baseH)
    setScale(s)
  }, [viewport, baseW, baseH])

  // Debug + button hotkeys
  useEffect(() => {
    const onKey = (e) => {
      // ignore when typing in inputs/selects/contentEditable
      const t = e.target
      const isForm = t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
      if (isForm) return

      const combo = eventAccel(e)
      // Toggle debug on DEBUG_HOTKEY
      if (normalizeAccel(combo) === normalizeAccel(DEBUG_HOTKEY)) {
        e.preventDefault()
        setDebug(d => !d)
        return
      }
      // Per-button hotkeys from profile
      const match = (profile.buttons || []).find(b => b.hotkey && normalizeAccel(b.hotkey) === normalizeAccel(combo))
      if (match) {
        e.preventDefault()
        onPress(match)
      }
    }
    window.addEventListener('keydown', onKey, { passive: false })
    return () => window.removeEventListener('keydown', onKey)
  }, [profile])

  // Probe external states (e.g., mute)
  useEffect(() => {
    (async () => {
      const entries = await Promise.all(
        (profile.buttons || []).map(async b => {
          if (!b.stateProbe) return [b.id, undefined]
          try { return [b.id, await Bridge.run(b.stateProbe)] }
          catch { return [b.id, undefined] }
        })
      )
      setButtonStates(Object.fromEntries(entries))
    })()
  }, [profile])

  const onPress = async (btn) => {
    if (btn.mode === 'cycle' && btn.cycle) {
      const key = `cts.cycle.${btn.id}`
      const idx = Number(localStorage.getItem(key) || '0')
      const next = (idx + 1) % btn.cycle.items.length
      localStorage.setItem(key, String(next))
      return Bridge.run(btn.cycle.items[next].action)
    }
    if (btn.mode === 'toggle') {
      const next = !buttonStates[btn.id]
      setButtonStates(s => ({ ...s, [btn.id]: next }))
      if (btn.action) await Bridge.run(btn.action)
      return
    }
    if (btn.mode === 'macro' && btn.macro) {
      for (const step of btn.macro) {
        if (step.type === 'delay') await new Promise(r => setTimeout(r, step.ms || 0))
        else await Bridge.run(step)
      }
      return
    }
    if (btn.action) await Bridge.run(btn.action)
  }

  const gridStyle = useMemo(() => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${profile.grid?.cols || 4}, 1fr)`,
    gridTemplateRows: `repeat(${profile.grid?.rows || 3}, 1fr)`,
    gap: profile.grid?.gutter ?? 16
  }), [profile])

  const scalePct = Math.round(scale * 100)

  const changeBase = (key) => {
    const preset = BASE_PRESETS.find(p => p.key === key) || BASE_PRESETS[0]
    setBasePreset(preset)
    localStorage.setItem('cts.basePreset', preset.key)
  }

  return (
    <div className="app" style={{ backgroundColor: 'var(--bg)' }}>
      {theme.background?.image && (
        <img
          src={theme.background.image}
          className="bg"
          style={{
            opacity: theme.background.opacity ?? 1,
            filter: theme.background.blur ? `blur(${theme.background.blur}px)` : undefined
          }}
          alt=""
          aria-hidden="true"
        />
      )}

      <div className="stageWrap">
        <div
          className="stage"
          ref={stageRef}
          style={{
            width: baseW,
            height: baseH,
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) scale(${scale})`,
            transformOrigin: 'center center'
          }}
        >
          <header className="topbar" role="banner">
            <div className="branding" onClick={() => setDebug(d => !d)}>Coffee Touch</div>
            <div className="spacer" />

            {/* Status pill */}
            <div className="status" aria-label="canvas base size and scale">
              {baseW}×{baseH} @ {scalePct}%
            </div>

            {/* Resolution preset */}
            <select
              aria-label="Resolution preset"
              value={basePreset.key}
              onChange={e => changeBase(e.target.value)}
              style={{ marginRight: 8 }}
            >
              {BASE_PRESETS.map(p => (
                <option key={p.key} value={p.key}>{p.label}</option>
              ))}
            </select>

            {/* Theme picker */}
            <select
              aria-label="Theme"
              value={theme.name}
              onChange={e => setTheme(THEMES.find(t => t.name === e.target.value) || theme)}
            >
              {THEMES.map(t => (
                <option key={t.name} value={t.name}>{t.name}</option>
              ))}
            </select>
          </header>

          <main className="grid" style={gridStyle}>
            {(profile.buttons || []).map(btn => {
              const displayLabel = btn.mode === 'cycle' && btn.cycle
                ? btn.cycle.items[Number(localStorage.getItem(`cts.cycle.${btn.id}`) || '0')]?.label ?? btn.label
                : btn.label
              const active = !!buttonStates[btn.id]
              return (
                <button
                  key={btn.id}
                  className={`tile ${active ? 'active' : ''}`}
                  onClick={() => onPress(btn)}
                  title={btn.hotkey ? `Hotkey: ${btn.hotkey}` : undefined}
                >
                  <div className="label">{displayLabel}</div>
                </button>
              )
            })}
          </main>
        </div>
      </div>

      {debug && (
        <DebugPanel
          state={{
            scale,
            theme: theme.name,
            profile: profile.name,
            buttonStates,
            viewport,
            base: { w: baseW, h: baseH },
            preset: basePreset.key
          }}
        />
      )}
    </div>
  )
}

function DebugPanel({ state }) {
  return (
    <div className="debug">
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </div>
  )
}
