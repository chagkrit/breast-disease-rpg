import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';

const load = (id: string) => loadCase(JSON.parse(readFileSync(`tests/fixtures/e2e-cases/${id}.json`, 'utf8')));

describe('e2e fixture cases', () => {
  it('indexListsLoadableCases', () => {
    const ids = JSON.parse(readFileSync('tests/fixtures/e2e-cases/index.json', 'utf8')) as string[];
    expect(ids).toEqual(['e2e_flow', 'e2e_many']);
    for (const id of ids) {
      const r = load(id);
      expect(r.ok, r.errors.join('\n')).toBe(true);
    }
  });

  it('flowCaseHasNotIndicatedDistractorInHistoryExamAndImaging', () => {
    const d = load('e2e_flow').data;
    for (const [stage, cue] of [['history', null], ['exam', null], ['order', 'imaging']] as const) {
      const bad = d?.options.filter((o) => o.stage === stage && o.tag === 'not_indicated' && (cue === null || o.scene_cue === cue));
      expect(bad?.length, stage).toBeGreaterThanOrEqual(1);
    }
  });

  it('manyCaseHasEighteenOptionsAndAtLeastFiveLongHistoryOnes', () => {
    const d = load('e2e_many').data;
    expect(d?.options).toHaveLength(18);
    expect(d?.options.filter((o) => o.stage === 'history' && o.label_th.length >= 50).length).toBeGreaterThanOrEqual(5);
  });
});
