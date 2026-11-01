// Orbit view (owner 2026-11-01): drag the 3D view to swing the camera around the patient. `npm run e2e`.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
type Dbg = { orbited: boolean; orbit: { az: number; el: number; zoom: number } };
const dbg = (page: Page) => page.evaluate(() => (window as unknown as { __roomDbg: { debugInfo(): Dbg } }).__roomDbg.debugInfo());

async function ready(page: Page, w: number, h: number) {
  await page.setViewportSize({ width: w, height: h });
  await page.goto('/case-screen-test.html');
  await page.waitForFunction(() => window.__case && window.__case.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__case.state)).toBe('ready');
}

async function drag(page: Page, x: number, y: number, dx: number, dy: number) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(x + (dx * i) / 10, y + (dy * i) / 10);
  await page.mouse.up();
}

for (const [w, h, name] of [[1280, 800, '16x10'], [390, 844, '9x16']] as const) {
  test(`orbit ${name}: drag swings the view, hands hide, reset and cues return to the doctor's view`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await ready(page, w, h);
    await expect(page.locator('[data-role="view-hint"]')).toBeVisible();
    await expect(page.locator('[data-role="view-reset"]')).toBeHidden();
    // drag on the free area of the 3D view (left half, above the phone menu)
    const x = Math.round(w * 0.3);
    const y = Math.round(h * 0.35);
    await drag(page, x, y, Math.round(Math.PI / 0.008 / 2), 0); // about a half turn
    await page.waitForTimeout(400);
    const d = await dbg(page);
    expect(d.orbited).toBe(true);
    expect(Math.abs(d.orbit.az)).toBeGreaterThan(1);
    await expect(page.locator('[data-role="view-reset"]')).toBeVisible();
    await expect(page.locator('[data-role="view-hint"]')).toBeHidden();
    if (info.project.name === 'chromium') await page.screenshot({ path: resolve(EVIDENCE, `orbit-behind-${name}.png`) });

    await page.locator('[data-role="view-reset"]').click();
    await expect.poll(async () => (await dbg(page)).orbited, { timeout: 3000 }).toBe(false);
    await expect(page.locator('[data-role="view-reset"]')).toBeHidden();

    // orbit again, then any choice returns to the doctor's view
    await drag(page, x, y, 120, -60);
    expect((await dbg(page)).orbited).toBe(true);
    await page.locator('[data-role="option"]').first().click();
    await expect.poll(async () => (await dbg(page)).orbited, { timeout: 3000 }).toBe(false);
    if (info.project.name === 'chromium') {
      await page.waitForTimeout(800);
      await page.screenshot({ path: resolve(EVIDENCE, `orbit-back-${name}.png`) });
    }
    expect(errors).toEqual([]);
  });
}
