// Full game flow e2e (Task 9) with fictional fixture cases served via route (not real content).
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const FIXTURES = fileURLToPath(new URL('../fixtures/e2e-cases', import.meta.url));
const PENALTY = 20; // public/data/tuning.json xp_penalty_not_indicated
const GAIN = 100; // xp_correct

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

const role = (page: Page, r: string) => page.locator(`[data-role="${r}"]`);
/** Rules screen shown before every case (owner 2026-11-01): wait for it, then click the start button. */
async function confirmRules(page: Page) {
  await role(page, 'rules').waitFor();
  await page.getByRole('button', { name: 'เข้าใจแล้ว เริ่มเคส' }).click();
}
/** Condition wait before an evidence screenshot (replaces a fixed sleep). */
async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  // no finite CSS animation/transition still running (the 3D idle loop is continuous, so pixels never freeze)
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity),
  );
  // two animation frames so the WebGL canvas has presented a frame after layout settled
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
}
const shot = (page: Page, name: string) => page.screenshot({ path: resolve(EVIDENCE, `flow-${name}.png`) });

async function chooseGender(page: Page, g: 'male' | 'female') {
  await role(page, 'gender-select').waitFor();
  await page.locator(`[data-role="gender"][data-gender="${g}"]`).click();
  await role(page, 'case-list').waitFor();
}

async function startCase(page: Page, id: string) {
  await page.locator(`[data-case-id="${id}"]`).click();
  await confirmRules(page);
  await role(page, 'options').waitFor({ timeout: 40_000 });
  await expect(role(page, 'summary')).toHaveCount(0);
}

async function playFlow(page: Page, distractors: string[] = []) {
  const opt = (id: string) => page.locator(`[data-option-id="${id}"]`).click();
  const group = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const has = (id: string) => distractors.includes(id);
  await opt('hx_ok');
  if (has('hx_bad')) await opt('hx_bad');
  await group('ตรวจร่างกาย');
  await opt('ex_ok');
  if (has('ex_bad')) await opt('ex_bad');
  await group('สั่งตรวจ');
  await opt('od_ok');
  if (has('od_bad')) await opt('od_bad');
  await group('วินิจฉัย');
  await opt('dx_ok');
  await group('รักษา');
  await opt('tx_ok');
  await role(page, 'summary').waitFor({ timeout: 15_000 });
}

const xpDelta = async (page: Page) => (await role(page, 'xp-delta').textContent()) ?? '';
const xpTotal = async (page: Page) => (await role(page, 'xp-total').textContent()) ?? '';

test('full flow: gender, play, summary, XP persists, clearing storage resets', async ({ page }, info) => {
  const p = info.project.name;
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await serveFixtures(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await chooseGender(page, 'female'); // first visit asks gender (storage is empty)
  await page.evaluate(() => document.fonts.ready);
  await expect(role(page, 'doctor-title')).toHaveText('พญ.');
  await expect(role(page, 'level')).toHaveText('Lv 1');
  await expect(role(page, 'xp')).toHaveText('XP 0');
  await expect(page.locator('[data-role="case-item"]')).toHaveCount(2);
  await shot(page, `01-list-${p}`);

  // Run A: clean -> +100
  await startCase(page, 'e2e_flow');
  await settle(page);
  await shot(page, `02-case-${p}`);
  await playFlow(page);
  await expect(role(page, 'reason')).toHaveCount(0);
  expect((await xpDelta(page)).trim()).toMatch(new RegExp(`^XP รอบนี้ \\+${GAIN}$`));
  expect((await xpTotal(page)).trim()).toMatch(/^XP รวม 100$/);
  await shot(page, `03-summary-${p}`);

  // Run B: one distractor in history -> -20 (+100 forfeited by the delay), reason + page listed
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await confirmRules(page);
  await role(page, 'options').waitFor();
  await playFlow(page, ['hx_bad']);
  expect((await xpDelta(page)).trim()).toMatch(new RegExp(`^XP รอบนี้ [-−]${PENALTY}$`));
  expect((await xpTotal(page)).trim()).toMatch(/^XP รวม 80$/);
  await expect(role(page, 'reason')).toHaveCount(1);
  await expect(role(page, 'reason')).toContainText('ถามเรื่องสมมติที่ไม่เกี่ยวข้อง');
  await expect(role(page, 'reason')).toContainText('หน้า 820');
  await expect(role(page, 'delay')).toContainText('ล่าช้าเล็กน้อยตามสมมติ');
  await shot(page, `04-summary-penalty-${p}`);

  // Run C: exam + imaging(order) distractors -> -40 (each costs 20), both listed with pages
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await confirmRules(page);
  await role(page, 'options').waitFor();
  await playFlow(page, ['ex_bad', 'od_bad']);
  expect((await xpDelta(page)).trim()).toMatch(new RegExp(`^XP รอบนี้ [-−]${2 * PENALTY}$`));
  expect((await xpTotal(page)).trim()).toMatch(/^XP รวม 40$/);
  await expect(role(page, 'reason')).toHaveCount(2);
  await expect(role(page, 'reason').nth(0)).toContainText('หน้า 831');
  await expect(role(page, 'reason').nth(1)).toContainText('หน้า 836');

  // Run D: all three -> -60 each reason listed (total clamps at 0)
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await confirmRules(page);
  await role(page, 'options').waitFor();
  await playFlow(page, ['hx_bad', 'ex_bad', 'od_bad']);
  expect((await xpDelta(page)).trim()).toMatch(new RegExp(`^XP รอบนี้ [-−]${3 * PENALTY}$`));
  expect((await xpTotal(page)).trim()).toMatch(/^XP รวม 0$/);
  await expect(role(page, 'reason')).toHaveCount(3);

  // Run E: clean again -> total 100
  await page.getByRole('button', { name: 'เล่นเคสนี้ซ้ำ' }).click();
  await confirmRules(page);
  await role(page, 'options').waitFor();
  await playFlow(page);
  expect((await xpTotal(page)).trim()).toMatch(/^XP รวม 100$/);

  await page.getByRole('button', { name: 'เคสถัดไป' }).click();
  await role(page, 'case-list').waitFor();
  await expect(role(page, 'xp')).toHaveText('XP 100');
  await expect(page.locator('[data-case-id="e2e_flow"]')).toContainText('✓');
  await expect(page.locator('[data-case-id="e2e_many"]')).not.toContainText('✓');
  await shot(page, `05-list-after-${p}`);

  await page.reload(); // XP and gender survive a reload
  await role(page, 'case-list').waitFor();
  await expect(role(page, 'xp')).toHaveText('XP 100');
  await expect(role(page, 'doctor-title')).toHaveText('พญ.');

  await page.evaluate(() => localStorage.clear());
  await page.reload(); // back to level 1 and asks gender again
  await expect(role(page, 'gender-select')).toBeVisible();
  await chooseGender(page, 'male');
  await expect(role(page, 'level')).toHaveText('Lv 1');
  await expect(role(page, 'xp')).toHaveText('XP 0');
  await expect(role(page, 'doctor-title')).toHaveText('นพ.');
  expect(errors).toEqual([]);
});

test('empty case list shows the friendly Thai state', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  // independent of the real index.json (it will gain cases): force an empty index
  await page.route('**/data/cases/index.json', (route) => route.fulfill({ contentType: 'application/json', body: '[]' }));
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await chooseGender(page, 'male');
  await expect(role(page, 'empty')).toContainText('ยังไม่มีเคส');
  await shot(page, `06-empty-${info.project.name}`);
});

test('mobile 390x844: menu never covers HUD/log button; bubbles never cover or block options', async ({ page }, info) => {
  await serveFixtures(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await chooseGender(page, 'female');
  await shot(page, `07-mobile-list-${info.project.name}`);
  await startCase(page, 'e2e_many');
  await page.evaluate(() => document.fonts.ready);

  const check = async (label: string) => {
    // layout at rest: the menu-height observer (log button position) settles within two frames
    await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
    const r = await page.evaluate(() => {
      const rect = (e: Element) => e.getBoundingClientRect();
      const hud = rect(document.querySelector('.cs-hud') as Element);
      const logBtn = rect(document.querySelector('[data-role="log-button"]') as Element);
      const bottom = rect(document.querySelector('.cs-bottom') as Element);
      const opts = document.querySelector('[data-role="options"]') as HTMLElement;
      const optsRect = rect(opts);
      const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const bubbles = [...document.querySelectorAll('[data-role="bubble-patient"], [data-role="bubble-doctor"]')].map(rect);
      const btns = [...document.querySelectorAll<HTMLElement>('[data-role="option"], [data-role="group"]')];
      let covered = 0;
      let blocked = 0;
      let visible = 0;
      for (const b of btns) {
        const br = rect(b);
        // visible part = clipped to the scrolling options container for options
        const isOpt = b.dataset.role === 'option';
        const top = isOpt ? Math.max(br.top, optsRect.top) : br.top;
        const bottomY = isOpt ? Math.min(br.bottom, optsRect.bottom) : br.bottom;
        if (bottomY - top < 8) continue; // scrolled out of view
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
        bottomTop: bottom.top,
      };
    });
    expect(r, label).toMatchObject({ belowHud: true, belowLog: true, inViewport: true, covered: 0, blocked: 0 });
    expect(r.visible, label).toBeGreaterThan(3);
  };

  await check('initial');
  await shot(page, `08-mobile-case-initial-${info.project.name}`);
  for (let i = 0; i < 6; i++) {
    await page.locator(`[data-option-id="hx_${i}"]`).scrollIntoViewIfNeeded();
    await page.locator(`[data-option-id="hx_${i}"]`).click();
    await check(`after history ${i}`);
  }
  await shot(page, `09-mobile-case-history-bubbles-${info.project.name}`);
  await page.getByRole('button', { name: 'ตรวจร่างกาย' }).click();
  await check('exam group');
  await page.getByRole('button', { name: 'สั่งตรวจ' }).click();
  await check('order group');
  await shot(page, `10-mobile-case-order-${info.project.name}`);
  await page.getByRole('button', { name: 'ประวัติบทสนทนา' }).click();
  await shot(page, `11-mobile-case-log-${info.project.name}`);
});

test('save-failed warning sits at the bottom and never overlaps the case HUD, log button or options', async ({ page }, info) => {
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    await page.addInitScript(() => {
      const orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === 'breast-rpg.probe') return orig.call(this, k, v); // probe passes, real saves fail (quota)
        throw new Error('quota');
      };
    });
    await serveFixtures(page);
    await page.setViewportSize(vp);
    await page.goto('/');
    await chooseGender(page, 'female'); // saveGender fails -> warning
    await role(page, 'save-warning').waitFor();
    await startCase(page, 'e2e_many');
    await settle(page);
    const r = await page.evaluate(() => {
      const rect = (q: string) => (document.querySelector(q) as Element).getBoundingClientRect();
      const w = rect('[data-role="save-warning"]');
      const hits = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      const targets = ['.cs-hud', '[data-role="log-button"]', '[data-role="options"]', '.cs-result'];
      return { warnBottom: w.bottom, vh: window.innerHeight, overlaps: targets.filter((t) => hits(w, rect(t))) };
    });
    expect(r.overlaps, `${vp.width}x${vp.height}`).toEqual([]);
    expect(r.warnBottom).toBeLessThanOrEqual(r.vh + 0.5);
    await shot(page, `12-save-warning-${vp.width}-${info.project.name}`);
    await page.reload();
    await page.evaluate(() => localStorage.clear()).catch(() => {});
  }
});
