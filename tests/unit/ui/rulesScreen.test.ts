// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData } from '../../../src/data/caseTypes';
import { DEFAULT_TUNING, type Tuning } from '../../../src/rules/tuning';
import { mountRules } from '../../../src/ui/rulesScreen';

function data(budget = 8): CaseData {
  const r = loadCase(JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8')));
  if (!r.ok || r.data === null) throw new Error(r.errors.join('; '));
  return { ...r.data, action_budget: budget };
}

let root: HTMLElement;
beforeEach(() => {
  root = document.createElement('div');
  document.body.append(root);
});
afterEach(() => root.remove());

const q = (role: string) => root.querySelector<HTMLElement>(`[data-role="${role}"]`);
const items = () => [...root.querySelectorAll<HTMLElement>('[data-role="rule"]')];

describe('mountRules', () => {
  it('showsSevenRulesWithBudgetAndTuningNumbers', () => {
    const t: Tuning = { ...DEFAULT_TUNING, xp_correct: 111, xp_penalty_not_indicated: 22, xp_penalty_missing_required: 33, xp_penalty_wrong_diagnosis: 44, xp_penalty_wrong_treatment: 55, xp_penalty_out_of_order: 66 };
    mountRules(root, data(12), t, () => {});
    const rows = items();
    expect(rows).toHaveLength(7);
    expect(rows[0]!.textContent).toBe('คุณมีโควตา 12 ครั้ง ตั้งแต่ซักประวัติ ตรวจร่างกาย สั่งตรวจ วินิจฉัย จนถึงรักษา — ทุกการเลือกใช้โควตา 1 ครั้ง ถ้าโควตาหมดก่อนเลือกการรักษา ผู้ป่วยจะล่าช้า');
    expect(rows[0]!.querySelector('b')!.textContent).toBe('12 ครั้ง');
    expect(rows[1]!.textContent).toContain('เสีย 22 XP');
    expect(rows[1]!.querySelector('b')!.textContent).toBe('เสีย 22 XP');
    expect(rows[1]!.textContent).toContain('นับเป็นความล่าช้า');
    expect(rows[2]!.textContent).toContain('ไม่เสีย XP แต่เปลืองโควตา');
    expect(rows[3]!.textContent).toContain('เสีย 33 XP ต่อข้อ');
    expect(rows[3]!.textContent).toContain('วินิจฉัยผิดเสีย 44 XP');
    expect(rows[3]!.textContent).toContain('รักษาผิดเสีย 55 XP');
    expect(rows[4]!.textContent).toContain('ซักประวัติ → ตรวจร่างกาย → สั่งตรวจ → วินิจฉัย → รักษา');
    expect(rows[4]!.querySelector('b')!.textContent).toBe('เสีย 66 XP');
    expect(rows[5]!.textContent).toContain('+111 XP');
    expect(rows[5]!.querySelector('b')!.textContent).toBe('+111 XP');
    expect(rows[6]!.textContent).toBe('หน้าอ้างอิงจาก textbook และเหตุผลที่เสียคะแนนจะแสดงในหน้าสรุปหลังจบเคส');
  });

  it('numbersFollowDefaultTuningAndCaseBudget_notHardCoded', () => {
    mountRules(root, data(7), DEFAULT_TUNING, () => {});
    const txt = root.textContent ?? '';
    expect(txt).toContain('7 ครั้ง');
    expect(txt).toContain(`เสีย ${DEFAULT_TUNING.xp_penalty_not_indicated} XP`);
    expect(txt).toContain(`+${DEFAULT_TUNING.xp_correct} XP`);
  });

  it('startButtonCallsOnStartOnce_evenOnDoubleClick', () => {
    const start = vi.fn();
    mountRules(root, data(), DEFAULT_TUNING, start);
    const btn = q('rules-start') as HTMLButtonElement;
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.textContent).toBe('เข้าใจแล้ว เริ่มเคส');
    btn.click();
    btn.click();
    expect(start).toHaveBeenCalledTimes(1);
  });

  it('isAnAccessibleDialogWithTitleAndFocusesStart', () => {
    mountRules(root, data(), DEFAULT_TUNING, () => {});
    const screen = q('rules')!;
    expect(screen.getAttribute('role')).toBe('dialog');
    expect(screen.getAttribute('aria-modal')).toBe('true');
    const labelId = screen.getAttribute('aria-labelledby')!;
    expect(root.querySelector(`#${labelId}`)!.textContent).toBe('คำชี้แจงก่อนเริ่มเคส');
    expect(document.activeElement).toBe(q('rules-start'));
  });

  it('showsCaseTitleAndOptionalBackButton', () => {
    const back = vi.fn();
    mountRules(root, data(), DEFAULT_TUNING, () => {}, back);
    expect(q('rules')!.textContent).toContain(data().title_th);
    (q('rules-back') as HTMLButtonElement).click();
    expect(back).toHaveBeenCalledTimes(1);
  });

  it('noBackButtonWhenNotProvided', () => {
    mountRules(root, data(), DEFAULT_TUNING, () => {});
    expect(q('rules-back')).toBeNull();
  });

  it('unmountRemovesDomAndIsIdempotent_startAfterUnmountIgnored', () => {
    const start = vi.fn();
    const un = mountRules(root, data(), DEFAULT_TUNING, start);
    const btn = q('rules-start') as HTMLButtonElement;
    un();
    un();
    expect(root.childElementCount).toBe(0);
    btn.click();
    expect(start).not.toHaveBeenCalled();
  });

  it('textUsesTextContent_noHtmlInjectionFromTitle', () => {
    const d = { ...data(), title_th: '<img src=x onerror=alert(1)>' };
    mountRules(root, d, DEFAULT_TUNING, () => {});
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toContain('<img src=x');
  });
});
