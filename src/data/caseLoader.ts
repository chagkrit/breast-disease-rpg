// Loads and validates case JSON (port of case_loader.gd). Never throws; all errors
// are accumulated in one pass and formatted "[case_id] field: message".
import {
  PAGE_MAX,
  PAGE_MIN,
  SCENE_CUES,
  STAGES,
  TAGS,
  TEAMMATES,
  type CaseData,
  type CaseLoadResult,
  type CaseOption,
  type PageText,
  type SceneCue,
  type Stage,
  type SummaryPoint,
  type Tag,
  type Teammate,
} from './caseTypes';

type Rec = Record<string, unknown>;

function isRec(v: unknown): v is Rec {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function show(v: unknown): string {
  if (typeof v === 'string') return v;
  try {
    const s = JSON.stringify(v);
    return s === undefined ? String(v) : s;
  } catch {
    return '<unprintable>';
  }
}

function isMember<T extends string>(list: readonly T[], v: unknown): v is T {
  return typeof v === 'string' && (list as readonly string[]).includes(v);
}

/** Accept integers and integral floats (830.0 === 830 in JS); never strings/bools. */
function isWholeNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v);
}

function reqString(o: Rec, field: string, where: string, errors: string[]): string {
  const v = o[field];
  if (typeof v === 'string' && v.length > 0) return v;
  errors.push(`${where} ${field}: missing or not a non-empty string`);
  return '';
}

/** Returns the page, or 0 after recording an error. */
function checkPage(o: Rec, where: string, errors: string[]): number {
  if (!('source_page' in o)) {
    errors.push(`${where} source_page: missing`);
    return 0;
  }
  const v = o['source_page'];
  if (!isWholeNumber(v)) {
    errors.push(`${where} source_page: must be an integer, got '${show(v)}'`);
    return 0;
  }
  if (v < PAGE_MIN || v > PAGE_MAX) {
    errors.push(`${where} source_page: ${v} is outside ${PAGE_MIN}..${PAGE_MAX}`);
    return 0;
  }
  return v;
}

function loadOptions(d: Rec, out: CaseOption[], ctx: string, errors: string[]): void {
  const raw = d['options'];
  if (!Array.isArray(raw) || raw.length === 0) {
    errors.push(`[${ctx}] options: must be a non-empty array`);
    return;
  }
  const seen = new Set<string>();
  raw.forEach((item: unknown, index: number) => {
    let where = `[${ctx}] options[${index}]`;
    if (!isRec(item)) {
      errors.push(`${where}: must be an object`);
      return;
    }
    const id = reqString(item, 'id', where, errors);
    if (id.length > 0) {
      where = `[${ctx}] options[${id}]`;
      if (seen.has(id)) errors.push(`${where} id: duplicate option id`);
      seen.add(id);
    }
    const stageRaw = item['stage'];
    if (!isMember(STAGES, stageRaw)) {
      errors.push(`${where} stage: unknown stage '${show(stageRaw)}' (allowed: ${STAGES.join(', ')})`);
    }
    const tagRaw = item['tag'];
    if (!isMember(TAGS, tagRaw)) {
      errors.push(`${where} tag: unknown tag '${show(tagRaw)}' (allowed: ${TAGS.join(', ')})`);
    }
    const label_th = reqString(item, 'label_th', where, errors);
    const result_th = reqString(item, 'result_th', where, errors);
    const mateRaw = 'teammate' in item ? item['teammate'] : '';
    if (!isMember(TEAMMATES, mateRaw)) {
      errors.push(`${where} teammate: unknown teammate '${show(mateRaw)}' (allowed: ${TEAMMATES.map((t) => `'${t}'`).join(', ')})`);
    }
    const cueRaw = 'scene_cue' in item ? item['scene_cue'] : 'none';
    if (!isMember(SCENE_CUES, cueRaw)) {
      errors.push(`${where} scene_cue: unknown scene_cue '${show(cueRaw)}' (allowed: ${SCENE_CUES.join(', ')})`);
    }
    const source_page = checkPage(item, where, errors);
    const reqRaw = 'requires_before' in item ? item['requires_before'] : [];
    let requires_before: string[] = [];
    if (!Array.isArray(reqRaw) || !reqRaw.every((x): x is string => typeof x === 'string' && x.length > 0)) {
      errors.push(`${where} requires_before: must be an array of option ids`);
    } else {
      requires_before = [...reqRaw];
    }
    let consequence: PageText | undefined;
    if ('consequence' in item) {
      const c = item['consequence'];
      if (!isRec(c)) errors.push(`${where} consequence: must be an object {text_th, source_page}`);
      else consequence = { text_th: reqString(c, 'text_th', `${where} consequence`, errors), source_page: checkPage(c, `${where} consequence`, errors) };
    }
    out.push({
      id,
      stage: isMember(STAGES, stageRaw) ? stageRaw : ('history' as Stage),
      label_th,
      tag: isMember(TAGS, tagRaw) ? tagRaw : ('acceptable' as Tag),
      result_th,
      teammate: isMember(TEAMMATES, mateRaw) ? mateRaw : ('' as Teammate),
      source_page,
      scene_cue: isMember(SCENE_CUES, cueRaw) ? cueRaw : ('none' as SceneCue),
      ...(requires_before.length > 0 ? { requires_before } : {}),
      ...(consequence !== undefined ? { consequence } : {}),
    });
  });
}

/** Returns the id ('' on error). Records stage mismatch, unknown id, and not_indicated tag. */
function checkCorrectId(d: Rec, field: string, stage: Stage, options: CaseOption[], ctx: string, errors: string[]): string {
  const value = d[field];
  if (typeof value !== 'string' || value.length === 0) {
    errors.push(`[${ctx}] ${field}: missing or not a string`);
    return '';
  }
  const opt = options.find((o) => o.id === value);
  if (!opt) {
    errors.push(`[${ctx}] ${field}: '${value}' does not reference any option`);
    return value;
  }
  if (opt.stage !== stage) {
    errors.push(`[${ctx}] ${field}: option '${value}' has stage '${opt.stage}', expected '${stage}'`);
  }
  if (opt.tag === 'not_indicated') {
    errors.push(`[${ctx}] ${field}: option '${value}' is tagged not_indicated and cannot be the correct answer`);
  }
  return value;
}

/** Loads `field` as an array of objects with the given string fields plus source_page. */
function loadPages<T extends PageText>(
  d: Rec,
  field: string,
  textFields: readonly string[],
  out: T[],
  ctx: string,
  errors: string[],
  allowEmpty: boolean,
): void {
  if (allowEmpty && !(field in d)) return;
  const raw = d[field];
  if (!Array.isArray(raw)) {
    errors.push(`[${ctx}] ${field}: must be an array`);
    return;
  }
  if (raw.length === 0) {
    if (!allowEmpty) errors.push(`[${ctx}] ${field}: must be a non-empty array`);
    return;
  }
  raw.forEach((item: unknown, index: number) => {
    const where = `[${ctx}] ${field}[${index}]`;
    if (!isRec(item)) {
      errors.push(`${where}: must be an object`);
      return;
    }
    const entry: Rec = {};
    for (const tf of textFields) entry[tf] = reqString(item, tf, where, errors);
    entry['source_page'] = checkPage(item, where, errors);
    out.push(entry as unknown as T);
  });
}

function build(raw: unknown): CaseLoadResult {
  const errors: string[] = [];
  if (!isRec(raw)) {
    return { ok: false, errors: ['[<no id>] case: must be a JSON object'], data: null };
  }
  const d = raw;
  let id = '';
  if (typeof d['id'] === 'string' && d['id'].length > 0) id = d['id'];
  else errors.push('[<no id>] id: missing or not a non-empty string');
  const ctx = id.length > 0 ? id : '<no id>';

  const title_th = reqString(d, 'title_th', `[${ctx}]`, errors);
  const vignette_th = reqString(d, 'vignette_th', `[${ctx}]`, errors);
  let action_budget = 0;
  const ab = d['action_budget'];
  if (isWholeNumber(ab) && ab > 0) action_budget = ab;
  else errors.push(`[${ctx}] action_budget: must be a positive integer`);

  const options: CaseOption[] = [];
  loadOptions(d, options, ctx, errors);
  for (const o of options) {
    for (const r of o.requires_before ?? []) {
      if (r === o.id) errors.push(`[${ctx}] options[${o.id}] requires_before: cannot require itself`);
      else if (!options.some((x) => x.id === r)) errors.push(`[${ctx}] options[${o.id}] requires_before: '${r}' does not reference any option`);
    }
  }
  const correct_diagnosis_id = checkCorrectId(d, 'correct_diagnosis_id', 'diagnosis', options, ctx, errors);
  const correct_treatment_id = checkCorrectId(d, 'correct_treatment_id', 'treatment', options, ctx, errors);
  const delay_outcomes: PageText[] = [];
  loadPages(d, 'delay_outcomes', ['text_th'], delay_outcomes, ctx, errors, true);
  const summary_points: SummaryPoint[] = [];
  loadPages(d, 'summary_points', ['text_th', 'quote_en'], summary_points, ctx, errors, false);

  let extra_references: string[] = [];
  if ('extra_references' in d) {
    const er = d['extra_references'];
    if (!Array.isArray(er) || !er.every((x): x is string => typeof x === 'string' && x.length > 0)) {
      errors.push(`[${ctx}] extra_references: must be an array of non-empty strings`);
    } else {
      extra_references = [...er];
    }
  }

  if (errors.length > 0) return { ok: false, errors, data: null };
  return {
    ok: true,
    errors,
    data: {
      id, title_th, vignette_th, action_budget, options, correct_diagnosis_id, correct_treatment_id, delay_outcomes, summary_points,
      ...(extra_references.length > 0 ? { extra_references } : {}),
    },
  };
}

/** Validate raw parsed JSON into CaseData. Never throws. */
export function loadCase(raw: unknown): CaseLoadResult {
  try {
    return build(raw);
  } catch (e) {
    return { ok: false, errors: [`[<no id>] case: unexpected failure while loading (${show(e instanceof Error ? e.message : e)})`], data: null };
  }
}
