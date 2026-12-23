import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// Dream Gate serves the staff API. It is proxied here, and by vercel.json when
// deployed, so the sign-in cookie belongs to this site.
const dreamGate = process.env.DREAM_GATE_URL ?? 'https://dreamgate-test.vercel.app'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: { '/api/staff': { target: dreamGate, changeOrigin: true } },
  },
})
