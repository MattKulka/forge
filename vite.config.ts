import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
  build: {
    // three.js is inherently large (~1 MB) and is the core of this app, so it
    // can't be trimmed under 500 kB without lazy-loading the whole 3D scene —
    // which defeats the purpose. Instead we isolate it in a long-cached vendor
    // chunk (below) and raise the warning threshold deliberately, keeping the
    // app entry chunk small (~350 kB).
    chunkSizeWarningLimit: 1024,
    rollupOptions: {
      output: {
        // Split the heavy 3D stack (three + the react-three renderer/helpers)
        // into its own long-cached vendor chunk. This keeps the app entry small
        // and clears the default >500 kB chunk-size warning.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('/three/') || id.includes('/three-stdlib/')) return 'three-vendor'
            if (id.includes('/@react-three/')) return 'three-vendor'
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    // Unit tests live under src/; tests/ holds the Playwright e2e suite (run via
    // `pnpm test:e2e`), which must not be collected by Vitest.
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
