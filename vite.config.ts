import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: './',
  // Keep each entry self-contained so the offline exports need no shared chunks.
  build: mode === 'examples' ? { emptyOutDir: false, rollupOptions: { input: 'ui.html' } } : {},
}))
