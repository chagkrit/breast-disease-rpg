import { defineConfig } from 'vite';

// public/ is copied verbatim into dist/. Only game assets live there;
// docs/, drafts and the textbook PDF must never be placed in public/.
export default defineConfig({
  base: './',
  publicDir: 'public',
  build: { outDir: 'dist', emptyOutDir: true },
  // Dev server (also used by Playwright): don't reload pages when test evidence
  // or reports are written, and pre-bundle three so the first visit never
  // triggers a dependency re-optimisation reload mid-test.
  server: { watch: { ignored: ['**/production/**', '**/test-results/**', '**/.superpowers/**', '**/reports/**'] } },
  optimizeDeps: { include: ['three', 'three/addons/loaders/GLTFLoader.js'] },
});
