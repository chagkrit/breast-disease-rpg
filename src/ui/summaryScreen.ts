// End-of-case summary (Task 9). Text via textContent only.
import type { CaseData } from '../data/caseTypes';
import type { CaseOutcome } from '../rules/caseSession';
import { correctSteps } from '../rules/correctSteps';
import { TEXTBOOK_REFERENCE } from '../data/textbookRef';
import './styles.css';

const KIND_BADGE_TH = { wrong: 'ตอบผิด', out_of_order: 'ทำผิดลำดับ', missed: 'ไม่ได้ทำ' } as const;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, role?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (role) e.dataset.role = role;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function mountSummary(
  root: HTMLElement,
  data: CaseData,
  outcome: CaseOutcome,
  newXp: number,
  level: number,
  onNext: () => void,
  onReplay: () => void,
): () => void {
  const screen = el('div', 'mn-root', 'summary');
  const panel = el('div', 'mn-panel mn-summary');
  panel.append(el('h1', 'mn-title', undefined, `สรุปเคส: ${data.title_th}`));

  const results = el('div', 'mn-results');
  results.append(
    el('div', outcome.diagnosis_correct ? 'mn-ok' : 'mn-bad', 'dx-result', `การวินิจฉัย: ${outcome.diagnosis_correct ? 'ถูกต้อง' : 'ยังไม่ถูกต้อง'}`),
    el('div', outcome.treatment_correct ? 'mn-ok' : 'mn-bad', 'tx-result', `การรักษา: ${outcome.treatment_correct ? 'ถูกต้อง' : 'ยังไม่ถูกต้อง'}`),
  );
  panel.append(results);

  const sign = outcome.xp_delta > 0 ? '+' : '';
  const stats = el('div', 'mn-stats');
  stats.append(
    el('span', '', 'xp-delta', `XP รอบนี้ ${sign}${outcome.xp_delta}`),
    ' · ',
    el('span', '', 'xp-total', `XP รวม ${newXp}`),
    ' · ',
    el('span', '', 'level', `เลเวล ${level}`),
    ' · ',
    el('span', '', 'stability', `เสถียรภาพผู้ป่วย ${outcome.stability}`),
  );
  panel.append(stats);

  // owner 2026-11-03: a choice with its own consequence (e.g. BCS decoy -> local recurrence) shows only that, not the generic delay text
  if (outcome.delay_steps > 0 && outcome.consequences.length === 0) panel.append(el('p', 'mn-delay', 'delay', outcome.delay_text_th));
  for (const c of outcome.consequences) {
    const p = el('p', 'mn-delay', 'consequence');
    p.append(el('span', '', undefined, c.text_th), ' ', el('small', 'cs-page', undefined, `หน้า ${c.source_page}`));
    panel.append(p);
  }

  panel.append(el('h2', 'mn-h2', undefined, 'สิ่งที่คุณตอบไม่ถูกต้อง'));
  if (outcome.review.length === 0) {
    panel.append(el('p', 'mn-ok', 'review-empty', 'ไม่มีข้อที่ตอบผิด'));
  } else {
    const ul = el('ul', 'mn-list');
    ul.dataset.role = 'review-wrong';
    for (const r of outcome.review) {
      const li = el('li', '', 'reason');
      li.dataset.kind = r.kind;
      li.append(el('span', 'mn-badge', 'kind-badge', KIND_BADGE_TH[r.kind]), ' ', el('strong', '', undefined, r.label_th), ' ', el('small', 'cs-page', undefined, `หน้า ${r.source_page}`));
      if (r.reason_th !== '') li.append(el('blockquote', 'mn-quote', undefined, r.reason_th));
      ul.append(li);
    }
    panel.append(ul);
  }

  panel.append(el('h2', 'mn-h2', undefined, 'ขั้นตอนที่ควรทำในเคสนี้'));
  const steps = el('ol', 'mn-list mn-steps', 'correct-steps');
  for (const o of correctSteps(data)) {
    // an acceptable treatment ends the case as correct without choosing the `required` one
    const done =
      outcome.chosen_ids.includes(o.id) ||
      (o.id === data.correct_treatment_id && outcome.treatment_correct) ||
      (o.id === data.correct_diagnosis_id && outcome.diagnosis_correct);
    const li = el('li', done ? 'mn-ok' : 'mn-bad', 'step');
    li.dataset.done = String(done);
    li.append(el('span', '', undefined, `${done ? '✓' : '✗'} ${o.label_th}`), ' ', el('small', 'cs-page', undefined, `หน้า ${o.source_page}`));
    steps.append(li);
  }
  panel.append(steps);

  panel.append(el('h2', 'mn-h2', undefined, 'ประเด็นสำคัญ (Sabiston Ch.68)'));
  const pts = el('ul', 'mn-list');
  for (const p of data.summary_points) {
    const li = el('li', '', 'summary-point');
    li.append(el('span', '', undefined, p.text_th), ' ', el('small', 'cs-page', undefined, `หน้า ${p.source_page}`), el('blockquote', 'mn-quote', undefined, p.quote_en));
    pts.append(li);
  }
  panel.append(pts);

  panel.append(el('h2', 'mn-h2', undefined, 'อ้างอิง'));
  panel.append(el('p', 'mn-ref', 'textbook-ref', TEXTBOOK_REFERENCE));
  for (const ref of data.extra_references ?? []) panel.append(el('p', 'mn-ref', 'extra-ref', ref));

  const row = el('div', 'mn-row');
  const next = el('button', 'mn-btn', 'next', 'เคสถัดไป');
  next.type = 'button';
  next.addEventListener('click', onNext);
  const replay = el('button', 'mn-btn', 'replay', 'เล่นเคสนี้ซ้ำ');
  replay.type = 'button';
  replay.addEventListener('click', onReplay);
  row.append(next, replay);
  panel.append(row);

  screen.append(panel);
  root.append(screen);
  return () => screen.remove();
}
