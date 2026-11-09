import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5180 },
  // Pre-bundle up front so the first page load never re-optimizes mid-load (mixed React chunks → invalid hook call).
  optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react-router', 'zod'] },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test/setup.ts'] },
});
