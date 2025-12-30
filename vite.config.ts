import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    global: 'globalThis',
    // Remove the broken crypto.randomUUID define
  },
  resolve: {
    alias: {}
  },
  optimizeDeps: {
    include: ['uuid']
  }
})
