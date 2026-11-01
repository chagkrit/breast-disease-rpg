import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PANEL_MAX_PX, PANEL_VW, PANEL_WIDTH_CSS, PANEL_WIDTH_VAR, WIDE_MIN_PX, panelInsetPx } from '../../../src/scene/viewInset';

describe('panelInsetPx', () => {
  it('is 0 below the wide breakpoint (bottom layout)', () => {
    expect(panelInsetPx(390)).toBe(0);
    expect(panelInsetPx(899)).toBe(0);
    expect(panelInsetPx(Number.NaN)).toBe(0);
  });
  it('is 38vw on mid widths and capped at 440px', () => {
    expect(panelInsetPx(900)).toBeCloseTo(342);
    expect(panelInsetPx(1024)).toBeCloseTo(389.12);
    expect(panelInsetPx(1280)).toBe(440);
    expect(panelInsetPx(1440)).toBe(440);
  });
  it('CSS gets the width from one custom property and repeats only the 900px breakpoint', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toContain(`@media (min-width: ${WIDE_MIN_PX}px)`);
    expect(css).not.toContain(`${PANEL_MAX_PX}px`);
    expect(css.match(new RegExp(`var\\(${PANEL_WIDTH_VAR}\\)`, 'g'))?.length).toBeGreaterThanOrEqual(4);
    expect(PANEL_WIDTH_CSS).toBe(`min(${PANEL_MAX_PX}px, ${PANEL_VW * 100}vw)`);
    const src = readFileSync('src/ui/caseScreen.ts', 'utf8');
    expect(src).toContain('PANEL_WIDTH_VAR, PANEL_WIDTH_CSS');
  });
});

import {
  BOTTOM_INSET_MAX_FRAC,
  PHONE_MENU_MAX_CSS,
  PHONE_MENU_MAX_VAR,
  PHONE_MENU_MAX_DVH_CSS,
  PHONE_MENU_MAX_DVH_VAR,
  PHONE_OPTS_MAX_DVH_VAR,
  PHONE_OPTS_MAX_CSS,
  PHONE_OPTS_MAX_VAR,
  bottomInsetPx,
  widenFovForBottomInset,
} from '../../../src/scene/viewInset';

describe('bottomInsetPx (phones)', () => {
  it('is the measured menu height on narrow screens', () => {
    expect(bottomInsetPx(300, 390, 844)).toBe(300);
    expect(bottomInsetPx(0, 390, 844)).toBe(0);
  });
  it('is capped at 60% of the height', () => {
    expect(bottomInsetPx(700, 390, 844)).toBeCloseTo(844 * BOTTOM_INSET_MAX_FRAC);
  });
  it('is 0 on wide screens and for bad input', () => {
    expect(bottomInsetPx(300, 900, 800)).toBe(0);
    expect(bottomInsetPx(Number.NaN, 390, 844)).toBe(0);
    expect(bottomInsetPx(300, 390, 0)).toBe(0);
    expect(bottomInsetPx(-5, 390, 844)).toBe(0);
  });
});

describe('widenFovForBottomInset', () => {
  it('keeps the fov without an inset', () => {
    expect(widenFovForBottomInset(60, 0, 800)).toBe(60);
    expect(widenFovForBottomInset(60, 900, 800)).toBe(60);
  });
  it('widens in tan-space by h/(h-inset)', () => {
    const out = widenFovForBottomInset(60, 400, 800); // k = 2
    expect(Math.tan((out * Math.PI) / 360)).toBeCloseTo(2 * Math.tan(Math.PI / 6));
  });
  it('the free area above the inset shows what the full canvas showed before', () => {
    const h = 844, m = 300, fov = 55;
    const t0 = Math.tan((fov * Math.PI) / 360);
    const t1 = Math.tan((widenFovForBottomInset(fov, m, h) * Math.PI) / 360);
    // view offset dy = m/2 moves the principal point up: visible NDC height = (h-m)/h of the new frustum
    expect(t1 * ((h - m) / h)).toBeCloseTo(t0);
  });
});

describe('phone menu caps share one source', () => {
  it('CSS reads the caps from custom properties, not literals', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toContain(`var(${PHONE_MENU_MAX_VAR}`);
    expect(css).toContain(`var(${PHONE_OPTS_MAX_VAR}`);
    expect(css).toContain(`var(${PHONE_MENU_MAX_DVH_VAR})`);
    expect(css).toContain(`var(${PHONE_OPTS_MAX_DVH_VAR})`);
    expect(css).not.toContain(PHONE_MENU_MAX_DVH_CSS);
    expect(css).toContain('env(safe-area-inset-bottom');
    expect(css).not.toContain(PHONE_MENU_MAX_CSS);
    expect(css).not.toContain(PHONE_OPTS_MAX_CSS);
    expect(css).toContain(`@media (max-width: ${WIDE_MIN_PX - 1}px)`);
    const src = readFileSync('src/ui/caseScreen.ts', 'utf8');
    expect(src).toContain('PHONE_MENU_MAX_VAR, PHONE_MENU_MAX_CSS');
    expect(src).toContain('PHONE_OPTS_MAX_VAR, PHONE_OPTS_MAX_CSS');
  });
});

describe('phone viewport meta', () => {
  it('index.html uses viewport-fit=cover so safe-area insets work', () => {
    expect(readFileSync('index.html', 'utf8')).toContain('viewport-fit=cover');
  });
});
describe('collapsed menu CSS', () => {
  it('hides only tabs and options, never bubbles/result', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toContain('.cs-bottom.cs-collapsed > .cs-groups, .cs-bottom.cs-collapsed > .cs-opts');
    expect(css).not.toContain(':not(.cs-menu-toggle)');
  });
});
