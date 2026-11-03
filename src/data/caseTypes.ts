// Case data model. Ported from GDScript (case_option.gd / case_data.gd / case_loader.gd consts).
// Every medical fact carries source_page in PAGE_MIN..PAGE_MAX (Sabiston Ch.68).

export const PAGE_MIN = 819;
export const PAGE_MAX = 865;

export const STAGES = ['history', 'exam', 'order', 'diagnosis', 'treatment'] as const;
export const TAGS = ['required', 'acceptable', 'not_indicated'] as const;
export const TEAMMATES = ['', 'radiologist', 'pathologist'] as const;
export const SCENE_CUES = ['talk', 'inspect', 'palpate_breast', 'palpate_axilla', 'imaging', 'biopsy', 'none'] as const;

export type Stage = (typeof STAGES)[number];
export type Tag = (typeof TAGS)[number];
export type Teammate = (typeof TEAMMATES)[number];
export type SceneCue = (typeof SCENE_CUES)[number];

/** One selectable action in a case (history/exam/order/diagnosis/treatment). */
export interface CaseOption {
  id: string;
  stage: Stage;
  label_th: string;
  tag: Tag;
  result_th: string;
  teammate: Teammate;
  source_page: number;
  scene_cue: SceneCue;
  /** Option ids that must already be chosen before this one (correct step order); choosing it earlier costs XP. Optional. */
  requires_before?: string[];
  /** Optional bad outcome shown in the summary when this option is chosen (e.g. local recurrence after a contraindicated BCS). */
  consequence?: PageText;
}

export interface PageText {
  text_th: string;
  source_page: number;
}

export interface SummaryPoint extends PageText {
  quote_en: string;
}

/** A validated case. Build it only through loadCase. */
export interface CaseData {
  id: string;
  title_th: string;
  vignette_th: string;
  action_budget: number;
  options: CaseOption[];
  correct_diagnosis_id: string;
  correct_treatment_id: string;
  /** Ordered by increasing delay; may be empty. */
  delay_outcomes: PageText[];
  /** Non-empty. */
  summary_points: SummaryPoint[];
  /** Optional extra references (e.g. a guideline) listed under the textbook reference on the summary. */
  extra_references?: string[];
}

export interface CaseLoadResult {
  ok: boolean;
  errors: string[];
  data: CaseData | null;
}
