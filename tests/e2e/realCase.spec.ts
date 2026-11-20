// Real owner-approved case (fibroadenoma) end to end: NO route fixtures, the shipped public/data/cases.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const role = (page: Page, r: string) => page.locator(`[data-role="${r}"]`);
/** Rules screen shown before every case (owner 2026-11-01): wait for it, then click the start button. */
async function confirmRules(page: Page) {
  await role(page, 'rules').waitFor();
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
}
const shot = (page: Page, name: string) => page.screenshot({ path: resolve(EVIDENCE, `fibroadenoma-${name}.png`) });

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity),
  );
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
}

async function openList(page: Page, vp: { width: number; height: number }) {
  await page.setViewportSize(vp);
  await page.goto('/');
  await page.waitForLoadState('networkidle'); // let the 5 case fetches finish: reloading mid-fetch makes WebKit raise a pageerror
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await role(page, 'gender-select').waitFor();
  await page.locator('[data-role="gender"][data-gender="female"]').click();
  await role(page, 'case-list').waitFor();
}

/** No textbook page reference may be visible while playing (owner 2026-11-01); the summary keeps them. */
async function noPageRefs(page: Page) {
  const txt = await page.locator('body').innerText();
  expect(txt).not.toMatch(/หน้า\s*\d/);
  expect(txt).not.toContain('Sabiston');
}

async function startReal(page: Page, label: string, p: string) {
  await expect(page.locator('[data-role="case-item"]')).toHaveCount(5); // fibroadenoma + abscess_mastitis + papilloma_nipple_discharge + dcis + hr_positive_early
  await expect(page.locator('[data-case-id="fibroadenoma"]')).toContainText('ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี');
  await page.locator('[data-case-id="fibroadenoma"]').click();
  await role(page, 'rules').waitFor();
  await expect(role(page, 'options')).toHaveCount(0);
  await expect(page.locator('[data-role="rule"]')).toHaveCount(7);
  await expect(page.locator('[data-role="rules-list"]')).toContainText('ครั้ง');
  await expect(page.locator('[data-role="rules-list"]')).toContainText('+100 XP');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(EVIDENCE, `rules-${label}-${p}.png`) });
  const startBtn = page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' });
  await expect(startBtn).toBeFocused();
  await startBtn.press('Enter'); // keyboard accessible
  await role(page, 'options').waitFor({ timeout: 40_000 });
  await expect(role(page, 'summary')).toHaveCount(0);
}

const opt = (page: Page, id: string) => page.locator(`[data-option-id="${id}"]`);
const group = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Clicks an option, scrolling it into the options container first (long lists on a phone). */
async function pick(page: Page, id: string, check?: () => Promise<void>) {
  await opt(page, id).scrollIntoViewIfNeeded();
  await opt(page, id).click();
  await check?.();
}

async function playCorrect(page: Page, check?: () => Promise<void>) {
  await pick(page, 'hx_mass_course', check);
  await group(page, 'ตรวจร่างกาย').click();
  await check?.();
  await pick(page, 'ex_inspection', check);
  await pick(page, 'ex_palpation', check);
  await group(page, 'สั่งตรวจ').click();
  await check?.();
  await pick(page, 'od_us', check);
  await pick(page, 'od_cnb', check);
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_fibroadenoma', check);
  await group(page, 'รักษา').click();
  await pick(page, 'tx_reassure', check);
  await role(page, 'summary').waitFor({ timeout: 15_000 });
}

test('real case: correct path -> +100 XP, no delay; od_mammo shows not_indicated reason with page', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openList(page, { width: 1280, height: 800 });
  await shot(page, `01-list-${p}`);
  await startReal(page, '1280', p);
  await settle(page);
  await shot(page, `02-case-${p}`);
  await playCorrect(page, () => noPageRefs(page));
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'xp-total')).toHaveText(/XP รวม 100/);
  await expect(role(page, 'reason')).toHaveCount(0);
  await expect(page.locator('[data-role="step"]')).toHaveCount(7);
  await expect(page.locator('[data-role="step"][data-done="true"]')).toHaveCount(7);
  await expect(role(page, 'delay')).toHaveCount(0);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  await expect(role(page, 'textbook-ref')).toContainText('doi:10.1016/B978-0-443-12434-1.00077-X');
  await role(page, 'textbook-ref').scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(EVIDENCE, `summary-reference-${p}.png`) });
  await shot(page, `03-summary-${p}`);

  // Run 2: mammography (not_indicated) -> reason + page 835, -20 and the bonus forfeited
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await confirmRules(page);
  await role(page, 'options').waitFor();
  await pick(page, 'hx_mass_course');
  await group(page, 'ตรวจร่างกาย').click();
  await pick(page, 'ex_inspection');
  await pick(page, 'ex_palpation');
  await group(page, 'สั่งตรวจ').click();
  await pick(page, 'od_mammo');
  await pick(page, 'od_us');
  await pick(page, 'od_cnb');
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_fibroadenoma');
  await group(page, 'รักษา').click();
  await pick(page, 'tx_reassure');
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]20/);
  await expect(role(page, 'reason')).toHaveCount(1);
  await expect(role(page, 'reason')).toContainText('ส่งตรวจ mammography');
  await expect(role(page, 'reason')).toContainText('หน้า 835');
  await shot(page, `04-summary-mammo-${p}`);
  expect(errors).toEqual([]);
});

test('real case on 390x844: menu never covers HUD/log button; bubbles never cover or block options', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openList(page, { width: 390, height: 844 });
  await shot(page, `05-mobile-list-${p}`);
  await startReal(page, '390', p);
  await page.evaluate(() => document.fonts.ready);

  const check = async () => {
    await noPageRefs(page);
    // layout at rest: the menu-height observer (log button position) settles within two frames
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const r = await page.evaluate(() => {
      const rect = (e: Element) => e.getBoundingClientRect();
      const hud = rect(document.querySelector('.cs-hud') as Element);
      const logBtn = rect(document.querySelector('[data-role="log-button"]') as Element);
      const bottom = rect(document.querySelector('.cs-bottom') as Element);
      const optsRect = rect(document.querySelector('[data-role="options"]') as Element);
      const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const bubbles = [...document.querySelectorAll('[data-role="bubble-patient"], [data-role="bubble-doctor"]')].map(rect);
      const btns = [...document.querySelectorAll<HTMLElement>('[data-role="option"], [data-role="group"]')];
      let covered = 0;
      let blocked = 0;
      let visible = 0;
      for (const b of btns) {
        const br = rect(b);
        const isOpt = b.dataset.role === 'option';
        // the phone menu scrolls inside itself (46vh cap): only the part inside it counts as visible
        const top = Math.max(br.top, bottom.top, isOpt ? optsRect.top : -Infinity);
        const bottomY = Math.min(br.bottom, bottom.bottom, isOpt ? optsRect.bottom : Infinity);
        if (bottomY - top < 8) continue;
        visible += 1;
        const vis = new DOMRect(br.left, top, br.width, bottomY - top);
        if (bubbles.some((bb) => overlap(bb, vis))) covered += 1;
        const hit = document.elementFromPoint(vis.left + vis.width / 2, vis.top + vis.height / 2);
        if (hit !== b && !b.contains(hit)) blocked += 1;
      }
      return {
        belowHud: bottom.top >= hud.bottom - 0.5,
        belowLog: bottom.top >= logBtn.bottom - 0.5,
        inViewport: bottom.bottom <= window.innerHeight + 0.5 && document.documentElement.scrollWidth <= window.innerWidth,
        covered,
        blocked,
        visible,
      };
    });
    expect(r).toMatchObject({ belowHud: true, belowLog: true, inViewport: true, covered: 0, blocked: 0 });
    expect(r.visible).toBeGreaterThan(0);
  };

  await check();
  await settle(page);
  await shot(page, `06-mobile-case-initial-${p}`);
  await pick(page, 'hx_mass_course', check);
  await pick(page, 'hx_reproductive', check);
  await shot(page, `07-mobile-case-history-bubbles-${p}`);
  await group(page, 'ตรวจร่างกาย').click();
  await check();
  await pick(page, 'ex_inspection', check);
  await pick(page, 'ex_palpation', check);
  await group(page, 'สั่งตรวจ').click();
  await check();
  await shot(page, `08-mobile-case-order-${p}`);
  await pick(page, 'od_us', check);
  await pick(page, 'od_cnb', check);
  await shot(page, `09-mobile-case-order-bubbles-${p}`);
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_fibroadenoma', check);
  await group(page, 'รักษา').click();
  await pick(page, 'tx_reassure', check);
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  await role(page, 'textbook-ref').scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({ path: resolve(EVIDENCE, `summary-reference-390x844-${p}.png`) });
  await shot(page, `10-mobile-summary-${p}`);
  expect(errors).toEqual([]);
});
