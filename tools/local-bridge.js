import http from 'http'
import { exec } from 'child_process'
import os from 'os'

function handle(action, cb){
  const t = action?.type
  if (t === 'system.muteToggle') {
    if (process.platform === 'darwin') return exec('osascript -e "set volume output muted not (output muted of (get volume settings))"', cb)
    if (process.platform === 'linux') return exec('amixer set Master toggle || pactl set-sink-mute @DEFAULT_SINK@ toggle', cb)
    if (process.platform === 'win32') return exec('nircmd.exe mutesysvolume 2', cb)
  }
  if (t === 'kvm.send') {
    // Forward to a Pi HID server if available (edit hostname/port to match your setup)
    return exec(`curl -s http://pi.local:8712/kvm?seq=${encodeURIComponent(action.sequence||'')}`, cb)
  }
  if (t === 'system.keystroke') {
    if (process.platform === 'linux') return exec(`xdotool key ${JSON.stringify(action.keys)}`, cb)
    if (process.platform === 'darwin') return exec(`osascript -e 'tell application "System Events" to keystroke ${JSON.stringify(action.keys)}'`, cb)
    if (process.platform === 'win32') return exec('powershell -c "[console]::Beep(800,40)"', cb) // placeholder
  }
  cb(null, 'noop')
}

http.createServer((req, res)=>{
  if (req.method==='POST' && req.url==='/run'){
    let body=''; req.on('data', c=> body+=c); req.on('end', ()=>{
      try { const action = JSON.parse(body); handle(action, ()=>{ res.end(JSON.stringify({ ok:true })) }) }
      catch { res.statusCode=400; res.end('{}') }
    })
  } else { res.statusCode=404; res.end('') }
}).listen(8711, ()=> console.log('Bridge on :8711'))
