import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  root: 'web',
  base: '/ghost-gps-web-bridge/',
  plugins: [react()],
  build: { outDir: '../dist', emptyOutDir: true },
})
