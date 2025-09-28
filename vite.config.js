// vite.config.js
import { defineConfig } from 'vite'
export default defineConfig({
  root: 'app',
  base: './',                 // <- critical for Electron loadFile(...)
  build: { outDir: 'dist', emptyOutDir: true }
})
