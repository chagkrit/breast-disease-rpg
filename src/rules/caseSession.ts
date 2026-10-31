// Rules for one case. Pure logic, no UI. Ported from GDScript case_session.gd (tag godot-final).
// Only `not_indicated` options are ever penalized, in every stage.
// Authoring rule: the correct diagnosis/treatment is tagged `required`, textbook-valid
// alternatives `acceptable` (no penalty, no delay; an acceptable diagnosis gives no credit and the
// case continues; an acceptable treatment ends the case as correct), wrong ones `not_indicated`.

import type { CaseData, CaseOption, PageText, SceneCue, Stage, Teammate } from '../data/caseTypes';
import type { Tuning } from './tuning';

export const BUDGET_OUT_REASON_PREFIX_TH = 'ยังไม่ได้เลือกการรักษาที่ถูกต้องภายในงบการกระทำ: ';
export const DEFAULT_DELAY_TEXT_TH = 'ล่าช้า';
const REQUIRED_STAGES: readonly Stage[] = ['history', 'exam', 'order'];

export interface ChoiceResult {
  result_th: string;
  penalized: boolean;
  finished: boolean;
  scene_cue: SceneCue;
  teammate: Teammate;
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
    result.penalized = this.apply(opt);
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
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_wrong_diagnosis);
        return wrong;
      case 'treatment':
        this.treatmentCorrect = opt.id === this.data.correct_treatment_id || opt.tag === 'acceptable';
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_wrong_treatment);
        this.finish();
        return wrong;
      default:
        if (wrong) this.penalize(opt, this.tuning.xp_penalty_not_indicated);
        return wrong;
    }
  }

  private penalize(opt: CaseOption, xp: number): void {
    this.xpPenalty += xp;
    this.delaySteps += 1;
    this.reasons.push({ text_th: opt.label_th, source_page: opt.source_page });
  }

  private finish(): void {
    if (this.finished) return;
    for (const opt of this.data.options) {
      if (opt.tag === 'required' && REQUIRED_STAGES.includes(opt.stage) && !this.chosen.includes(opt.id)) {
        this.penalize(opt, this.tuning.xp_penalty_missing_required);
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
