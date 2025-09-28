# Industrial Touchbar Icon Pack (SVG)

- All icons are 24×24 `viewBox` SVGs.
- `stroke="currentColor"` so you can recolor via CSS (`color: #00ff6a`).
- Recommended usage: inline the SVGs or use them as `<img>`/CSS backgrounds.
- Add glow with CSS `filter: drop-shadow(...)` and animate with keyframes.

## Example (HTML)
```html
<img src="./icons/microphone.svg" class="icon">
```

## Example (CSS)
```css
.icon { width: 28px; height: 28px; color: #00ff6a;
        filter: drop-shadow(0 0 6px currentColor) drop-shadow(0 0 12px currentColor); }
.icon.amber { color: #ffad2f; }
.breathe { animation: breatheGlow 2.8s ease-in-out infinite; }
@keyframes breatheGlow {
  0%,100% { filter: drop-shadow(0 0 6px currentColor) drop-shadow(0 0 12px currentColor); opacity: .95; }
  50%     { filter: drop-shadow(0 0 12px currentColor) drop-shadow(0 0 24px currentColor); opacity: 1; }
}
```

## Included
Audio: speaker, speaker-mute, headphones, microphone, volume-up, volume-down
System: power, lock, sun-brightness, brightness-up, brightness-down, apps-grid, warning
Devices: monitor-pc, laptop, switch-arrows, arrow-swap, pc1, pc2
Network: network-wifi, network-ethernet
Battery: battery, battery-charging, battery-medium, battery-low
