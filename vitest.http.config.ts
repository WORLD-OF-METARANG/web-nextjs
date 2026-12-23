import { defineConfig } from 'vitest/config';

// Real-HTTP SEO pipeline suite (no jsdom, no MSW): drives `next dev|start` over a socket with manual redirects.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/test/http/**/*.http.test.ts'],
    testTimeout: 240_000,
    hookTimeout: 300_000,
    fileParallelism: false,
  },
});
