import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData, Tag } from '../../../src/data/caseTypes';
import { CaseSession, BUDGET_OUT_REASON_PREFIX_TH, MISSED_REASON_TH } from '../../../src/rules/caseSession';
import { DEFAULT_TUNING, type Tuning } from '../../../src/rules/tuning';

const CASE_PATH = 'tests/fixtures/case_session.json';
const FULL = ['hx_1', 'ex_1', 'dx_1', 'tx_1'];

function data(mutate?: (d: CaseData) => void): CaseData {
  const r = loadCase(JSON.parse(readFileSync(CASE_PATH, 'utf8')));
  if (!r.ok || r.data === null) throw new Error(`fixture failed to load: ${r.errors.join('; ')}`);
  mutate?.(r.data);
  return r.data;
}

function session(mutate?: (d: CaseData) => void, tuning: Tuning = DEFAULT_TUNING): CaseSession {
  return new CaseSession(data(mutate), tuning);
}

function run(s: CaseSession, ids: string[]): void {
  for (const id of ids) s.choose(id);
}

function retag(id: string, tag: Tag): (d: CaseData) => void {
  return (d) => {
    for (const o of d.options) if (o.id === id) o.tag = tag;
  };
}

describe('CaseSession', () => {
  it('perfectRunGivesXpCorrectAndZeroDelay', () => {
    const s = session();
    run(s, FULL);
    expect(s.isFinished()).toBe(true);
    const o = s.outcome();
    expect(o.diagnosis_correct).toBe(true);
    expect(o.treatment_correct).toBe(true);
    expect(o.xp_delta).toBe(100);
    expect(o.delay_steps).toBe(0);
    expect(o.stability).toBe(100);
    expect(o.delay_text_th).toBe('');
    expect(o.reasons).toEqual([]);
  });

  it('notIndicatedOptionPenalizesXpAndDelays', () => {
    const s = session();
    const r = s.choose('od_bad');
    expect(r.penalized).toBe(true);
    run(s, FULL);
    const o = s.outcome();
    expect(o.xp_delta).toBe(-20);
    expect(o.delay_steps).toBe(1);
    expect(o.stability).toBe(75);
    expect(o.delay_text_th).toBe('ล่าช้าเล็กน้อย');
    expect(o.reasons).toHaveLength(1);
    expect(o.reasons[0]?.source_page).toBe(840);
    expect(o.reasons[0]?.text_th).toBe('สั่งตรวจที่ไม่จำเป็น');
  });

  it('acceptableOptionNeverPenalized', () => {
    const s = session();
    run(s, ['hx_1', 'ex_1']); // in stage order (out-of-order steps cost XP since 2026-11-01)
    expect(s.choose('od_ok').penalized).toBe(false);
    run(s, FULL);
    const o = s.outcome();
    expect(o.delay_steps).toBe(0);
    expect(o.xp_delta).toBe(100);
    expect(o.reasons).toEqual([]);
  });

  it('optionNotInTextbookIsNeverPenalized', () => {
    // A choice the textbook does not list is authored as `acceptable`: no XP cost, no delay.
    const s = session(retag('od_bad', 'acceptable'));
    run(s, ['hx_1', 'ex_1']);
    expect(s.choose('od_bad').penalized).toBe(false);
    run(s, FULL);
    const o = s.outcome();
    expect(o.xp_delta).toBe(100);
    expect(o.delay_steps).toBe(0);
    expect(o.stability).toBe(100);
  });

  it('budgetExhaustedBeforeTreatmentEndsCaseAsDelay', () => {
    const s = session((d) => { d.action_budget = 3; });
    run(s, ['hx_1', 'ex_1', 'od_ok']);
    expect(s.isFinished()).toBe(true);
    expect(s.remainingBudget()).toBe(0);
    const o = s.outcome();
    expect(o.treatment_correct).toBe(false);
    expect(o.delay_steps).toBeGreaterThanOrEqual(1);
    expect(o.delay_text_th).not.toBe('');
    expect(o.delay_steps).toBe(1);
    expect(o.xp_delta).toBe(0);
  });

  it('budgetExhaustedAppliesMissingRequiredPenalties', () => {
    const s = session((d) => { d.action_budget = 2; });
    run(s, ['od_ok', 'dx_1']);
    expect(s.isFinished()).toBe(true);
    const o = s.outcome();
    // 2 out-of-order stages (order, diagnosis entered before hx_1/ex_1) + 2 missing required (hx_1, ex_1) + 1 for no treatment
    expect(o.delay_steps).toBe(5);
    expect(o.xp_delta).toBe(-100);
    expect(o.diagnosis_correct).toBe(true);
    expect(o.delay_text_th).toBe('ล่าช้ามาก');
  });

  it('missingRequiredPenalizedAtFinish', () => {
    const s = session();
    run(s, ['hx_1', 'dx_1', 'tx_1']);
    const o = s.outcome();
    // ex_1 skipped: diagnosis and treatment stages each entered out of order (-20 x2) + missing required (-30)
    expect(o.delay_steps).toBe(3);
    expect(o.xp_delta).toBe(-70);
    expect(o.stability).toBe(25);
    expect(o.reasons).toHaveLength(3);
    expect(o.reasons[2]?.source_page).toBe(830);
    expect(o.reasons[2]?.text_th).toBe('ตรวจร่างกายสมมติ');
    expect(o.reasons[0]?.text_th).toContain('ทำผิดลำดับ');
    expect(o.reasons[1]?.text_th).toContain('ทำผิดลำดับ');
  });

  it('wrongDiagnosisPenalized', () => {
    const s = session();
    const r = s.choose('dx_2');
    expect(r.penalized).toBe(true);
    expect(r.finished).toBe(false);
    run(s, FULL);
    const o = s.outcome();
    expect(o.diagnosis_correct).toBe(true);
    expect(o.delay_steps).toBe(1);
    expect(o.xp_delta).toBe(-40);
    expect(o.reasons).toHaveLength(1);
  });

  it('diagnosisNeverChosenIsIncorrect', () => {
    const s = session();
    run(s, ['hx_1', 'ex_1', 'tx_1']);
    const o = s.outcome();
    expect(o.diagnosis_correct).toBe(false);
    expect(o.treatment_correct).toBe(true);
    // treatment before any diagnosis is out of order
    expect(o.xp_delta).toBe(-DEFAULT_TUNING.xp_penalty_out_of_order);
    expect(o.reasons[0]?.text_th).toContain('การวินิจฉัย');
  });

  it('wrongTreatmentEndsCase', () => {
    const s = session();
    run(s, ['hx_1', 'ex_1', 'dx_1']);
    const r = s.choose('tx_2');
    expect(r.finished).toBe(true);
    expect(s.isFinished()).toBe(true);
    const o = s.outcome();
    expect(o.treatment_correct).toBe(false);
    expect(o.delay_steps).toBe(1);
    expect(o.xp_delta).toBe(-40);
    expect(o.reasons).toHaveLength(1);
    expect(o.reasons[0]?.source_page).toBe(861);
  });

  it('repeatChoiceIsIgnored', () => {
    const s = session();
    s.choose('od_bad');
    const budget = s.remainingBudget();
    const r = s.choose('od_bad');
    expect(r.penalized).toBe(false);
    expect(r.result_th).toBe('ผลตรวจที่ไม่จำเป็น');
    expect(s.remainingBudget()).toBe(budget);
    run(s, FULL);
    expect(s.outcome().delay_steps).toBe(1);
    expect(s.outcome().xp_delta).toBe(-20);
  });

  it('unknownOptionIsIgnored', () => {
    const s = session();
    const budget = s.remainingBudget();
    const r = s.choose('nope');
    expect(r.penalized).toBe(false);
    expect(r.finished).toBe(false);
    expect(r.result_th).toBe('');
    expect(s.remainingBudget()).toBe(budget);
    expect(s.isFinished()).toBe(false);
  });

  it('repeatWrongDiagnosisIsNotPenalizedTwice', () => {
    const s = session();
    s.choose('dx_2');
    expect(s.choose('dx_2').penalized).toBe(false);
    run(s, FULL);
    expect(s.outcome().xp_delta).toBe(-40);
  });

  it('stabilityNeverBelowZero', () => {
    const s = session();
    run(s, ['od_bad', 'dx_2', 'tx_2']);
    // not_indicated + wrong dx + wrong tx + 2 missing required = 5 delays -> 100 - 125
    const o = s.outcome();
    expect(o.delay_steps).toBe(5);
    expect(o.stability).toBe(0);
    expect(o.delay_text_th).toBe('ล่าช้ามาก');
  });

  it('chooseAfterFinishIsIgnored', () => {
    const s = session();
    run(s, FULL);
    const before = s.outcome().xp_delta;
    const budget = s.remainingBudget();
    const r = s.choose('od_bad');
    expect(r.penalized).toBe(false);
    expect(r.finished).toBe(true);
    expect(s.remainingBudget()).toBe(budget);
    expect(s.outcome().xp_delta).toBe(before);
    expect(s.outcome().delay_steps).toBe(0);
  });

  it('emptyDelayOutcomesUsesLiteralText', () => {
    const s = session((d) => { d.delay_outcomes = []; });
    run(s, ['od_bad', ...FULL]);
    expect(s.outcome().delay_text_th).toBe('ล่าช้า');
  });

  it('delayTextClampsToLastOutcome', () => {
    const s = session();
    run(s, ['od_bad', 'dx_2', 'hx_1', 'ex_1', 'dx_1', 'tx_1']);
    expect(s.outcome().delay_steps).toBe(2);
    expect(s.outcome().delay_text_th).toBe('ล่าช้ามาก');
    const s2 = session();
    run(s2, ['od_bad', 'dx_2', 'tx_2']);
    expect(s2.outcome().delay_text_th).toBe('ล่าช้ามาก');
  });

  it('remainingBudgetDecrementsPerAcceptedChoice', () => {
    const s = session();
    expect(s.remainingBudget()).toBe(8);
    s.choose('hx_1');
    expect(s.remainingBudget()).toBe(7);
  });

  it('emptyDelayTextFallsBackToLiteral', () => {
    const s = session((d) => {
      const first = d.delay_outcomes[0];
      if (first) first.text_th = '';
    });
    run(s, ['od_bad', ...FULL]);
    expect(s.outcome().delay_text_th).toBe('ล่าช้า');
  });

  it('missingDelayTextKeyFallsBackToLiteral', () => {
    const s = session((d) => {
      const first = d.delay_outcomes[0] as unknown as Record<string, unknown> | undefined;
      if (first) delete first['text_th'];
    });
    run(s, ['od_bad', ...FULL]);
    expect(s.outcome().delay_text_th).toBe('ล่าช้า');
  });

  it('acceptableDiagnosisNoPenaltyNoCreditCaseContinues', () => {
    const s = session(retag('dx_2', 'acceptable'));
    run(s, ['hx_1', 'ex_1']);
    const r = s.choose('dx_2');
    expect(r.penalized).toBe(false);
    expect(r.finished).toBe(false);
    run(s, ['hx_1', 'ex_1', 'tx_1']);
    const o = s.outcome();
    expect(o.diagnosis_correct).toBe(false);
    expect(o.delay_steps).toBe(0);
    expect(o.xp_delta).toBe(0);
    expect(o.reasons).toEqual([]);
  });

  it('acceptableTreatmentEndsCaseAsCorrect', () => {
    const s = session(retag('tx_2', 'acceptable'));
    run(s, ['hx_1', 'ex_1', 'dx_1']);
    const r = s.choose('tx_2');
    expect(r.penalized).toBe(false);
    expect(r.finished).toBe(true);
    const o = s.outcome();
    expect(o.treatment_correct).toBe(true);
    expect(o.delay_steps).toBe(0);
    expect(o.xp_delta).toBe(100);
    expect(o.reasons).toEqual([]);
  });

  it('notIndicatedDiagnosisAndTreatmentPenalized', () => {
    const s = session();
    expect(s.choose('dx_2').penalized).toBe(true);
    expect(s.choose('tx_2').penalized).toBe(true);
    expect(s.isFinished()).toBe(true);
  });

  it('budgetOutHasReasonEntry', () => {
    const s = session((d) => { d.action_budget = 3; });
    run(s, ['hx_1', 'ex_1', 'od_ok']);
    const o = s.outcome();
    expect(o.delay_steps).toBe(1);
    expect(o.reasons).toHaveLength(o.delay_steps);
    expect(o.reasons[0]?.text_th).toBe(`${BUDGET_OUT_REASON_PREFIX_TH}รักษาถูกสมมติ`);
    expect(o.reasons[0]?.text_th).toBe('ยังไม่ได้เลือกการรักษาที่ถูกต้องภายในงบการกระทำ: รักษาถูกสมมติ');
    expect(o.reasons[0]?.source_page).toBe(860);
  });

  // ---- new in the TypeScript port ----

  it('choiceResultCarriesSceneCueAndTeammate', () => {
    const s = session((d) => {
      for (const o of d.options) {
        if (o.id === 'od_bad') o.scene_cue = 'imaging';
        if (o.id === 'hx_1') o.scene_cue = 'talk';
      }
    });
    const r = s.choose('od_bad');
    expect(r.scene_cue).toBe('imaging');
    expect(r.teammate).toBe('radiologist');
    const plain = s.choose('hx_1');
    expect(plain.scene_cue).toBe('talk');
    expect(plain.teammate).toBe('');
  });

  it('repeatChoiceCarriesStoredCueAndTeammate', () => {
    const s = session((d) => {
      for (const o of d.options) if (o.id === 'od_bad') o.scene_cue = 'imaging';
    });
    s.choose('od_bad');
    const again = s.choose('od_bad');
    expect(again.scene_cue).toBe('imaging');
    expect(again.teammate).toBe('radiologist');
  });

  it('unknownIdGivesNoneCueAndEmptyTeammate', () => {
    const r = session().choose('nope');
    expect(r.scene_cue).toBe('none');
    expect(r.teammate).toBe('');
  });

  it('zeroOrNegativeBudgetEndsCaseImmediately', () => {
    for (const budget of [0, -3]) {
      const s = session((d) => { d.action_budget = budget; });
      expect(s.isFinished()).toBe(true);
      const o = s.outcome();
      expect(o.treatment_correct).toBe(false);
      // 2 missing required (hx_1, ex_1) + 1 budget-out delay
      expect(o.delay_steps).toBe(3);
      expect(o.xp_delta).toBe(-60);
      expect(o.reasons.some((r) => r.text_th.startsWith(BUDGET_OUT_REASON_PREFIX_TH))).toBe(true);
      const r = s.choose('hx_1');
      expect(r.finished).toBe(true);
      expect(r.penalized).toBe(false);
      expect(s.remainingBudget()).toBe(budget);
      expect(s.chosenIds()).toEqual([]);
    }
  });

  it('chosenIdsInChoiceOrderWithoutRepeatsOrUnknown', () => {
    const s = session();
    run(s, ['ex_1', 'nope', 'hx_1', 'ex_1', 'od_ok']);
    expect(s.chosenIds()).toEqual(['ex_1', 'hx_1', 'od_ok']);
    const copy = s.chosenIds();
    copy.push('zzz');
    expect(s.chosenIds()).toEqual(['ex_1', 'hx_1', 'od_ok']);
  });

  it('customTuningIsApplied', () => {
    const t: Tuning = { ...DEFAULT_TUNING, xp_correct: 10, stability_drop_per_delay: 40 };
    const s = session(undefined, t);
    run(s, ['od_bad', ...FULL]);
    const o = s.outcome();
    expect(o.xp_delta).toBe(-20);
    expect(o.stability).toBe(60);
    const s2 = session(undefined, t);
    run(s2, FULL);
    expect(s2.outcome().xp_delta).toBe(10);
  });

  it('neverThrowsOnOddInput', () => {
    const s = session();
    for (const v of [undefined, null, 42, {}, [], '', '__proto__', 'constructor']) {
      expect(() => s.choose(v as unknown as string)).not.toThrow();
    }
    expect(s.isFinished()).toBe(false);
    expect(s.remainingBudget()).toBe(8);
    expect(() => s.outcome()).not.toThrow();
  });

  it('outcomeIsStableAndIndependentCopy', () => {
    const s = session();
    run(s, ['od_bad', ...FULL]);
    const a = s.outcome();
    a.reasons.push({ text_th: 'x', source_page: 1 });
    a.xp_delta = 999;
    const b = s.outcome();
    expect(b.reasons).toHaveLength(1);
    expect(b.xp_delta).toBe(-20);
  });

  it('out-of-order step (requires_before not yet chosen) costs XP and a delay step; in order costs nothing', () => {
    const order = (d: CaseData): void => {
      d.options.find((o) => o.id === 'ex_1')!.requires_before = ['hx_1'];
    };
    const early = session(order);
    const r = early.choose('ex_1');
    expect(r.penalized).toBe(true);
    expect(r.result_th).toContain('ลำดับขั้นตอนไม่ถูกต้อง');
    run(early, ['hx_1', 'dx_1', 'tx_1']);
    const o = early.outcome();
    expect(o.delay_steps).toBe(1);
    expect(o.xp_delta).toBe(-DEFAULT_TUNING.xp_penalty_out_of_order);
    expect(o.reasons[0]?.text_th).toContain('ทำผิดลำดับ');

    const ok = session(order);
    expect(ok.choose('hx_1').penalized).toBe(false);
    expect(ok.choose('ex_1').penalized).toBe(false);
    run(ok, ['dx_1', 'tx_1']);
    expect(ok.outcome().xp_delta).toBe(100);
  });

  it('stage order: a stage entered before earlier required steps costs XP once per stage; in order costs nothing', () => {
    const s = session();
    const r = s.choose('od_ok'); // order stage before hx_1 / ex_1
    expect(r.penalized).toBe(true);
    expect(r.result_th).toContain('ลำดับขั้นตอนไม่ถูกต้อง');
    expect(s.choose('od_bad').penalized).toBe(true); // not_indicated penalty only, no second order penalty
    run(s, ['hx_1', 'ex_1', 'dx_1', 'tx_1']);
    const o = s.outcome();
    expect(o.xp_delta).toBe(-DEFAULT_TUNING.xp_penalty_out_of_order - DEFAULT_TUNING.xp_penalty_not_indicated);
    expect(o.delay_steps).toBe(2);
  });
  it('optionConsequenceIsReportedOnlyWhenThatOptionIsChosen', () => {
    const withC = (d: CaseData) => { const o = d.options.find((x) => x.id === 'od_bad'); if (o) o.consequence = { text_th: 'ผลเสียเฉพาะข้อ', source_page: 845 }; };
    const s = session(withC);
    run(s, FULL);
    expect(s.outcome().consequences).toEqual([]);
    const s2 = session(withC);
    run(s2, ['od_bad', ...FULL]);
    expect(s2.outcome().consequences).toEqual([{ text_th: 'ผลเสียเฉพาะข้อ', source_page: 845 }]);
  });

  describe('review items', () => {
    it('cleanRunHasNoReview', () => {
      const s = session();
      run(s, FULL);
      expect(s.outcome().review).toEqual([]);
    });

    it('wrongChoiceIsWrongWithOptionResultAsReason', () => {
      const s = session();
      run(s, ['hx_1', 'ex_1', 'od_bad', 'dx_1', 'tx_1']);
      const d = data();
      const opt = d.options.find((o) => o.id === 'od_bad')!;
      const r = s.outcome().review;
      expect(r).toHaveLength(1);
      expect(r[0]).toEqual({ option_id: 'od_bad', kind: 'wrong', label_th: opt.label_th, reason_th: opt.result_th, source_page: opt.source_page });
    });

    it('outOfOrderChoiceIsListed', () => {
      const s = session();
      run(s, ['tx_1']);
      const it1 = s.outcome().review.find((x) => x.option_id === 'tx_1');
      expect(it1?.kind).toBe('out_of_order');
      expect(it1?.reason_th).toContain('ต้องทำ');
    });

    it('missedRequiredHistoryIsListedAndNotDuplicated', () => {
      const s = session();
      run(s, ['ex_1', 'dx_1', 'tx_1']);
      const r = s.outcome().review;
      const missed = r.filter((x) => x.option_id === 'hx_1');
      expect(missed).toHaveLength(1);
      expect(missed[0]?.kind).toBe('missed');
      expect(missed[0]?.reason_th).toBe(MISSED_REASON_TH);
      expect(new Set(r.map((x) => x.option_id)).size).toBe(r.length);
    });

    it('budgetOutListsTheCorrectTreatmentAsMissed', () => {
      const s = session((x) => { x.action_budget = 1; });
      run(s, ['hx_1']);
      const m = s.outcome().review.find((x) => x.option_id === 'tx_1');
      expect(m?.kind).toBe('missed');
      expect(m?.reason_th).toBe(MISSED_REASON_TH);
    });
  });
});
