import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')

  return {
    plugins: [react()],
    server: {
      // Google's sign-in button needs this when the page is on http://localhost
      headers: { 'Referrer-Policy': 'no-referrer-when-downgrade' },
      // The browser calls /api on the client's own origin, so the server needs no CORS setup.
      proxy: {
        '/api': env.API_PROXY_TARGET || 'http://localhost:3000',
      },
    },
  }
})
