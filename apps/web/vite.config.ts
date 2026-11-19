import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // /api, /media and /export go to the local AI engine (apps/engine).
  server: { port: 5180, proxy: { '/api': 'http://127.0.0.1:5181', '/media': 'http://127.0.0.1:5181', '/export': 'http://127.0.0.1:5181' } },
  // Pre-bundle up front so the first page load never re-optimizes mid-load (mixed React chunks → invalid hook call).
  optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react-router', 'zod'] },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test/setup.ts'] },
});
