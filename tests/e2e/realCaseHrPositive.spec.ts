// Real owner-approved case (hr_positive_early) end to end: NO route fixtures, the shipped public/data/cases.
import { test, expect, type Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const role = (page: Page, r: string) => page.locator(`[data-role="${r}"]`);
const shot = (page: Page, name: string) => page.screenshot({ path: resolve(EVIDENCE, `hrpos-${name}.png`) });
const opt = (page: Page, id: string) => page.locator(`[data-option-id="${id}"]`);
const group = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const TITLE = 'ก้อนที่เต้านมขวาของผู้ป่วยหญิง 58 ปี';
const FIBRO_TITLE = 'ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี'; // similar title: always select by data-case-id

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
  await expect(page.locator('[data-case-id="fibroadenoma"]')).toContainText(FIBRO_TITLE);
  await expect(page.locator('[data-case-id="fibroadenoma"]')).not.toContainText('58 ปี');
  await expect(page.locator('[data-case-id="abscess_mastitis"]')).toContainText('เต้านมขวาปวด บวม แดง');
  await expect(page.locator('[data-case-id="dcis"]')).toContainText('ผลแมมโมแกรมคัดกรองผิดปกติที่เต้านมขวา');
  await expect(page.locator('[data-case-id="hr_positive_early"]')).toContainText(TITLE);
  await expect(page.locator('[data-case-id="hr_positive_early"]')).not.toContainText('22 ปี');
  await page.locator('[data-case-id="hr_positive_early"]').click();
  await role(page, 'rules').waitFor();
  await expect(role(page, 'options')).toHaveCount(0);
  await expect(page.locator('[data-role="rules-list"]')).toContainText('13 ครั้ง');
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

// stages in order; `tx` is the treatment option id; `us`/`cnb` order can be swapped by the caller
async function playPath(page: Page, tx: string, check?: () => Promise<void>, hooks: { onPalpate?: () => Promise<void>; onTreatmentMenu?: () => Promise<void> } = {}) {
  await pick(page, 'hx_mass', check);
  await group(page, 'ตรวจร่างกาย').click();
  await check?.();
  await pick(page, 'ex_inspection', check);
  await pick(page, 'ex_palpation', check);
  await hooks.onPalpate?.();
  await pick(page, 'ex_nodes', check);
  await group(page, 'สั่งตรวจ').click();
  await check?.();
  await pick(page, 'od_diag_mammo', check);
  await pick(page, 'od_us', check);
  await pick(page, 'od_us_cnb', check);
  await group(page, 'วินิจฉัย').click();
  await check?.();
  await pick(page, 'dx_idc_hr_pos', check);
  await group(page, 'รักษา').click();
  await check?.();
  await hooks.onTreatmentMenu?.();
  await pick(page, tx, check);
  await role(page, 'summary').waitFor({ timeout: 15_000 });
}

test('hr_positive_early: correct path (mastectomy, diffuse microcalcifications) +100 no delay; BCS decoy -40; BCS no RT -40; CNB before US out of order -20; textbook reference only in summary', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await openList(page, { width: 1440, height: 900 });
  await shot(page, `01-list-${p}`);
  await startCase(page, `02-rules-${p}`);
  await settle(page);
  await shot(page, `03-case-${p}`);
  await playPath(page, 'tx_mastectomy_slnb_et', () => noPageRefs(page), {
    onPalpate: async () => {
      await settle(page);
      await shot(page, `04-palpation-${p}`);
    },
  });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'xp-total')).toHaveText(/XP รวม 100/);
  await expect(role(page, 'reason')).toHaveCount(0);
  await expect(page.locator('[data-role="step"]')).toHaveCount(9);
  await expect(page.locator('[data-role="step"][data-done="true"]')).toHaveCount(9);
  await expect(role(page, 'delay')).toHaveCount(0);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  await expect(role(page, 'textbook-ref')).toContainText('doi:10.1016/B978-0-443-12434-1.00077-X');
  await expect(role(page, 'extra-ref')).toContainText('NCCN Clinical Practice Guidelines in Oncology');
  await expect(role(page, 'extra-ref')).toContainText('Version 9.2026');
  await shot(page, `05-summary-${p}`);

  // Run 2: owner 2026-11-03 — diffuse microcalcifications = BCS contraindicated; the BCS decoy -> reason, -40
  await restart(page);
  await playPath(page, 'tx_bcs_slnb_rt_et');
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]40/);
  await expect(role(page, 'reason')).toContainText('ผ่าตัดสงวนเต้า (BCS)');
  await expect(role(page, 'consequence')).toContainText('มะเร็งกลับเป็นซ้ำที่เต้านมข้างเดิม');
  await expect(role(page, 'delay')).toHaveCount(0); // BCS decoy shows only the recurrence consequence (owner 2026-11-03)
  await shot(page, `06-summary-mastectomy-${p}`);

  // Run 3: BCS without radiotherapy (not_indicated) -> reason, -40
  await restart(page);
  await playPath(page, 'tx_bcs_no_rt');
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]40/);
  await expect(role(page, 'reason')).toHaveCount(1);
  // owner 2026-11-05: BCS without RT shows recurrence from BOTH the diffuse calcifications and the omitted radiotherapy
  await expect(role(page, 'consequence')).toContainText('ไม่ฉายรังสีหลัง BCS');
  await expect(role(page, 'consequence')).toContainText('หน้า 855');
  await expect(role(page, 'delay')).toHaveCount(0);
  await shot(page, `07-summary-wrong-plan-${p}`);

  // Run 3b: mastectomy + ALND (over-treatment) shows its own consequence (lymphedema/numbness/pain), not the generic lymph-node delay (owner 2026-11-05)
  await restart(page);
  await playPath(page, 'tx_mastectomy_alnd');
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]40/);
  await expect(role(page, 'consequence')).toContainText('แขนบวม (lymphedema)');
  await expect(role(page, 'delay')).toHaveCount(0);

  // Run 4: US-guided CNB BEFORE the ultrasound -> out-of-order message, -20, reason shown in the summary
  await restart(page);
  await pick(page, 'hx_mass');
  await group(page, 'ตรวจร่างกาย').click();
  for (const id of ['ex_inspection', 'ex_palpation', 'ex_nodes']) await pick(page, id);
  await group(page, 'สั่งตรวจ').click();
  await pick(page, 'od_diag_mammo');
  await pick(page, 'od_us_cnb');
  await expect(role(page, 'result')).toContainText('ลำดับขั้นตอนไม่ถูกต้อง');
  await pick(page, 'od_us');
  await group(page, 'วินิจฉัย').click();
  await pick(page, 'dx_idc_hr_pos');
  await group(page, 'รักษา').click();
  await pick(page, 'tx_mastectomy_slnb_et');
  await role(page, 'summary').waitFor({ timeout: 15_000 });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ [-−]20/);
  await expect(role(page, 'reason')).toContainText('ต้องทำ');
  // owner 2026-11-02: delay outcome for this case = lymph node metastasis
  await expect(role(page, 'delay')).toContainText('มะเร็งลุกลามไปต่อมน้ำเหลืองรักแร้ (lymph node metastasis)');
  await shot(page, `08-summary-out-of-order-${p}`);
  expect(errors).toEqual([]);
});

test('hr_positive_early on 390x844: menu never covers HUD/log; bubbles never block options; treatment labels do not overflow', async ({ page }, info) => {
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
  await playPath(page, 'tx_mastectomy_slnb_et', check, {
    onTreatmentMenu: async () => {
      await settle(page);
      const o = await page.evaluate(() => {
        const opts = document.querySelector('[data-role="options"]') as HTMLElement;
        const or = opts.getBoundingClientRect();
        const items = [...document.querySelectorAll<HTMLElement>('[data-role="option"]')].filter((e) => e.dataset.optionId?.startsWith('tx_'));
        let overflowing = 0;
        for (const e of items) {
          const r = e.getBoundingClientRect();
          if (e.scrollWidth > e.clientWidth + 1 || r.left < or.left - 0.5 || r.right > or.right + 0.5) overflowing += 1;
        }
        return { count: items.length, overflowing, optsOverflow: opts.scrollWidth > opts.clientWidth + 1 };
      });
      expect(o).toEqual({ count: 6, overflowing: 0, optsOverflow: false });
      await shot(page, `11-mobile-treatment-${p}`);
    },
  });
  await expect(role(page, 'xp-delta')).toHaveText(/XP รอบนี้ \+100/);
  await expect(role(page, 'textbook-ref')).toContainText('Sabiston Textbook of Surgery');
  // 2026-11-20: summary now lists wrong answers + numbered steps — nothing may overflow the panel sideways on a phone
  const sum = await page.evaluate(() => {
    const panel = document.querySelector('.mn-summary') as HTMLElement;
    const pr = panel.getBoundingClientRect();
    const steps = [...document.querySelectorAll<HTMLElement>('[data-role="step"]')];
    const outside = steps.filter((e) => e.getBoundingClientRect().right > pr.right + 0.5 || e.scrollWidth > e.clientWidth + 1).length;
    return { steps: steps.length, outside, panelOverflow: panel.scrollWidth > panel.clientWidth + 1 };
  });
  expect(sum).toEqual({ steps: 9, outside: 0, panelOverflow: false });
  await shot(page, `12-mobile-summary-${p}`);
  expect(errors).toEqual([]);
});
