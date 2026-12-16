import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import react from '@vitejs/plugin-react'

const localIPv4 = /^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/

function localTesting(server: ViteDevServer | PreviewServer) {
  // Apply the same boundary to HTTP and the development WebSocket.
  server.httpServer?.on('connection', (socket: { localAddress?: string; remoteAddress?: string; destroy(): void }) => {
    if (![socket.localAddress, socket.remoteAddress].every(ip => ip && localIPv4.test(ip))) {
      socket.destroy()
    }
  })

  const print = server.printUrls.bind(server)
  server.printUrls = () => {
    print()
    for (const base of server.resolvedUrls?.network ?? []) {
      if (localIPv4.test(new URL(base).hostname)) {
        console.log('  手机手测  ' + new URL('ui.html#binder', base).href)
      }
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    { name: 'local-ui-test', configureServer: localTesting, configurePreviewServer: localTesting },
  ],
  server: {
    host: '0.0.0.0',
    fs: {
      // Keep Vite's default exclusions and protect local project instructions.
      deny: [
        '.env', '.env.*', '*.{crt,pem}', '**/.git/**', 'AGENTS.md',
        '**/.agents/**', '**/.codex/**', '**/art-library/**',
      ],
    },
  },
  preview: { host: '0.0.0.0' },
  base: './',
  // Keep each entry self-contained so the offline exports need no shared chunks.
  build: mode === 'examples' ? { emptyOutDir: false, rollupOptions: { input: 'ui.html' } } : {},
}))
