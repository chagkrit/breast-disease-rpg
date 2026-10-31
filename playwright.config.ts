import { defineConfig, devices } from '@playwright/test';

// E2E for the three.js scene (Task 7). `npm run e2e`. Vitest never sees tests/e2e
// (vitest.config.ts only includes tests/unit/**).
const PORT = 5179;
const PREVIEW_PORT = 5181; // vite preview of the production build (dist.spec.ts)
const SUB_PORT = 5180; // dist/ served under /sub/ (sub-path check)
const swiftshader = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  webServer: [
    {
      command: `npx vite --host 127.0.0.1 --port ${PORT} --strictPort`,
      url: `http://127.0.0.1:${PORT}/scene-test.html`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      // production build served by vite preview (builds first so e2e never tests a stale dist/)
      command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PREVIEW_PORT} --strictPort`,
      url: `http://127.0.0.1:${PREVIEW_PORT}/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `node tools/serve-dist.mjs --port ${SUB_PORT} --prefix /sub/`,
      url: `http://127.0.0.1:${SUB_PORT}/sub/`,
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
  projects: [
    {
      name: 'chromium',
      testIgnore: /dist\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], launchOptions: { args: swiftshader } },
    },
    { name: 'webkit', testIgnore: /dist\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
    {
      name: 'dist-chromium',
      testMatch: /dist\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], launchOptions: { args: swiftshader } },
    },
    { name: 'dist-webkit', testMatch: /dist\.spec\.ts/, use: { ...devices['Desktop Safari'] } },
  ],
});
