// E2E for the first-person 3D exam room (Task 7). Run with `npm run e2e`.
// Evidence PNGs: production/qa/evidence/scene-<browser>-<gender>-<aspect>[-<cue>].png.
// Rest framing is written by every browser project; the per-cue gallery by
// Chromium only (WebKit runs the same cues but keeps its shots in test-results/).
import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const EVIDENCE = fileURLToPath(new URL('../../production/qa/evidence', import.meta.url));
const ASPECTS = [
  { name: '16x10', width: 1280, height: 800 },
  { name: '4x3', width: 1024, height: 768 },
  { name: '9x16', width: 390, height: 844 },
] as const;

type Debug = { framesRendered: number; renderedSize: string; markers: number; gender: string };

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

async function openScene(page: Page, gender: 'male' | 'female'): Promise<void> {
  await page.goto(`/scene-test.html?gender=${gender}`);
  await page.waitForFunction(() => window.__room && window.__room.state !== 'loading', null, { timeout: 30_000 });
  expect(await page.evaluate(() => window.__room.state)).toBe('ready');
}

/** Wait until at least two frames were rendered at the current viewport size. */
async function settle(page: Page, width: number, height: number): Promise<void> {
  const size = `${width}x${height}`;
  const start = await page.evaluate(() => (window.__room.room as unknown as { debugInfo(): Debug }).debugInfo().framesRendered);
  await page.waitForFunction(
    ([s, n]) => {
      const d = (window.__room.room as unknown as { debugInfo(): Debug }).debugInfo();
      return d.renderedSize === s && d.framesRendered >= (n as number) + 2;
    },
    [size, start] as const,
  );
}

async function shot(page: Page, file: string): Promise<void> {
  await page.screenshot({ path: resolve(EVIDENCE, file) });
}

const CUE_SHOTS = [
  { cue: 'talk', side: 'R', label: 'talk' },
  { cue: 'inspect', side: 'R', label: 'inspect' },
  { cue: 'palpate_breast', side: 'L', label: 'palpate_breast-L' },
  { cue: 'palpate_breast', side: 'R', label: 'palpate_breast-R' },
  { cue: 'palpate_axilla', side: 'L', label: 'palpate_axilla-L' },
  { cue: 'palpate_axilla', side: 'R', label: 'palpate_axilla-R' },
  { cue: 'imaging', side: 'R', label: 'imaging' },
  { cue: 'biopsy', side: 'R', label: 'biopsy' },
] as const;

test.describe('3D exam room', () => {
  for (const gender of ['male', 'female'] as const) {
    test(`renders the ${gender} doctor view at three aspects without console errors`, async ({ page, browserName }) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width: ASPECTS[0].width, height: ASPECTS[0].height });
      await openScene(page, gender);
      for (const a of ASPECTS) {
        await page.setViewportSize({ width: a.width, height: a.height });
        await settle(page, a.width, a.height);
        await shot(page, `scene-${browserName}-${gender}-${a.name}.png`);
        // Breast anchors must project inside the view, above the bottom band.
        const band = -1 + 2 * 0.19;
        for (const n of ['Cue_Talk', 'Cue_Breast_L', 'Cue_Breast_R']) {
          const p = await page.evaluate(
            (name) => (window.__room.room as unknown as { debugProject(n: string): number[] }).debugProject(name),
            n,
          );
          expect(p, n).not.toBeNull();
          expect(Math.abs(p![0]!), `${n} x @${a.name}`).toBeLessThan(0.9);
          expect(p![1]!, `${n} y @${a.name}`).toBeGreaterThan(band);
          expect(p![1]!, `${n} y @${a.name}`).toBeLessThan(0.95);
        }
      }
      expect(errors).toEqual([]);
    });
  }

  test('playCue(palpate_breast) reaches and showMarker places a marker', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await openScene(page, 'female');
    const t0 = Date.now();
    await page.evaluate(async () => {
      const r = window.__room.room!;
      r.showMarker('palpate_breast');
      await r.playCue('palpate_breast');
    });
    expect(Date.now() - t0).toBeLessThan(3000);
    await settle(page, 1280, 800);
    const d = await page.evaluate(() => (window.__room.room as unknown as { debugInfo(): Debug }).debugInfo());
    expect(d.markers).toBe(1);

    // Cut-over: a second cue started mid-animation still resolves both promises.
    const both = await page.evaluate(async () => {
      const r = window.__room.room!;
      const a = r.playCue('imaging');
      const b = r.playCue('talk');
      await Promise.all([a, b]);
      r.clearMarkers();
      return (r as unknown as { debugInfo(): Debug }).debugInfo().markers;
    });
    expect(both).toBe(0);

    // Calls after dispose are no-ops.
    await page.evaluate(async () => {
      const r = window.__room.room!;
      r.dispose();
      r.showMarker('inspect');
      r.clearMarkers();
      r.setPatientLook({ gownColor: '#ff0000', hairColor: '#000', skinColor: '#fff' });
      await r.setDoctorGender('male');
      await r.playCue('palpate_axilla', 'L');
      r.dispose();
    });
    expect(errors).toEqual([]);
  });

  test('every cue animates with its marker (evidence gallery)', async ({ page, browserName }, info) => {
    const errors = watchErrors(page);
    const out = (f: string): string => (browserName === 'chromium' ? resolve(EVIDENCE, f) : info.outputPath(f));
    await page.setViewportSize({ width: 1280, height: 800 });
    await openScene(page, 'female');
    for (const c of CUE_SHOTS) {
      if (c.cue === 'talk') {
        // Capture mid-nod, then let it finish.
        await page.evaluate(() => {
          const r = window.__room.room!;
          r.clearMarkers();
          r.showMarker('talk');
          window.__cue = r.playCue('talk');
        });
        await page.waitForTimeout(300);
        await page.screenshot({ path: out(`scene-${browserName}-female-16x10-${c.label}.png`) });
        await page.evaluate(() => window.__cue);
        continue;
      }
      await page.evaluate(
        async ([cue, side]) => {
          const r = window.__room.room!;
          r.clearMarkers();
          r.showMarker(cue, side);
          await r.playCue(cue, side);
        },
        [c.cue, c.side] as const,
      );
      await settle(page, 1280, 800);
      await page.screenshot({ path: out(`scene-${browserName}-female-16x10-${c.label}.png`) });
    }
    // palpate_breast R at the other two aspects.
    for (const a of ASPECTS.slice(1)) {
      await page.setViewportSize({ width: a.width, height: a.height });
      await page.evaluate(async () => {
        const r = window.__room.room!;
        r.clearMarkers();
        await r.playCue('none');
        r.showMarker('palpate_breast', 'R');
        await r.playCue('palpate_breast', 'R');
      });
      await settle(page, a.width, a.height);
      await page.screenshot({ path: out(`scene-${browserName}-female-${a.name}-palpate_breast-R.png`) });
    }
    // The marker stays after the hand returns.
    const left = await page.evaluate(async () => {
      const r = window.__room.room!;
      await r.playCue('none');
      return (r as unknown as { debugInfo(): Debug }).debugInfo().markers;
    });
    expect(left).toBe(1);
    expect(errors).toEqual([]);
  });

  test('createExamRoom returns null without throwing when the GLBs cannot load', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    const warnings: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'warning' && m.text().includes('[examRoom]')) warnings.push(m.text());
    });
    await page.route('**/*.glb', (route) => route.abort());
    await page.goto('/scene-test.html');
    await page.waitForFunction(() => window.__room && window.__room.state !== 'loading', null, { timeout: 30_000 });
    expect(await page.evaluate(() => window.__room.state)).toBe('null');
    expect(await page.evaluate(() => window.__room.room)).toBeNull();
    expect(pageErrors).toEqual([]);
    expect(warnings.length).toBeGreaterThan(0);
  });
});
