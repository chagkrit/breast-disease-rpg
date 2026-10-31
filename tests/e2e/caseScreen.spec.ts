// E2E evidence for the case screen over the real scene (Task 8). `npm run e2e`.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));

test('case screen renders Thai over the 3D room', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'evidence is Chromium only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/case-screen-test.html');
  await page.waitForFunction(() => window.__case && window.__case.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__case.state)).toBe('ready');
  await page.getByRole('button', { name: 'ตรวจร่างกาย' }).click();
  await page.locator('[data-option-id="ex_1"]').click();
  await page.getByRole('button', { name: 'สั่งตรวจ' }).click();
  await page.waitForTimeout(2500);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-chromium-16x10.png') });
  expect(errors).toEqual([]);
});

async function ready(page: import('@playwright/test').Page) {
  await page.goto('/case-screen-test.html');
  await page.waitForFunction(() => window.__case && window.__case.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__case.state)).toBe('ready');
}
const firstHistory = (page: import('@playwright/test').Page) => page.locator('[data-role="option"]');

test('speech bubble and conversation log evidence (16:10)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'evidence is Chromium only');
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1280, height: 800 });
  await ready(page);
  await firstHistory(page).nth(0).click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-bubble-chromium-16x10.png') });
  await page.getByRole('button', { name: 'ตรวจร่างกาย' }).click();
  await page.locator('[data-role="option"]').nth(0).click();
  await page.getByRole('button', { name: 'สั่งตรวจ' }).click();
  await page.locator('[data-role="option"]').nth(0).click();
  await page.getByRole('button', { name: 'ประวัติบทสนทนา' }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-log-chromium-16x10.png') });
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-role="log-panel"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('speech bubble at 390x844 has no horizontal scroll', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'evidence is Chromium only');
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await firstHistory(page).nth(0).click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-bubble-chromium-9x16.png') });
});
