import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  // Browser profiles live here to respect the D-drive-only project boundary.
  // They must not be watched: Chrome locks its cache databases while testing.
  server: { host: '127.0.0.1', watch: { ignored: ['**/.cache/**'] } },
})
