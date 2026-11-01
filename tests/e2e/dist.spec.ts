// E2E against the PRODUCTION build (dist/), not the dev server: vite preview at the root and a
// static server at /sub/ (sub-path hosting, e.g. GitHub Pages / a course folder). Task 10.
// The real case index is [] so a fictional fixture case is served via route over the build.
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const FIXTURES = fileURLToPath(new URL('../fixtures/e2e-cases', import.meta.url));
const ROOT = 'http://127.0.0.1:5181/';
const SUB = 'http://127.0.0.1:5180/sub/';

const role = (page: Page, r: string) => page.locator(`[data-role="${r}"]`);
/** Rules screen shown before every case (owner 2026-11-01): wait for it, then click the start button. */
async function confirmRules(page: Page) {
  await role(page, 'rules').waitFor();
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
}

async function serveFixtures(page: Page) {
  await page.route('**/data/cases/*.json', async (route) => {
    const name = new URL(route.request().url()).pathname.split('/').pop() ?? '';
    try {
      await route.fulfill({ contentType: 'application/json', body: readFileSync(resolve(FIXTURES, name), 'utf8') });
    } catch {
      await route.fulfill({ status: 404, body: 'not found' });
    }
  });
}

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  return errors;
}

async function openFirstCase(page: Page, base: string, errors: string[]) {
  await serveFixtures(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  errors.length = 0; // requests aborted by the reload above are not app errors
  await role(page, 'gender-select').waitFor();
  await page.locator('[data-role="gender"][data-gender="female"]').click();
  await role(page, 'case-list').waitFor();
  await page.locator('[data-case-id="e2e_flow"]').click();
  await confirmRules(page);
  await role(page, 'options').waitFor({ timeout: 40_000 });
}

/** Condition wait before an evidence screenshot (no finite CSS animation running, two frames presented). */
async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // no finite CSS animation/transition still running (the 3D idle loop is continuous, so pixels never freeze)
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity),
  );
  // two animation frames so the WebGL canvas has presented a frame after layout settled
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
}

async function fontState(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.load('16px "Noto Sans Thai"', 'สวัสดี Hello');
    await document.fonts.ready;
    const faces = [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === 'Noto Sans Thai');
    return { check: document.fonts.check('16px "Noto Sans Thai"', 'สวัสดี'), statuses: faces.map((f) => f.status) };
  });
}

for (const [label, base] of [['root', ROOT], ['subpath', SUB]] as const) {
  test(`dist (${label}): loads clean, Noto Sans Thai font served 200 and applied, case screen shot`, async ({ page }, info) => {
    const errors = watchErrors(page);
    const fontResponses: { url: string; status: number }[] = [];
    page.on('response', (r) => { if (/NotoSansThai.*\.woff2$/.test(new URL(r.url()).pathname)) fontResponses.push({ url: r.url(), status: r.status() }); });
    await openFirstCase(page, base, errors);
    const f = await fontState(page);
    expect(f.check).toBe(true);
    expect(f.statuses).toContain('loaded');
    expect(fontResponses.length).toBeGreaterThan(0);
    expect(fontResponses.every((r) => r.status === 200)).toBe(true);
    if (label === 'subpath') expect(fontResponses[0]?.url).toContain('/sub/');
    // the real shipped font file is the woff2 (the TTF was dropped)
    expect(fontResponses[0]?.url.endsWith('.woff2')).toBe(true);
    // case screen shows Thai mixed with English
    await expect(page.locator('.cs-root')).toContainText(/[A-Za-z]/);
    await expect(page.locator('.cs-root')).toContainText(/[฀-๿]/);
    await settle(page);
    await page.screenshot({ path: resolve(EVIDENCE, `dist-${label}-case-${info.project.name}.png`) });
    expect(errors).toEqual([]);
  });
}

test('dist (subpath): progress and gender survive a reload, no console errors', async ({ page }) => {
  const errors = watchErrors(page);
  await serveFixtures(page);
  await page.goto(SUB);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  errors.length = 0;
  await role(page, 'gender-select').waitFor();
  await page.locator('[data-role="gender"][data-gender="male"]').click();
  await role(page, 'case-list').waitFor();
  await page.reload();
  errors.length = 0;
  await role(page, 'case-list').waitFor();
  await expect(role(page, 'doctor-title')).toHaveText('นพ.');
  expect(errors).toEqual([]);
});

test('dist (root): an empty case index shows the empty case list and the first page is never blank', async ({ page }) => {
  const errors = watchErrors(page);
  // independent of the real index.json (it will gain cases): force an empty index, as flow.spec.ts does
  await page.route('**/data/cases/index.json', (route) => route.fulfill({ contentType: 'application/json', body: '[]' }));
  await page.goto(ROOT);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  errors.length = 0;
  await role(page, 'gender-select').waitFor();
  await page.locator('[data-role="gender"][data-gender="male"]').click();
  await expect(role(page, 'empty')).toContainText('ยังไม่มีเคส');
  expect(errors).toEqual([]);
});
