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
