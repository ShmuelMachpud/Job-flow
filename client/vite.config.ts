import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  const server = env.API_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [react()],
    server: {
      // Google's sign-in button needs this when the page is on http://localhost
      headers: { 'Referrer-Policy': 'no-referrer-when-downgrade' },
      // The browser calls /api on the client's own origin, so the server needs no CORS setup.
      proxy: {
        '/api': server,
        // For AI agents
        '/mcp': server,
        '/.well-known': server,
      },
    },
  }
})
