// Real owner-approved case (dcis) end to end: NO route fixtures, the shipped public/data/cases.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const role = (page: Page, r: string) => page.locator(`[data-role="${r}"]`);
const shot = (page: Page, name: string) => page.screenshot({ path: resolve(EVIDENCE, `dcis-${name}.png`) });
const opt = (page: Page, id: string) => page.locator(`[data-option-id="${id}"]`);
const group = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const TITLE = 'ผลแมมโมแกรมคัดกรองผิดปกติที่เต้านมขวา';
const DELAY = 'ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม';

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

async function noPageRefs(page: Page) {
  const txt = await page.locator('body').innerText();
  expect(txt).not.toMatch(/หน้า\s*\d/);
  expect(txt).not.toContain('Sabiston');
}

async function startCase(page: Page, shotName?: string) {
  await expect(page.locator('[data-role="case-item"]')).toHaveCount(5); // fibroadenoma + abscess_mastitis + papilloma_nipple_discharge + dcis + hr_positive_early
  await expect(page.locator('[data-case-id="fibroadenoma"]')).toContainText('ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี');
  await expect(page.locator('[data-case-id="abscess_mastitis"]')).toContainText('เต้านมขวาปวด บวม แดง');
  await expect(page.locator('[data-case-id="dcis"]')).toContainText(TITLE);
  await page.locator('[data-case-id="dcis"]').click();
  await role(page, 'rules').waitFor();
  await expect(role(page, 'options')).toHaveCount(0);
  await expect(page.locator('[data-role="rules-list"]')).toContainText('10 ครั้ง');
  await expect(page.locator('[data-role="rules-list"]')).toContainText('+100 XP');
  if (shotName) await shot(page, shotName);
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
  await role(page, 'options').waitFor({ timeout: 40_000 });
  await expect(role(page, 'summary')).toHaveCount(0);
}

async function restart(page: Page) {
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await role(page, 'rules').waitFor();
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
  await role(page, 'options').waitFor();
}

async function pick(page: Page, id: string, check?: () => Promise<void>) {
  await opt(page, id).scrollIntoViewIfNeeded();
  await opt(page, id).click();
  await check?.();
}

async function playCorrect(page: Page, check?: () => Promise<void>, onPalpate?: () => Promise<void>) {
  await pick(page, 'hx_symptoms', check);
  await group(page, 'ตรวจร่างกาย').click();
  await check?.();
  await pick(page, 'ex_inspection', check);
  await pick(page, 'ex_palpation', check);
  await onPalpate?.();
  await group(page, 'สั่งตรวจ').click();
  await check?.();
  await pick(page, 'od_diag_mammo', check);
  await pick(page, 'od_stereo_cnb', check);
  await group(page, 'วินิจฉัย').click();
  await check?.();
  await pick(page, 'dx_dcis', check);
  await group(page, 'รักษา').click();
  await pick(page, 'tx_bcs_rt', check);
  await role(page, 'summary').waitFor({ timeout: 15_000 });
}

test('dcis: correct path +100 no delay; od_fna reason and -20; stereo CNB before diagnostic mammogram is out of order and -20; budget exhaustion shows delay text', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openList(page, { width: 1440, height: 900 });
  await shot(page, `01-list-${p}`);
  await startCase(page, `02-rules-${p}`);
  await settle(page);
  await shot(page, `03-case-${p}`);
  await playCorrect(page, () => noPageRefs(page), async () => {
    await settle(page);
    await shot(page, `04-palpation-${p}`);
  });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'xp-total')).toHaveText(/XP รวม 100/);
  await expect(role(page, 'reason')).toHaveCount(0);
  await expect(page.locator('[data-role="step"]')).toHaveCount(7);
  await expect(page.locator('[data-role="step"][data-done="true"]')).toHaveCount(7);
  await expect(role(page, 'delay')).toHaveCount(0);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  await expect(role(page, 'textbook-ref')).toContainText('doi:10.1016/B978-0-443-12434-1.00077-X');
  await shot(page, `05-summary-${p}`);

  // Run 2: FNA (not_indicated) -> reason, -20, bonus forfeited
  await restart(page);
  await pick(page, 'hx_symptoms');
  await group(page, 'ตรวจร่างกาย').click();
  await pick(page, 'ex_inspection');
  await pick(page, 'ex_palpation');
  await group(page, 'สั่งตรวจ').click();
  await pick(page, 'od_diag_mammo');
  await pick(page, 'od_fna');
  await pick(page, 'od_stereo_cnb');
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_dcis');
  await group(page, 'รักษา').click();
  await pick(page, 'tx_bcs_rt');
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]20/);
  await expect(role(page, 'reason')).toHaveCount(1);
  await expect(role(page, 'reason')).toContainText('FNA');
  await expect(role(page, 'reason')).toContainText('หน้า 828');
  await shot(page, `06-summary-fna-${p}`);

  // Run 3: stereotactic CNB BEFORE the diagnostic mammogram -> out-of-order message, -20, reason shown in the summary
  await restart(page);
  await pick(page, 'hx_symptoms');
  await group(page, 'ตรวจร่างกาย').click();
  await pick(page, 'ex_inspection');
  await pick(page, 'ex_palpation');
  await group(page, 'สั่งตรวจ').click();
  await pick(page, 'od_stereo_cnb');
  await expect(role(page, 'result')).toContainText('ลำดับขั้นตอนไม่ถูกต้อง');
  await pick(page, 'od_diag_mammo');
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_dcis');
  await group(page, 'รักษา').click();
  await pick(page, 'tx_bcs_rt');
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]20/);
  await expect(role(page, 'reason')).toContainText('ต้องทำ');
  await shot(page, `07-summary-out-of-order-${p}`);

  // Run 4: budget (10) runs out before treatment -> delay text, no XP
  await restart(page);
  for (const id of ['hx_symptoms', 'hx_prior_breast', 'hx_reproductive', 'hx_family', 'hx_metastatic']) await pick(page, id);
  await group(page, 'ตรวจร่างกาย').click();
  for (const id of ['ex_inspection', 'ex_palpation', 'ex_nodes']) await pick(page, id);
  await group(page, 'สั่งตรวจ').click();
  for (const id of ['od_diag_mammo', 'od_stereo_cnb']) await pick(page, id);
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'delay')).toContainText(DELAY);
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ 0/);
  await shot(page, `08-summary-delay-${p}`);
  expect(errors).toEqual([]);
});

test('dcis on 390x844: menu never covers HUD/log; bubbles never block options', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openList(page, { width: 390, height: 844 });
  await shot(page, `09-mobile-list-${p}`);
  await startCase(page);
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
  await shot(page, `10-mobile-case-initial-${p}`);
  await playCorrect(page, check, async () => {
    await settle(page);
    await shot(page, `11-mobile-palpation-${p}`);
  });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  await shot(page, `12-mobile-summary-${p}`);
  expect(errors).toEqual([]);
});
