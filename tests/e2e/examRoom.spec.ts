// E2E for the first-person 3D exam room (Task 7). Run with `npm run e2e`.
// Evidence PNGs (production/qa/evidence/scene-*.png) are written by the Chromium
// project only; WebKit screenshots go to Playwright's per-test output folder so
// the two browsers never overwrite each other's evidence.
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

async function shot(page: Page, file: string, browser: string, outputPath: (f: string) => string): Promise<void> {
  const path = browser === 'chromium' ? resolve(EVIDENCE, file) : outputPath(file);
  await page.screenshot({ path });
}

test.describe('3D exam room', () => {
  for (const gender of ['male', 'female'] as const) {
    test(`renders the ${gender} doctor view at three aspects without console errors`, async ({ page, browserName }, info) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width: ASPECTS[0].width, height: ASPECTS[0].height });
      await openScene(page, gender);
      for (const a of ASPECTS) {
        await page.setViewportSize({ width: a.width, height: a.height });
        await settle(page, a.width, a.height);
        await shot(page, `scene-${gender}-${a.name}.png`, browserName, (f) => info.outputPath(f));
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

  test('playCue(palpate_breast) reaches and showMarker places a marker', async ({ page, browserName }, info) => {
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
    await shot(page, 'scene-female-16x10-palpate_breast.png', browserName, (f) => info.outputPath(f));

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
