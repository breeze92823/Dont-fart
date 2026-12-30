import { defineConfig } from 'vite'

// Relative asset paths so the zipped dist/ runs from any Bloxity host path.
export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 900,
    rollupOptions: { output: { manualChunks: { three: ['three'] } } },
  },
  worker: { format: 'es' },
  optimizeDeps: { esbuildOptions: { target: 'es2022' } },
})
