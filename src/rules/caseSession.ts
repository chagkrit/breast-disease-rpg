// Rules for one case. Pure logic, no UI. Ported from GDScript case_session.gd (tag godot-final).
// Only `not_indicated` options are ever penalized, in every stage — plus out-of-order steps (owner 2026-11-01):
// an option whose `requires_before` is not done yet, or a stage entered while a `required` history/exam/order
// option of an EARLIER stage is still undone (once per stage), or a treatment before any diagnosis.
// Authoring rule: the correct diagnosis/treatment is tagged `required`, textbook-valid
// alternatives `acceptable` (no penalty, no delay; an acceptable diagnosis gives no credit and the
// case continues; an acceptable treatment ends the case as correct), wrong ones `not_indicated`.

import type { CaseData, CaseOption, PageText, SceneCue, Stage, Teammate } from '../data/caseTypes';
import type { Tuning } from './tuning';

export const BUDGET_OUT_REASON_PREFIX_TH = 'ยังไม่ได้เลือกการรักษาที่ถูกต้องภายในงบการกระทำ: ';
export const DEFAULT_DELAY_TEXT_TH = 'ล่าช้า';
export const OUT_OF_ORDER_PREFIX_TH = 'ลำดับขั้นตอนไม่ถูกต้อง: ต้องทำ ';
export const OUT_OF_ORDER_MID_TH = ' ก่อน แล้วจึงทำ ';
export const OUT_OF_ORDER_REASON_PREFIX_TH = 'ทำผิดลำดับ: ';
export const MISSED_REASON_TH = 'ขั้นตอนนี้จำเป็นในเคสนี้ แต่ยังไม่ได้ทำ';
export const CHOOSE_DIAGNOSIS_TH = 'การวินิจฉัย';
const STAGE_ORDER: readonly Stage[] = ['history', 'exam', 'order', 'diagnosis', 'treatment'];
const REQUIRED_STAGES: readonly Stage[] = ['history', 'exam', 'order'];

export interface ChoiceResult {
  result_th: string;
  penalized: boolean;
  finished: boolean;
  scene_cue: SceneCue;
  teammate: Teammate;
}

/** One thing the player got wrong (summary "สิ่งที่คุณตอบไม่ถูกต้อง"); one item per option id. */
export interface ReviewItem {
  option_id: string;
  kind: 'wrong' | 'out_of_order' | 'missed';
  label_th: string;
  /** wrong: the option's textbook result_th; out_of_order: which step had to come first; missed: fixed MISSED_REASON_TH. */
  reason_th: string;
  source_page: number;
}

/** xp_delta may be negative (the progress store clamps total XP). */
export interface CaseOutcome {
  diagnosis_correct: boolean;
  treatment_correct: boolean;
  delay_steps: number;
  stability: number;
  xp_delta: number;
  delay_text_th: string;
  reasons: PageText[];
  /** Option-specific bad outcomes of the choices made (CaseOption.consequence), in choice order. */
  consequences: PageText[];
  /** Wrong choices, out-of-order steps and missed required steps, one per option, in order of occurrence. */
  review: ReviewItem[];
  /** Option ids the player chose, in order (summary ticks the correct steps they did). */
  chosen_ids: string[];
}

export class CaseSession {
  private readonly data: CaseData;
  private readonly tuning: Tuning;
  private budgetLeft: number;
  private finished = false;
  private readonly chosen: string[] = [];
  private delaySteps = 0;
  private xpPenalty = 0;
  private diagnosisCorrect = false;
  private treatmentCorrect = false;
  private readonly reasons: PageText[] = [];
  private readonly consequences: PageText[] = [];
  private readonly review: ReviewItem[] = [];
  private readonly stagesOrderPenalized = new Set<Stage>();

  constructor(data: CaseData, tuning: Tuning) {
    this.data = data;
    this.tuning = tuning;
    this.budgetLeft = Number.isFinite(data.action_budget) ? Math.trunc(data.action_budget) : 0;
    if (this.budgetLeft <= 0) this.endByBudget();
  }

  isFinished(): boolean {
    return this.finished;
  }

  remainingBudget(): number {
    return this.budgetLeft;
  }

  chosenIds(): string[] {
    return [...this.chosen];
  }

  choose(optionId: string): ChoiceResult {
    const result: ChoiceResult = { result_th: '', penalized: false, finished: false, scene_cue: 'none', teammate: '' };
    const opt = this.find(optionId);
    if (opt === undefined) {
      result.finished = this.finished;
      return result;
    }
    result.result_th = opt.result_th;
    result.scene_cue = opt.scene_cue;
    result.teammate = opt.teammate;
    if (this.finished) {
      result.finished = true;
      return result;
    }
    if (this.chosen.includes(opt.id)) return result;
    this.chosen.push(opt.id);
    this.budgetLeft -= 1;
    // A not_indicated choice already costs XP; it never also costs an order penalty.
    const missing = opt.tag === 'not_indicated' ? undefined : (this.missingPrerequisite(opt) ?? this.missingStagePrerequisite(opt));
    if (missing !== undefined) {
      // before apply(): a treatment finishes the case, and the order reason should precede missing-step reasons
      this.stagesOrderPenalized.add(opt.stage);
      this.penalizeOrder(opt, missing);
      result.result_th = `${OUT_OF_ORDER_PREFIX_TH}${missing}${OUT_OF_ORDER_MID_TH}${opt.label_th}\n${opt.result_th}`;
    }
    result.penalized = this.apply(opt) || missing !== undefined;
    if (opt.consequence !== undefined) this.consequences.push({ ...opt.consequence });
    if (!this.finished && this.budgetLeft <= 0) this.endByBudget();
    result.finished = this.finished;
    return result;
  }

  outcome(): CaseOutcome {
    const gain = this.diagnosisCorrect && this.treatmentCorrect && this.delaySteps === 0 ? this.tuning.xp_correct : 0;
    return {
      diagnosis_correct: this.diagnosisCorrect,
      treatment_correct: this.treatmentCorrect,
      delay_steps: this.delaySteps,
      stability: Math.max(0, this.tuning.stability_start - this.delaySteps * this.tuning.stability_drop_per_delay),
      xp_delta: gain - this.xpPenalty,
      delay_text_th: this.delayText(),
      reasons: this.reasons.map((r) => ({ ...r })),
      consequences: this.consequences.map((c) => ({ ...c })),
      review: this.review.map((r) => ({ ...r })),
      chosen_ids: [...this.chosen],
    };
  }

  /** Budget out before a treatment: the case ends as a delay (R13). */
  private endByBudget(): void {
    this.treatmentCorrect = false;
    this.delaySteps += 1;
    const tx = this.find(this.data.correct_treatment_id);
    this.reasons.push({
      text_th: BUDGET_OUT_REASON_PREFIX_TH + (tx?.label_th ?? ''),
      source_page: tx?.source_page ?? 0,
    });
    if (tx !== undefined) this.addReview(tx, 'missed', MISSED_REASON_TH);
    this.finish();
  }

  private apply(opt: CaseOption): boolean {
    const wrong = opt.tag === 'not_indicated';
    switch (opt.stage) {
      case 'diagnosis':
        if (opt.id === this.data.correct_diagnosis_id) {
          this.diagnosisCorrect = true;
          return false;
        }
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_wrong_diagnosis, 'wrong');
        return wrong;
      case 'treatment':
        this.treatmentCorrect = opt.id === this.data.correct_treatment_id || opt.tag === 'acceptable';
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_wrong_treatment, 'wrong');
        this.finish();
        return wrong;
      default:
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_not_indicated, 'wrong');
        return wrong;
    }
  }

  /** First `requires_before` option not yet chosen (checked before this choice is recorded as done). */
  private missingPrerequisite(opt: CaseOption): string | undefined {
    for (const id of opt.requires_before ?? []) {
      if (!this.chosen.slice(0, -1).includes(id)) return this.find(id)?.label_th ?? id;
    }
    return undefined;
  }

  /** Label of the first undone step an earlier stage needs (once per stage), or undefined. */
  private missingStagePrerequisite(opt: CaseOption): string | undefined {
    if (this.stagesOrderPenalized.has(opt.stage)) return undefined;
    const done = this.chosen.slice(0, -1);
    const at = STAGE_ORDER.indexOf(opt.stage);
    for (const o of this.data.options) {
      const before = STAGE_ORDER.indexOf(o.stage) < at;
      if (before && o.tag === 'required' && REQUIRED_STAGES.includes(o.stage) && !done.includes(o.id)) return o.label_th;
    }
    if (opt.stage === 'treatment' && !this.data.options.some((o) => o.stage === 'diagnosis' && done.includes(o.id))) {
      return CHOOSE_DIAGNOSIS_TH;
    }
    return undefined;
  }

  private penalizeOrder(opt: CaseOption, prereqLabel: string): void {
    this.xpPenalty += this.tuning.xp_penalty_out_of_order;
    this.delaySteps += 1;
    this.reasons.push({ text_th: `${OUT_OF_ORDER_REASON_PREFIX_TH}${opt.label_th} (ต้องทำ ${prereqLabel} ก่อน)`, source_page: opt.source_page });
    this.addReview(opt, 'out_of_order', `ต้องทำ ${prereqLabel} ก่อน`);
  }

  private penalize(opt: CaseOption, xp: number, kind: ReviewItem['kind'], reason?: string): void {
    this.xpPenalty += xp;
    this.delaySteps += 1;
    this.reasons.push({ text_th: opt.label_th, source_page: opt.source_page });
    this.addReview(opt, kind, reason);
  }

  private addReview(opt: CaseOption, kind: ReviewItem['kind'], reason?: string): void {
    if (this.review.some((r) => r.option_id === opt.id)) return;
    this.review.push({ option_id: opt.id, kind, label_th: opt.label_th, reason_th: reason ?? opt.result_th, source_page: opt.source_page });
  }

  private finish(): void {
    if (this.finished) return;
    for (const opt of this.data.options) {
      if (opt.tag === 'required' && REQUIRED_STAGES.includes(opt.stage) && !this.chosen.includes(opt.id)) {
        this.penalize(opt, this.tuning.xp_penalty_missing_required, 'missed', MISSED_REASON_TH);
      }
    }
    this.finished = true;
  }

  private delayText(): string {
    if (this.delaySteps === 0) return '';
    const outs = this.data.delay_outcomes;
    if (outs.length === 0) return DEFAULT_DELAY_TEXT_TH;
    const text = outs[Math.min(this.delaySteps, outs.length) - 1]?.text_th;
    return typeof text === 'string' && text !== '' ? text : DEFAULT_DELAY_TEXT_TH;
  }

  private find(optionId: unknown): CaseOption | undefined {
    if (typeof optionId !== 'string') return undefined;
    return this.data.options.find((o) => o.id === optionId);
  }
}
