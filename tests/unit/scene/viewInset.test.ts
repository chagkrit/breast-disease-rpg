import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PANEL_MAX_PX, PANEL_VW, WIDE_MIN_PX, panelInsetPx } from '../../../src/scene/viewInset';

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
  it('matches the numbers in styles.css', () => {
    const css = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toContain(`@media (min-width: ${WIDE_MIN_PX}px)`);
    expect(css).toContain(`min(${PANEL_MAX_PX}px, ${Math.round(PANEL_VW * 100)}vw)`);
  });
});
