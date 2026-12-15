import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
const directory = path.dirname(fileURLToPath(import.meta.url))
export default defineConfig({
  root: path.join(directory, 'app'),
  base: '/hypothesis-testing-demo/',
  plugins: [react(), tailwindcss(), {
    name: 'browser-research-store',
    resolveId(source, importer) {
      if (source === './store.mjs' && importer?.endsWith('/research/api.mjs')) return path.join(directory, 'browser/store.js')
    },
  }],
  resolve: {
    alias: {
      '@': path.join(directory, 'app/src'),
      '@shadcn': path.join(directory, 'app/shadcn-prototypes/src'),
      '@ds': path.join(directory, 'app/design-system'),
      'node:fs': path.join(directory, 'browser/filesystem.js'),
      'node:crypto': path.join(directory, 'browser/crypto.js'),
      'node:path': path.join(directory, 'browser/path.js'),
      buffer: path.join(directory, 'node_modules/buffer/index.js'),
    },
    dedupe: ['react','react-dom'],
  },
  optimizeDeps: { esbuildOptions: { inject: [path.join(directory, 'browser/buffer.js')] } },
  build: {
    target: 'es2022',
    outDir: path.join(directory, 'dist'),
    emptyOutDir: true,
  },
  server: { host: '127.0.0.1', port: 5200, fs: { allow: [directory, path.join(directory, '../node_modules')] } },
})
