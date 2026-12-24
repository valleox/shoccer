import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Three.js 本身約 550 KB，先放寬警告門檻
    chunkSizeWarningLimit: 800,
  },
});
