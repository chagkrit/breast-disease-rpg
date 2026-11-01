// Phones (owner 2026-11-01, "คำถามอยู่ด้านล่าง บังผู้ป่วยตอนเปิดผ่านไอโฟน"): the patient is framed above the bottom menu;
// a toggle collapses the menu so the patient fills the screen.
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
  { width: 390, height: 844 },
  { width: 375, height: 667 },
];

async function ready(page: Page) {
  await page.goto('/case-screen-test.html');
  await page.waitForFunction(() => window.__case && window.__case.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__case.state)).toBe('ready');
}
async function points(page: Page) {
  return page.evaluate(() => {
    const r = (window as unknown as { __roomDbg: Dbg }).__roomDbg;
    const b = r.debugPatientBounds() as [number, number, number, number, number, number];
    const cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2, h = b[4] - b[1];
    const at = (f: number, z: number) => r.debugProjectWorld(cx, b[1] + f * h, z);
    return {
      head: r.debugProject('Cue_Talk')!,
      headTop: at(1, cz),
      lap: at(0.45, cz),
      knee: at(0.3, b[5]),
      foot: at(0, b[5]),
    };
  });
}
type Box = { x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const box = async (page: Page, sel: string): Promise<Box[]> =>
  page.locator(sel).evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
/** NDC y (up = +1) of a CSS y coordinate. */
const ndcY = (cssY: number, h: number) => 1 - (2 * cssY) / h;

for (const vp of sizes) {
  test.describe(`phone ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, isMobile: true, hasTouch: true });

    test('menu open: patient above the menu; toggle collapses and restores', async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await ready(page);
      await page.locator('[data-role="option"]').nth(0).click(); // history: bubbles + result appear
      await page.waitForTimeout(1200);
      await page.evaluate(() => document.fonts.ready);
      const tag = `${info.project.name}-${vp.width}x${vp.height}`;

      // caps: menu <= 46vh, options <= 22vh
      const bottom = (await box(page, '.cs-bottom'))[0]!;
      expect(bottom.h).toBeLessThanOrEqual(vp.height * 0.46 + 1);
      expect(bottom.y + bottom.h).toBeCloseTo(vp.height, 0);
      const opts = (await box(page, '[data-role="options"]'))[0]!;
      expect(opts.h).toBeLessThanOrEqual(vp.height * 0.22 + 1);
      const toggle = page.locator('[data-role="menu-toggle"]');
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveText('▼ ซ่อนเมนู ดูผู้ป่วย');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');

      // open: head and lap are above the menu top and inside the viewport
      const menuTopNdc = ndcY(bottom.y, vp.height);
      const open = await points(page);
      for (const name of ['head', 'headTop', 'lap'] as const) {
        const [x, y] = open[name] as [number, number];
        expect(x, `${name}.x`).toBeGreaterThan(-1);
        expect(x, `${name}.x`).toBeLessThan(1);
        expect(y, `${name}.y above menu`).toBeGreaterThan(menuTopNdc);
        expect(y, `${name}.y`).toBeLessThan(0.98);
      }
      if (info.project.name === 'chromium') await page.screenshot({ path: resolve(EVIDENCE, `phone-open-${tag}.png`) });
      // HUD and log button are not covered by the menu
      const hud = (await box(page, '.cs-hud'))[0]!;
      const logBtn = (await box(page, '[data-role="log-button"]'))[0]!;
      expect(overlap(hud, bottom)).toBe(false);
      expect(overlap(logBtn, bottom)).toBe(false);
      // options clickable: topmost element at the centre of each visible option
      const optEls = page.locator('[data-role="option"]');
      const n = await optEls.count();
      expect(n).toBeGreaterThan(0);
      await optEls.nth(0).scrollIntoViewIfNeeded();
      const hit = await optEls.nth(0).evaluate((e) => {
        const r = e.getBoundingClientRect();
        const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return e === t || e.contains(t);
      });
      expect(hit).toBe(true);

      // collapse: only the toggle is left, patient head-to-feet inside the viewport
      await toggle.tap();
      await expect(toggle).toHaveText('▲ แสดงเมนูคำถาม');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('[data-role="option"]').first()).toBeHidden();
      await page.waitForTimeout(500);
      const collapsedBox = (await box(page, '.cs-bottom'))[0]!;
      expect(collapsedBox.h).toBeLessThan(vp.height * 0.46 + 1);
      expect((await box(page, '[data-role="menu-toggle"]'))[0]!.h).toBeGreaterThanOrEqual(40);
      const visibleKids = await page.locator('.cs-bottom > *').evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getAttribute('data-role')));
      expect(visibleKids).not.toContain('options');
      expect(visibleKids).not.toContain('groups');
      expect(visibleKids).toContain('menu-toggle');
      // speech and result stay visible (and announced) while collapsed
      await expect(page.locator('[data-role="bubble-patient"]')).toBeVisible();
      await expect(page.locator('[data-role="bubble-doctor"]')).toBeVisible();
      // the result line is only empty (cs-empty) in this fixture; it is never display:none while collapsed
      expect(await page.locator('[data-role="result"]').evaluate((e) => getComputedStyle(e).display)).not.toBe('none');
      expect(await page.locator('[data-role="result"]').getAttribute('aria-live')).toBe('polite');
      expect(await page.locator('[data-role="bubble-zone-patient"]').getAttribute('aria-live')).toBe('polite');
      expect(await page.locator('[data-role="bubble-patient"]').innerText()).not.toBe('');
      const col = await points(page);
      for (const [name, p] of Object.entries(col)) {
        const [x, y] = p as [number, number];
        expect(x, `${name}.x`).toBeGreaterThan(-1);
        expect(x, `${name}.x`).toBeLessThan(1);
        expect(y, `${name}.y`).toBeGreaterThan(-0.98);
        expect(y, `${name}.y`).toBeLessThan(0.98);
      }
      expect(overlap(hud, collapsedBox)).toBe(false);
      expect(overlap(logBtn, collapsedBox)).toBe(false);
      if (info.project.name === 'chromium') await page.screenshot({ path: resolve(EVIDENCE, `phone-collapsed-${tag}.png`) });

      // restore
      await toggle.tap();
      await expect(toggle).toHaveText('▼ ซ่อนเมนู ดูผู้ป่วย');
      await expect(page.locator('[data-role="option"]').first()).toBeVisible();
      await page.waitForTimeout(500);
      const back = await points(page);
      expect((back.lap as number[])[1]!).toBeGreaterThan(ndcY((await box(page, '.cs-bottom'))[0]!.y, vp.height));
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      expect(errors).toEqual([]);
    });
  });
}

test('toggle is hidden on wide screens', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await ready(page);
  await expect(page.locator('[data-role="menu-toggle"]')).toBeHidden();
});
