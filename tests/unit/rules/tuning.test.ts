import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_TUNING, parseTuning } from '../../../src/rules/tuning';

describe('tuning', () => {
  it('tuningDefaultsFromJson', () => {
    const raw: unknown = JSON.parse(readFileSync('public/data/tuning.json', 'utf8'));
    expect(parseTuning(raw)).toEqual({
      xp_correct: 100,
      xp_penalty_not_indicated: 20,
      xp_penalty_missing_required: 30,
      xp_penalty_wrong_diagnosis: 40,
      xp_penalty_wrong_treatment: 40,
      xp_penalty_out_of_order: 20,
      stability_start: 100,
      stability_drop_per_delay: 25,
      xp_per_level: 300,
    });
    expect(parseTuning(raw)).toEqual(DEFAULT_TUNING);
  });

  it('emptyOrNonObjectGivesDefaults', () => {
    for (const raw of [{}, null, undefined, [], 'x', 42, true]) {
      expect(parseTuning(raw)).toEqual(DEFAULT_TUNING);
    }
  });

  it('wrongTypedKeysFallBackToDefault', () => {
    const t = parseTuning({ xp_correct: '200', stability_start: null, xp_penalty_not_indicated: true, stability_drop_per_delay: 10 });
    expect(t.xp_correct).toBe(100);
    expect(t.stability_start).toBe(100);
    expect(t.xp_penalty_not_indicated).toBe(20);
    expect(t.stability_drop_per_delay).toBe(10);
  });

  it('negativeAndNonFiniteValuesFallBackToDefault', () => {
    const t = parseTuning({ xp_correct: -5, xp_penalty_missing_required: Number.NaN, xp_penalty_wrong_diagnosis: Infinity, xp_per_level: -1 });
    expect(t.xp_correct).toBe(100);
    expect(t.xp_penalty_missing_required).toBe(30);
    expect(t.xp_penalty_wrong_diagnosis).toBe(40);
    expect(t.xp_per_level).toBe(300);
  });

  it('xpPerLevelBelowOneBecomesOne', () => {
    expect(parseTuning({ xp_per_level: 0 }).xp_per_level).toBe(1);
  });

  it('integerValuedFloatsAccepted', () => {
    expect(parseTuning(JSON.parse('{"xp_correct": 150.0}')).xp_correct).toBe(150);
  });

  it('validOverridesApplied', () => {
    const t = parseTuning({ xp_correct: 7, xp_per_level: 50 });
    expect(t.xp_correct).toBe(7);
    expect(t.xp_per_level).toBe(50);
    expect(t.stability_start).toBe(100);
  });
});
