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

async function bubblesNeverBlockClicks(page: import('@playwright/test').Page) {
  await expect(page.locator('[data-role="bubble-patient"]')).toHaveCount(1);
  await expect(page.locator('[data-role="bubble-doctor"]')).toHaveCount(1);
  const bad = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-role="group"]')].filter((b) => {
      const r = b.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== b;
    }).length,
  );
  expect(bad).toBe(0);
}

for (const [w, h, name] of [[1280, 800, '16x10'], [390, 844, '9x16']] as const) {
  test(`bubbles never intercept group button clicks ${w}x${h}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Chromium only');
    await page.setViewportSize({ width: w, height: h });
    await ready(page);
    await firstHistory(page).nth(0).click();
    await bubblesNeverBlockClicks(page);
    expect(name).toBeTruthy();
  });
}

for (const w of [320, 421, 480, 556, 600, 601, 800, 1024, 1600]) {
  test(`patient bubble stays on screen at ${w}px`, async ({ page }, info) => {
    test.skip(info.project.name !== 'chromium', 'Chromium only');
    await page.setViewportSize({ width: w, height: 800 });
    await ready(page);
    await firstHistory(page).nth(0).click();
    const box = (await page.locator('[data-role="bubble-patient"]').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(w);
    const zone = (await page.locator('[data-role="bubble-zone-patient"]').boundingBox())!; // readable width available
    expect(zone.width).toBeGreaterThanOrEqual(Math.min(180, w * 0.8));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('log panel never overlaps the bottom menu even when options wrap', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'Chromium only');
  for (const [w, h] of [[390, 844], [1280, 800]] as const) {
    await page.setViewportSize({ width: w, height: h });
    await ready(page);
    await page.getByRole('button', { name: 'สั่งตรวจ' }).click();
    await page.getByRole('button', { name: 'ประวัติบทสนทนา' }).click();
    const panel = (await page.locator('[data-role="log-panel"]').boundingBox())!;
    const menu = (await page.locator('[data-role="group"]').first().boundingBox())!;
    const resultBox = (await page.locator('[data-role="result"]').boundingBox())!;
    if (w >= 900) {
      // wide: the menu is a right-side panel, the log sits beside it
      expect(panel.x + panel.width).toBeLessThanOrEqual(menu.x + 0.5);
      continue;
    }
    expect(panel.y + panel.height).toBeLessThanOrEqual(resultBox.y + 0.5);
    expect(panel.y + panel.height).toBeLessThanOrEqual(menu.y);
  }
});

test('speech bubble evidence at 1024x768', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'evidence is Chromium only');
  await page.setViewportSize({ width: 1024, height: 768 });
  await ready(page);
  await firstHistory(page).nth(0).click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-bubble-chromium-4x3.png') });
});

test('empty result bar collapses after a history question at 390x844 (Task 11d)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'evidence is Chromium only');
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  await firstHistory(page).nth(0).click();
  await page.waitForTimeout(800);
  const bar = page.locator('[data-role="result"]');
  await expect(bar).toHaveClass(/cs-empty/);
  expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(0.5);
  const doctor = (await page.locator('[data-role="bubble-doctor"]').boundingBox())!;
  const menu = (await page.locator('[data-role="group"]').first().boundingBox())!;
  expect(doctor.y + doctor.height).toBeLessThanOrEqual(menu.y); // bubble stays above the menu
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(EVIDENCE, 'case-screen-empty-result-390x844.png') });
});
