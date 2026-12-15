import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'web',
  // Keep generated asset and dashboard links relative so the same build works
  // both at GitHub Pages' project path and at a custom-domain root.
  base: './',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true },
})
