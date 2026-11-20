import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData } from '../../../src/data/caseTypes';
import { correctSteps } from '../../../src/rules/correctSteps';

function data(mutate?: (d: CaseData) => void): CaseData {
  const r = loadCase(JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8')));
  if (!r.ok || r.data === null) throw new Error(r.errors.join('; '));
  mutate?.(r.data);
  return r.data;
}
const ids = (d: CaseData) => correctSteps(d).map((o) => o.id);

describe('correctSteps', () => {
  it('listsOnlyRequiredOptionsInStageOrder', () => {
    expect(ids(data())).toEqual(['hx_1', 'ex_1', 'dx_1', 'tx_1']);
  });

  it('ordersByStageEvenWhenJsonOrderDiffers', () => {
    const d = data((x) => x.options.reverse());
    expect(ids(d)).toEqual(['hx_1', 'ex_1', 'dx_1', 'tx_1']);
  });

  it('respectsRequiresBeforeInsideAStage', () => {
    const d = data((x) => {
      x.options.push({ ...x.options[0]!, id: 'ex_2', stage: 'exam', tag: 'required' });
      const ex1 = x.options.find((o) => o.id === 'ex_1')!;
      ex1.requires_before = ['ex_2'];
    });
    const out = ids(d);
    expect(out.indexOf('ex_2')).toBeLessThan(out.indexOf('ex_1'));
  });

  it('terminatesOnCycleOrUnknownId', () => {
    const d = data((x) => {
      x.options.push({ ...x.options[0]!, id: 'ex_2', stage: 'exam', tag: 'required' });
      x.options.find((o) => o.id === 'ex_1')!.requires_before = ['ex_2'];
      x.options.find((o) => o.id === 'ex_2')!.requires_before = ['ex_1', 'nope'];
    });
    expect(ids(d).sort()).toEqual(['dx_1', 'ex_1', 'ex_2', 'hx_1', 'tx_1']);
  });
});
