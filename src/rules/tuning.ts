// Game-balance numbers (creator's choice, adjustable in public/data/tuning.json).

export interface Tuning {
  xp_correct: number;
  xp_penalty_not_indicated: number;
  xp_penalty_missing_required: number;
  xp_penalty_wrong_diagnosis: number;
  xp_penalty_wrong_treatment: number;
  xp_penalty_out_of_order: number;
  stability_start: number;
  stability_drop_per_delay: number;
  xp_per_level: number;
}

export const DEFAULT_TUNING: Tuning = Object.freeze({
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

const FIELDS = Object.keys(DEFAULT_TUNING) as (keyof Tuning)[];

/**
 * Never throws. A missing, wrong-typed, negative, fractional or non-finite value keeps its default.
 * Integer-valued floats (100.0 parses to 100) are accepted. xp_per_level below 1 becomes 1.
 */
export function parseTuning(raw: unknown): Tuning {
  const t: Tuning = { ...DEFAULT_TUNING };
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return t;
  const obj = raw as Record<string, unknown>;
  for (const f of FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(obj, f)) continue;
    const v = obj[f];
    if (typeof v === 'number' && Number.isInteger(v) && v >= 0) t[f] = v;
  }
  if (t.xp_per_level < 1) t.xp_per_level = 1;
  return t;
}
