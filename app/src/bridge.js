export class Bridge {
  static async run(action) {
    if (!action || !action.type) return
    if (action.type === 'ui.setTheme') {
      const evt = new CustomEvent('cts:setTheme', { detail: action.name })
      window.dispatchEvent(evt)
      return true
    }
    if (window.bridge?.invoke) return window.bridge.invoke(action)
    try {
      const res = await fetch('http://localhost:8711/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(action)
      })
      return await res.json()
    } catch (e) {
      console.warn('Bridge not available', e)
      return false
    }
  }
}
