// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData } from '../../../src/data/caseTypes';
import type { CaseOutcome } from '../../../src/rules/caseSession';
import { TEXTBOOK_REFERENCE } from '../../../src/data/textbookRef';
import { mountSummary } from '../../../src/ui/summaryScreen';

function data(): CaseData {
  const r = loadCase(JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8')));
  if (!r.ok || r.data === null) throw new Error(r.errors.join('; '));
  return r.data;
}

function outcome(over: Partial<CaseOutcome> = {}): CaseOutcome {
  return {
    diagnosis_correct: true,
    treatment_correct: true,
    delay_steps: 0,
    stability: 100,
    xp_delta: 100,
    delay_text_th: '',
    reasons: [],
    consequences: [],
    review: [],
    chosen_ids: [],
    ...over,
  };
}

let root: HTMLElement;
beforeEach(() => {
  root = document.createElement('div');
  document.body.append(root);
});
afterEach(() => root.remove());

const q = (role: string) => root.querySelector(`[data-role="${role}"]`);

describe('mountSummary', () => {
  it('showsEveryWrongAnswerWithReasonAndPage', () => {
    const review = [
      { option_id: 'a', kind: 'wrong' as const, label_th: 'ข้อหนึ่ง', reason_th: 'เหตุผลหนึ่ง', source_page: 835 },
      { option_id: 'b', kind: 'out_of_order' as const, label_th: 'ข้อสอง', reason_th: 'ต้องทำ X ก่อน', source_page: 842 },
      { option_id: 'c', kind: 'missed' as const, label_th: 'ข้อสาม', reason_th: 'เหตุผลสาม', source_page: 819 },
    ];
    mountSummary(root, data(), outcome({ review, xp_delta: -20 }), 0, 1, () => {}, () => {});
    const items = [...root.querySelectorAll('[data-role="reason"]')];
    expect(items).toHaveLength(3);
    review.forEach((r, i) => {
      expect(items[i]?.textContent).toContain(r.label_th);
      expect(items[i]?.textContent).toContain(r.reason_th);
      expect(items[i]?.textContent).toContain(`หน้า ${r.source_page}`);
    });
    expect(q('review-empty')).toBeNull();
    expect(root.textContent).toContain('สิ่งที่คุณตอบไม่ถูกต้อง');
    expect(root.textContent).not.toContain('สิ่งที่ควรทบทวน');
  });

  it('showsEmptyStateWhenNothingWrong', () => {
    mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    expect(q('review-empty')?.textContent).toBe('ไม่มีข้อที่ตอบผิด');
    expect(root.querySelectorAll('[data-role="reason"]')).toHaveLength(0);
  });

  it('alwaysShowsNumberedCorrectStepsTickedByWhatWasDone', () => {
    mountSummary(root, data(), outcome({ chosen_ids: ['hx_1', 'dx_1'], treatment_correct: false }), 100, 1, () => {}, () => {});
    const list = q('correct-steps');
    expect(list?.tagName).toBe('OL');
    const steps = [...root.querySelectorAll('[data-role="step"]')] as HTMLElement[];
    expect(steps).toHaveLength(4);
    expect(steps.map((s) => s.dataset.done)).toEqual(['true', 'false', 'true', 'false']);
    expect(steps[0]?.textContent).toContain('✓');
    expect(steps[1]?.textContent).toContain('✗');
    expect(steps[0]?.textContent).toMatch(/หน้า \d+/);
    expect(root.textContent).toContain('ขั้นตอนที่ควรทำในเคสนี้');
  });

  it('ticksTreatmentStepWhenAnAcceptableTreatmentWasCorrect', () => {
    mountSummary(root, data(), outcome({ treatment_correct: true, diagnosis_correct: true, chosen_ids: ['hx_1', 'ex_1', 'tx_other_acceptable'] }), 100, 1, () => {}, () => {});
    const done = (id: string) => ([...root.querySelectorAll('[data-role="step"]')] as HTMLElement[]).map((s) => s.dataset.done);
    expect(done('')).toEqual(['true', 'true', 'true', 'true']);
  });

  it('doesNotTickTreatmentOrDiagnosisWhenOutcomeSaysIncorrect', () => {
    mountSummary(root, data(), outcome({ treatment_correct: false, diagnosis_correct: false, chosen_ids: [] }), 0, 1, () => {}, () => {});
    expect([...root.querySelectorAll('[data-role="step"]')].map((s) => (s as HTMLElement).dataset.done)).toEqual(['false', 'false', 'false', 'false']);
  });

  it('showsAVisibleBadgePerReviewKind', () => {
    const mk = (kind: 'wrong' | 'out_of_order' | 'missed') => ({ option_id: kind, kind, label_th: 'ป้าย-' + kind, reason_th: 'r', source_page: 830 });
    mountSummary(root, data(), outcome({ review: [mk('wrong'), mk('out_of_order'), mk('missed')] }), 0, 1, () => {}, () => {});
    const items = [...root.querySelectorAll('[data-role="reason"]')];
    expect(items[0]?.querySelector('[data-role="kind-badge"]')?.textContent).toBe('ตอบผิด');
    expect(items[1]?.querySelector('[data-role="kind-badge"]')?.textContent).toBe('ทำผิดลำดับ');
    expect(items[2]?.querySelector('[data-role="kind-badge"]')?.textContent).toBe('ไม่ได้ทำ');
  });

  it('showsDelayTextOnlyWhenDelayed', () => {
    mountSummary(root, data(), outcome({ delay_steps: 0, delay_text_th: 'ไม่ควรเห็น' }), 100, 1, () => {}, () => {});
    expect(q('delay')).toBeNull();
    root.replaceChildren();
    mountSummary(root, data(), outcome({ delay_steps: 2, delay_text_th: 'ล่าช้ามาก' }), 100, 1, () => {}, () => {});
    expect(q('delay')?.textContent).toContain('ล่าช้ามาก');
  });

  it('showsOptionConsequenceWithPageOnlyWhenPresent', () => {
    mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    expect(q('consequence')).toBeNull();
    root.replaceChildren();
    mountSummary(root, data(), outcome({ consequences: [{ text_th: 'มะเร็งกลับเป็นซ้ำ', source_page: 845 }] }), 100, 1, () => {}, () => {});
    expect(q('consequence')?.textContent).toContain('มะเร็งกลับเป็นซ้ำ');
    expect(q('consequence')?.textContent).toContain('หน้า 845');
  });

  it('hidesGenericDelayTextWhenAnOptionConsequenceIsShown', () => {
    mountSummary(root, data(), outcome({ delay_steps: 1, delay_text_th: 'ล่าช้ามาก', consequences: [{ text_th: 'กลับเป็นซ้ำ', source_page: 845 }] }), 100, 1, () => {}, () => {});
    expect(q('delay')).toBeNull();
    expect(q('consequence')?.textContent).toContain('กลับเป็นซ้ำ');
  });

  it('listsExtraReferencesAfterTextbookRefOnlyWhenPresent', () => {
    mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    expect(q('extra-ref')).toBeNull();
    root.replaceChildren();
    const d = data();
    d.extra_references = ['NCCN Guidelines test ref'];
    mountSummary(root, d, outcome(), 100, 1, () => {}, () => {});
    expect(q('extra-ref')?.textContent).toBe('NCCN Guidelines test ref');
    expect(q('textbook-ref')).not.toBeNull();
  });

  it('showsXpLevelAndResult', () => {
    mountSummary(root, data(), outcome({ xp_delta: 100 }), 340, 2, () => {}, () => {});
    expect(q('xp-delta')?.textContent).toContain('+100');
    expect(q('xp-total')?.textContent).toContain('340');
    expect(q('level')?.textContent).toContain('2');
    mountSummary(root, data(), outcome({ xp_delta: -40, diagnosis_correct: false, treatment_correct: false }), 0, 1, () => {}, () => {});
    expect(root.textContent).toContain('-40');
  });

  it('showsSummaryPointsWithPageAndQuote', () => {
    mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    const pt = q('summary-point');
    expect(pt?.textContent).toContain('ประเด็นสมมติ');
    expect(pt?.textContent).toContain('หน้า 860');
    expect(pt?.textContent).toContain('placeholder quote');
  });

  it('showsTextbookReferenceAsPlainText', () => {
    mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    const ref = q('textbook-ref');
    expect(ref?.textContent).toBe(
      'Weiser R, Klimberg VS, Hunt KK. Chapter 68: Diseases of the breast. In: Sabiston Textbook of Surgery: The Biological Basis of Modern Surgical Practice. 22nd ed. Elsevier; 2026:819–865. doi:10.1016/B978-0-443-12434-1.00077-X',
    );
    expect(ref?.textContent).toBe(TEXTBOOK_REFERENCE);
    expect(ref?.previousElementSibling?.textContent).toBe('อ้างอิง');
    expect(ref?.children).toHaveLength(0);
  });

  it('nextAndReplayButtonsCallBack', () => {
    const next = vi.fn();
    const replay = vi.fn();
    mountSummary(root, data(), outcome(), 100, 1, next, replay);
    const byText = (t: string) => [...root.querySelectorAll('button')].find((b) => b.textContent === t);
    byText('เคสถัดไป')?.click();
    expect(next).toHaveBeenCalledTimes(1);
    expect(replay).not.toHaveBeenCalled();
    byText('เล่นเคสนี้ซ้ำ')?.click();
    expect(replay).toHaveBeenCalledTimes(1);
  });

  it('rendersTextAsTextNotHtml', () => {
    const evil = '<img src=x onerror=alert(1)>';
    mountSummary(root, data(), outcome({ review: [{ option_id: 'z', kind: 'wrong', label_th: evil, reason_th: evil, source_page: 835 }], delay_steps: 1, delay_text_th: evil }), 0, 1, () => {}, () => {});
    expect(root.querySelector('img')).toBeNull();
  });

  it('unmountRemovesDomAndIsIdempotent', () => {
    const unmount = mountSummary(root, data(), outcome(), 100, 1, () => {}, () => {});
    expect(root.childElementCount).toBe(1);
    unmount();
    unmount();
    expect(root.childElementCount).toBe(0);
  });
});
