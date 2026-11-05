// Owner 2026-11-05: on iPhone the options list would not scroll. The scrolling box (.cs-opts) must receive touches itself:
// empty space between buttons must NOT hit the canvas (touch-action:none → orbit) on phones, and the list must be scrollable.
import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

test('phone: options list receives touches in its gaps and scrolls; .cs-bottom padding stays click-through', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.locator('[data-role="gender-select"]').waitFor();
  await page.locator('[data-role="gender"][data-gender="female"]').click();
  await page.locator('[data-role="case-list"]').waitFor();
  await page.locator('[data-case-id="hr_positive_early"]').click();
  await page.locator('[data-role="rules"]').waitFor();
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
  await page.locator('[data-role="options"]').waitFor({ timeout: 40_000 });
  await page.waitForTimeout(1200);

  const r = await page.evaluate(() => {
    const opts = document.querySelector('[data-role="options"]') as HTMLElement;
    const rect = opts.getBoundingClientRect();
    const btns = [...opts.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
    const inBtn = (x: number, y: number) => btns.some((b) => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom);
    let gapPoints = 0;
    let gapOnCanvas = 0;
    for (let y = rect.top + 2; y < rect.bottom - 2; y += 4) {
      for (let x = rect.left + 2; x < rect.right - 2; x += 4) {
        if (inBtn(x, y)) continue;
        gapPoints += 1;
        const hit = document.elementFromPoint(x, y);
        if (!hit || hit.tagName === 'CANVAS') gapOnCanvas += 1;
      }
    }
    return { scrollable: opts.scrollHeight > opts.clientHeight + 1, gapPoints, gapOnCanvas, touchAction: getComputedStyle(opts).touchAction };
  });
  expect(r.scrollable).toBe(true);
  expect(r.gapPoints).toBeGreaterThan(0);
  expect(r.gapOnCanvas, 'gaps inside the options box must not fall through to the canvas').toBe(0);
  expect(r.touchAction).toBe('pan-y');

  // .cs-bottom itself must stay click-through (3D orbit drags work over its padding); only .cs-opts catches touches
  const bottomHit = await page.evaluate(() => {
    const b = (document.querySelector('.cs-bottom') as HTMLElement).getBoundingClientRect();
    const hit = document.elementFromPoint(b.left + 3, b.top + b.height / 2); // left padding strip, no child there
    return { tag: hit?.tagName ?? 'null', cls: (hit as HTMLElement | null)?.className ?? '', bottomPe: getComputedStyle(document.querySelector('.cs-bottom')!).pointerEvents };
  });
  expect(bottomHit.bottomPe).toBe('none');
  expect(bottomHit.tag, `left padding of .cs-bottom hit ${bottomHit.cls}`).toBe('CANVAS');

  // the list is a real scroll container (programmatic scroll; a real iOS touch swipe still needs a device check)
  const top = await page.evaluate(() => {
    const o = document.querySelector('[data-role="options"]') as HTMLElement;
    o.scrollTop = 400;
    return o.scrollTop;
  });
  expect(top).toBeGreaterThan(0);
  await page.screenshot({ path: resolve(EVIDENCE, `phone-options-scrolled-${info.project.name}.png`) });
  expect(errors).toEqual([]);
});
