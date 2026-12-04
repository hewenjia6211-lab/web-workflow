import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync } from 'node:fs'
const localImages = readdirSync(new URL('./public/images/', import.meta.url)).filter(name => name.endsWith('.png'))
export default defineConfig({ plugins: [react(), tailwindcss()], base: './', define: { __LOCAL_TOY_IMAGES__: JSON.stringify(localImages) } })
