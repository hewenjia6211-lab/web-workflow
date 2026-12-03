import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/web-workflow/oppo-enco-free4/',
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1', port: 4175, watch: { ignored: ['**/.tmp/**', '**/.npm-cache/**'] } },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    rollupOptions: { output: { manualChunks: {
      react: ['react', 'react-dom'],
      animation: ['gsap', 'lenis', 'framer-motion'],
    } } },
  },
})
