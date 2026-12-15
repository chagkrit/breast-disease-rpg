// End-of-case summary (with Case Rank & RPG Stat Upgrade). Text via textContent only.
import type { CaseData } from '../data/caseTypes';
import type { CaseOutcome } from '../rules/caseSession';
import { computeRank, MAX_STAT_LEVEL, type RpgProfile, type StatKey } from '../rules/rpgStats';
import { TEXTBOOK_REFERENCE } from '../data/textbookRef';
import { sfx } from './sfx';
import './styles.css';

export interface SummaryRpgOptions {
  rpg: RpgProfile;
  onUpgradeStat: (key: StatKey) => void;
}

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
  rpgOpts?: SummaryRpgOptions,
): () => void {
  const screen = el('div', 'mn-root', 'summary');
  const panel = el('div', 'mn-panel mn-summary');

  const rank = computeRank(outcome);
  const titleRow = el('div', 'mn-summary-head');
  titleRow.append(
    el('h1', 'mn-title', undefined, `สรุปเคส: ${data.title_th}`),
    el('span', `rpg-rank rpg-rank-lg rpg-rank-${rank}`, 'case-rank', rank),
  );
  panel.append(titleRow);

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

  if (rpgOpts !== undefined && rpgOpts.rpg.unspentPoints > 0) {
    const upCard = el('div', 'rpg-summary-up', 'summary-upgrade');
    upCard.append(el('div', 'rpg-summary-up-title', undefined, `คุณมีแต้มอัปสเตตัสแพทย์ +${rpgOpts.rpg.unspentPoints} แต้ม:`));
    const upRow = el('div', 'mn-row');
    const defs: [StatKey, string][] = [
      ['empathy', 'Empathy'],
      ['diagnosticEye', 'Diagnostic Eye'],
      ['clinicalLogic', 'Clinical Logic'],
    ];
    for (const [k, label] of defs) {
      const cur = rpgOpts.rpg.stats[k];
      if (cur >= MAX_STAT_LEVEL) continue;
      const b = el('button', 'mn-btn rpg-up-btn', `summary-upgrade-${k}`, `+ ${label} (Lv.${cur} → ${cur + 1})`);
      b.type = 'button';
      b.addEventListener('click', () => { sfx.levelUp(); rpgOpts.onUpgradeStat(k); });
      upRow.append(b);
    }
    upCard.append(upRow);
    panel.append(upCard);
  }

  // owner 2026-11-03: a choice with its own consequence (e.g. BCS decoy -> local recurrence) shows only that, not the generic delay text
  if (outcome.delay_steps > 0 && outcome.consequences.length === 0) panel.append(el('p', 'mn-delay', 'delay', outcome.delay_text_th));
  for (const c of outcome.consequences) {
    const p = el('p', 'mn-delay', 'consequence');
    p.append(el('span', '', undefined, c.text_th), ' ', el('small', 'cs-page', undefined, `หน้า ${c.source_page}`));
    panel.append(p);
  }

  if (outcome.reasons.length > 0) {
    panel.append(el('h2', 'mn-h2', undefined, 'สิ่งที่ควรทบทวน'));
    const ul = el('ul', 'mn-list');
    for (const r of outcome.reasons) {
      const li = el('li', '', 'reason');
      li.append(el('span', '', undefined, r.text_th), ' ', el('small', 'cs-page', undefined, `หน้า ${r.source_page}`));
      ul.append(li);
    }
    panel.append(ul);
  }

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
