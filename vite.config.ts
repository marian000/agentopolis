import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so the built game works from any folder of any host.
  base: './',
  // Our own version of the JSX functions translates every text, see src/i18n.
  plugins: [react({ jsxImportSource: '#i18n' })],
  server: { port: 5180, strictPort: true },
  // Some tests play every possible plan, and the machines at GitHub are several times slower than a laptop.
  test: { testTimeout: 20_000 },
});
