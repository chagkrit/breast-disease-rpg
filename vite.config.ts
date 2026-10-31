import { defineConfig } from 'vite';

// public/ is copied verbatim into dist/. Only game assets live there;
// docs/, drafts and the textbook PDF must never be placed in public/.
export default defineConfig({
  base: './',
  publicDir: 'public',
  build: { outDir: 'dist', emptyOutDir: true },
});
