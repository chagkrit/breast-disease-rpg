// Wide screens (owner 2026-11-01): the in-case menu is a right-side panel; the patient is fully visible on the left.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
type Dbg = {
  debugProject(n: string): number[] | null;
  debugProjectWorld(x: number, y: number, z: number): number[];
  debugPatientBounds(): number[];
};
const sizes = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
];

async function ready(page: Page) {
  await page.goto('/case-screen-test.html');
  await page.waitForFunction(() => window.__case && window.__case.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__case.state)).toBe('ready');
}
/** Head, chest, lap, knee and foot points (named anchors + patient bounds) lie in the free area and the viewport; head roughly centred. */
async function assertPatientFits(page: Page, width: number, panelW: number) {
  const free = (width - panelW) / width;
  const xMax = -1 + 2 * free;
  const centre = -panelW / width; // NDC x of the free area's centre
  const pts = await page.evaluate(() => {
    const r = (window as unknown as { __roomDbg: Dbg }).__roomDbg;
    const b = r.debugPatientBounds() as [number, number, number, number, number, number];
    const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, h = b[4] - b[1];
    const at = (f: number, z: number) => r.debugProjectWorld(cx, b[1] + f * h, z);
    return {
      head: r.debugProject('Cue_Talk')!,
      headTop: at(1, cz),
      chestL: r.debugProject('Cue_Breast_L')!,
      chestR: r.debugProject('Cue_Breast_R')!,
      lap: at(0.45, cz),
      knee: at(0.3, b[5]),
      foot: at(0, b[5]),
      footBack: at(0, b[2]),
    };
  });
  for (const [name, p] of Object.entries(pts)) {
    const [x, y] = p as [number, number];
    expect(x, `${name}.x`).toBeGreaterThan(-1);
    expect(x, `${name}.x`).toBeLessThan(xMax);
    expect(y, `${name}.y`).toBeGreaterThan(-0.98);
    expect(y, `${name}.y`).toBeLessThan(0.98);
  }
  expect(Math.abs(pts.head[0]! - centre), 'head centred in free area').toBeLessThan(0.25);
}

type Box = { x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const box = async (page: Page, sel: string): Promise<Box[]> =>
  page.locator(sel).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));

for (const vp of sizes) {
  test(`right-side panel at ${vp.width}x${vp.height}`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.setViewportSize(vp);
    await ready(page);
    await page.locator('[data-role="option"]').nth(0).click(); // history: both bubbles appear
    await page.waitForTimeout(1200);
    await page.evaluate(() => document.fonts.ready);
    const panelW = Math.min(440, vp.width * 0.38);

    const bottom = (await box(page, '.cs-bottom'))[0]!;
    expect(bottom.x).toBeCloseTo(vp.width - panelW, 0);
    expect(bottom.y).toBe(0);
    expect(bottom.h).toBeCloseTo(vp.height, 0);
    // HUD and log button stay in the free left area
    const hud = (await box(page, '.cs-hud'))[0]!;
    expect(hud.x + hud.w).toBeLessThanOrEqual(vp.width - panelW + 1);
    const logBtn = (await box(page, '[data-role="log-button"]'))[0]!;
    expect(logBtn.x + logBtn.w).toBeLessThanOrEqual(vp.width - panelW + 1);
    // every option button is inside the panel, clear of the HUD / log button, and nothing covers it
    const opts = page.locator('[data-role="option"]');
    const n = await opts.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) {
      await opts.nth(i).scrollIntoViewIfNeeded();
      const b = (await box(page, '[data-role="option"]'))[i]!;
      expect(b.x).toBeGreaterThanOrEqual(bottom.x - 0.5);
      expect(b.x + b.w).toBeLessThanOrEqual(vp.width + 0.5);
      expect(overlap(b, hud)).toBe(false);
      expect(overlap(b, logBtn)).toBe(false);
      const top = await opts.nth(i).evaluate((e) => {
        const r = e.getBoundingClientRect();
        const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return e === t || e.contains(t);
      });
      expect(top).toBe(true);
    }
    // speech bubbles sit in the panel and do not cover any option
    const bubbles = [...(await box(page, '[data-role="bubble-patient"]')), ...(await box(page, '[data-role="bubble-doctor"]'))];
    expect(bubbles.length).toBe(2);
    const allOpts = await box(page, '[data-role="option"]');
    for (const bb of bubbles) {
      expect(bb.x).toBeGreaterThanOrEqual(bottom.x - 0.5);
      for (const o of allOpts) expect(overlap(bb, o)).toBe(false);
    }
    await assertPatientFits(page, vp.width, panelW);
    if (info.project.name === 'chromium') await page.screenshot({ path: resolve(EVIDENCE, `layout-right-${vp.width}x${vp.height}.png`) });
    // conversation log still opens (beside the panel) and closes
    await page.getByRole('button', { name: 'ประวัติบทสนทนา' }).click();
    const log = (await box(page, '[data-role="log-panel"]'))[0]!;
    expect(log.x + log.w).toBeLessThanOrEqual(vp.width - panelW + 1);
    await page.waitForTimeout(500);
    if (info.project.name === 'chromium') await page.screenshot({ path: resolve(EVIDENCE, `layout-right-log-${vp.width}x${vp.height}.png`) });
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-role="log-panel"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('below 900px keeps the bottom layout', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ready(page);
  const b = (await box(page, '.cs-bottom'))[0]!;
  expect(b.x).toBe(0);
  expect(b.w).toBeCloseTo(390, 0);
  expect(b.y + b.h).toBeCloseTo(844, 0);
  expect(b.h).toBeLessThan(844 * 0.7);
});

test('resizing 1280 -> 800 -> 1280 switches layout and keeps the patient in the free area', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await ready(page);
  const x0 = (await box(page, '.cs-bottom'))[0]!.x;
  expect(x0).toBeGreaterThan(700);
  await assertPatientFits(page, 1280, 440);
  await page.setViewportSize({ width: 800, height: 800 });
  await page.waitForTimeout(500);
  const narrow = (await box(page, '.cs-bottom'))[0]!;
  expect(narrow.x).toBe(0);
  expect(narrow.y + narrow.h).toBeCloseTo(800, 0);
  const head = await page.evaluate(() => (window as unknown as { __roomDbg: Dbg }).__roomDbg.debugProject('Cue_Talk')!);
  expect(Math.abs(head[0]!)).toBeLessThan(0.3); // centred again: no panel inset
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(500);
  expect((await box(page, '.cs-bottom'))[0]!.x).toBeCloseTo(x0, 0);
  await assertPatientFits(page, 1280, 440);
});
