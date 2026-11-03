import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import { SCENE_CUES, STAGES, TAGS, TEAMMATES } from '../../../src/data/caseTypes';

const FIX = 'tests/fixtures/';
const CID = 'case_fixture_01';

type Obj = Record<string, any>; // test-only helper for mutating raw JSON

function valid(): Obj {
  return JSON.parse(readFileSync(FIX + 'case_valid.json', 'utf8')) as Obj;
}
function hasError(errors: string[], a: string, b: string): boolean {
  return errors.some((e) => e.includes(a) && e.includes(b));
}

describe('loadCase (ported from test_case_loader.gd)', () => {
  it('validCaseLoads', () => {
    const r = loadCase(valid());
    expect(r.ok).toBe(true);
    expect(r.errors).toEqual([]);
    const d = r.data!;
    expect(d.options.length).toBeGreaterThan(0);
    expect(d.id).toBe('case_fixture_01');
    expect(d.options[0]!.source_page).toBe(819);
    expect(d.options[2]!.stage).toBe('order');
    expect(d.options[2]!.teammate).toBe('radiologist');
    expect(d.delay_outcomes.length).toBe(2);
    expect(d.summary_points.length).toBe(1);
  });

  it('missingSourcePageIsRejected', () => {
    const raw = JSON.parse(readFileSync(FIX + 'case_missing_page.json', 'utf8'));
    const r = loadCase(raw);
    expect(r.ok).toBe(false);
    expect(r.data).toBeNull();
    expect(hasError(r.errors, CID, 'source_page')).toBe(true);
  });

  it('pageOutside819_865IsRejected', () => {
    const cases: Array<[number, boolean]> = [[818, false], [819, true], [865, true], [866, false]];
    for (const [page, ok] of cases) {
      const d = valid();
      d.options[0].source_page = page;
      const r = loadCase(d);
      expect(r.ok, `page ${page}`).toBe(ok);
      if (!ok) expect(hasError(r.errors, CID, 'source_page')).toBe(true);
    }
  });

  it('nonIntegerPageIsRejected', () => {
    let d = valid();
    d.options[0].source_page = '830';
    expect(loadCase(d).ok).toBe(false);
    d = valid();
    d.options[0].source_page = 830.5;
    expect(loadCase(d).ok).toBe(false);
    d = valid();
    d.options[0].source_page = 830.0; // integral float is a plain number in JS
    expect(loadCase(d).ok).toBe(true);
  });

  it('unknownTagIsRejected', () => {
    const d = valid();
    d.options[0].tag = 'maybe';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'tag')).toBe(true);
  });

  it('unknownStageIsRejected', () => {
    const d = valid();
    d.options[0].stage = 'surgery';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'stage')).toBe(true);
  });

  it('correctIdsMustReferenceOptions', () => {
    let d = valid();
    d.correct_diagnosis_id = 'nope';
    let r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'correct_diagnosis_id')).toBe(true);
    d = valid();
    d.correct_diagnosis_id = 'tx_1';
    r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'correct_diagnosis_id')).toBe(true);
    d = valid();
    d.correct_treatment_id = 'dx_1';
    r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'correct_treatment_id')).toBe(true);
  });

  it('delayAndSummaryPagesAreEnforced', () => {
    const d = valid();
    d.delay_outcomes[0].source_page = 100;
    delete d.summary_points[0].source_page;
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'delay_outcomes')).toBe(true);
    expect(hasError(r.errors, CID, 'summary_points')).toBe(true);
  });

  it('allErrorsAreAccumulated', () => {
    const d = valid();
    d.options[0].source_page = 1;
    d.options[1].tag = 'bad';
    d.correct_treatment_id = 'zzz';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(r.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('emptyDelayOutcomesLoads', () => {
    const d = valid();
    d.delay_outcomes = [];
    const r = loadCase(d);
    expect(r.ok).toBe(true);
    expect(r.data!.delay_outcomes.length).toBe(0);
  });

  it('missingDelayOutcomesLoads', () => {
    const d = valid();
    delete d.delay_outcomes;
    const r = loadCase(d);
    expect(r.ok).toBe(true);
    expect(r.data!.delay_outcomes.length).toBe(0);
  });

  it('nonArrayDelayOutcomesIsRejected', () => {
    const d = valid();
    d.delay_outcomes = 'none';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'delay_outcomes')).toBe(true);
  });

  it('emptySummaryPointsStillRejected', () => {
    const d = valid();
    d.summary_points = [];
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'summary_points')).toBe(true);
  });

  it('duplicateOptionIdIsRejected', () => {
    const d = valid();
    d.options[1].id = 'hx_1';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'duplicate')).toBe(true);
  });

  it('emptyLabelAndResultAreRejected', () => {
    const d = valid();
    d.options[0].label_th = '';
    d.options[0].result_th = '';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'label_th')).toBe(true);
    expect(hasError(r.errors, CID, 'result_th')).toBe(true);
  });

  it('unknownTeammateIsRejected', () => {
    const d = valid();
    d.options[0].teammate = 'surgeon';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'teammate')).toBe(true);
  });
});

describe('loadCase (new rules and robustness)', () => {
  it('missingFileEquivalent: error format starts with [case_id]', () => {
    const d = valid();
    d.options[0].tag = 'bad';
    const r = loadCase(d);
    expect(r.errors.every((e) => e.startsWith(`[${CID}] `))).toBe(true);
  });

  it('missingSceneCueDefaultsToNone', () => {
    const r = loadCase(valid());
    expect(r.ok).toBe(true);
    for (const o of r.data!.options) expect(o.scene_cue).toBe('none');
  });

  it('validSceneCueIsKept', () => {
    const d = valid();
    d.options[0].scene_cue = 'talk';
    d.options[1].scene_cue = 'palpate_axilla';
    const r = loadCase(d);
    expect(r.ok).toBe(true);
    expect(r.data!.options[0]!.scene_cue).toBe('talk');
    expect(r.data!.options[1]!.scene_cue).toBe('palpate_axilla');
  });

  it('unknownSceneCueIsRejected', () => {
    const d = valid();
    d.options[0].scene_cue = 'dance';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'scene_cue')).toBe(true);
    const d2 = valid();
    d2.options[0].scene_cue = 5;
    expect(loadCase(d2).ok).toBe(false);
  });

  it('correctTreatmentTaggedNotIndicatedIsRejected', () => {
    const d = valid();
    d.options[4].tag = 'not_indicated';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'correct_treatment_id')).toBe(true);
    expect(hasError(r.errors, CID, 'not_indicated')).toBe(true);
  });

  it('correctDiagnosisTaggedNotIndicatedIsRejected', () => {
    const d = valid();
    d.options[3].tag = 'not_indicated';
    const r = loadCase(d);
    expect(r.ok).toBe(false);
    expect(hasError(r.errors, CID, 'correct_diagnosis_id')).toBe(true);
    expect(hasError(r.errors, CID, 'not_indicated')).toBe(true);
  });

  it('exportsAllowedValueTuples', () => {
    expect(STAGES).toEqual(['history', 'exam', 'order', 'diagnosis', 'treatment']);
    expect(TAGS).toEqual(['required', 'acceptable', 'not_indicated']);
    expect(TEAMMATES).toEqual(['', 'radiologist', 'pathologist']);
    expect(SCENE_CUES).toEqual(['talk', 'inspect', 'palpate_breast', 'palpate_axilla', 'imaging', 'biopsy', 'none']);
  });

  it('neverThrowsOnAnyInput', () => {
    const inputs: unknown[] = [
      null,
      undefined,
      42,
      'str',
      true,
      [],
      [1, 2],
      {},
      { id: 7, options: 'x', action_budget: {}, delay_outcomes: 5, summary_points: [null, 3, []] },
      { id: 'x', options: [null, 1, 'a', [], { id: 3, stage: {}, tag: [], teammate: 9, source_page: null }] },
      { id: 'x', options: [], correct_diagnosis_id: 4, correct_treatment_id: null },
    ];
    for (const raw of inputs) {
      const r = loadCase(raw);
      expect(r.ok).toBe(false);
      expect(r.data).toBeNull();
      expect(r.errors.length).toBeGreaterThan(0);
    }
  });
});

describe('extra_references', () => {
  const base = () => JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8'));
  it('accepts an array of strings and rejects anything else', () => {
    const ok = base();
    ok.extra_references = ['ref A'];
    expect(loadCase(ok).data?.extra_references).toEqual(['ref A']);
    expect(loadCase(base()).data?.extra_references).toBeUndefined();
    const bad = base();
    bad.extra_references = 'ref A';
    expect(loadCase(bad).errors.join(' ')).toContain('extra_references: must be an array');
  });
});

describe('option consequence', () => {
  const base = () => JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8'));
  it('accepts a valid consequence and rejects a malformed one', () => {
    const ok = base();
    ok.options[1].consequence = { text_th: 'ผลเสีย', source_page: 845 };
    const r = loadCase(ok);
    expect(r.ok).toBe(true);
    expect(r.data?.options[1]?.consequence).toEqual({ text_th: 'ผลเสีย', source_page: 845 });
    const notObj = base();
    notObj.options[1].consequence = 'x';
    expect(loadCase(notObj).errors.join(' ')).toContain('consequence: must be an object');
    const noPage = base();
    noPage.options[1].consequence = { text_th: 'ผลเสีย' };
    expect(loadCase(noPage).ok).toBe(false);
  });
});

describe('requires_before', () => {
  const base = () => JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8'));
  it('accepts a valid prerequisite and rejects unknown / self / non-array', () => {
    const ok = base();
    ok.options[1].requires_before = [ok.options[0].id];
    expect(loadCase(ok).ok).toBe(true);
    const unknown = base();
    unknown.options[1].requires_before = ['nope'];
    expect(loadCase(unknown).errors.join(' ')).toContain("'nope' does not reference any option");
    const self = base();
    self.options[1].requires_before = [self.options[1].id];
    expect(loadCase(self).errors.join(' ')).toContain('cannot require itself');
    const bad = base();
    bad.options[1].requires_before = 'hx_1';
    expect(loadCase(bad).errors.join(' ')).toContain('requires_before: must be an array');
  });
});
