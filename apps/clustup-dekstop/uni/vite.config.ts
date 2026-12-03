import { defineConfig } from 'vite';

export default defineConfig({
  clearScreen: false,
  optimizeDeps: {
    exclude: ['input-switch-polyfill'],
  },
  build: {
    target: 'esnext',
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
