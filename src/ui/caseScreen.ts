// Case screen: Thai HTML overlay on top of the 3D exam room, wired to the rules engine (Task 8).
// All text comes from case data (set via textContent, never innerHTML). The caller owns the room.
import type { CaseData, CaseOption, SceneCue, Stage, Teammate } from '../data/caseTypes';
import { STAGES } from '../data/caseTypes';
import { CaseSession, type CaseOutcome } from '../rules/caseSession';
import type { Tuning } from '../rules/tuning';
import type { ExamRoom } from '../scene/examRoom';
import './styles.css';

export const NO_3D_NOTICE_TH = 'ไม่สามารถแสดงภาพ 3 มิติได้ เล่นต่อด้วยข้อความ';
export const STAGE_LABELS_TH: Record<Stage, string> = {
  history: 'ซักประวัติ',
  exam: 'ตรวจร่างกาย',
  order: 'สั่งตรวจ',
  diagnosis: 'วินิจฉัย',
  treatment: 'รักษา',
};
export const TEAMMATE_NAMES_TH: Record<Exclude<Teammate, ''>, string> = {
  radiologist: 'รังสีแพทย์',
  pathologist: 'พยาธิแพทย์',
};
/** Longest wait for the final cue animation before onFinished fires. */
export const FINISH_WAIT_MS = 2000;

const MARKER_CUES: readonly SceneCue[] = ['palpate_breast', 'palpate_axilla', 'inspect'];
const PALPATE_CUES: readonly SceneCue[] = ['palpate_breast', 'palpate_axilla'];

/** Current progress shown in the HUD (Task 9 passes it). Defaults: Lv 1, 0 XP, นพ. */
export interface HudInfo {
  xp: number;
  level: number;
  title: 'นพ.' | 'พญ.';
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, role?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (role) e.dataset.role = role;
  if (text !== undefined) e.textContent = text;
  return e;
}

/**
 * Mount the case screen into `root`. Does NOT create or dispose `room` (null = text-only play).
 * `onFinished` fires exactly once after the final choice (waits for the room cue, max 2 s),
 * unless the screen was unmounted first. Returns an unmount function (removes DOM + listeners only).
 */
export function mountCaseScreen(
  root: HTMLElement,
  data: CaseData,
  tuning: Tuning,
  room: ExamRoom | null,
  onFinished: (o: CaseOutcome) => void,
  hud: HudInfo = { xp: 0, level: 1, title: 'นพ.' },
): () => void {
  const session = new CaseSession(data, tuning);
  let active: Stage = 'history';
  let mounted = true;
  let finishScheduled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const screen = el('div', 'cs-root');
  const top = el('div', 'cs-hud');
  const stabChip = el('div', 'cs-chip');
  stabChip.append(el('span', '', undefined, 'เสถียรภาพผู้ป่วย '));
  const bar = el('span', 'cs-bar', 'stability-bar');
  bar.setAttribute('role', 'progressbar');
  bar.setAttribute('aria-label', 'เสถียรภาพผู้ป่วย');
  bar.setAttribute('aria-valuemin', '0');
  const fill = el('i', 'cs-bar-fill');
  bar.append(fill);
  const stabText = el('b', '', 'stability');
  stabChip.append(bar, stabText);
  const budgetChip = el('div', 'cs-chip');
  const budgetText = el('b', '', 'budget');
  budgetChip.append(el('span', '', undefined, 'งบการกระทำ '), budgetText, el('span', '', undefined, `/${Math.max(0, Math.trunc(data.action_budget))}`));
  const whoChip = el('div', 'cs-chip');
  const title = el('b', '', 'title', hud.title);
  const level = el('span', '', 'level', `Lv ${hud.level} · XP ${hud.xp}`);
  whoChip.append(title, ' ', level);
  top.append(stabChip, budgetChip, whoChip);

  const notice = el('div', 'cs-notice', 'notice', NO_3D_NOTICE_TH);
  notice.setAttribute('role', 'status');

  const bottom = el('div', 'cs-bottom');
  const result = el('div', 'cs-result', 'result');
  result.setAttribute('aria-live', 'polite');
  const groups = el('div', 'cs-groups', 'groups');
  const optsRow = el('div', 'cs-opts', 'options');
  bottom.append(result, groups, optsRow);

  screen.append(top);
  if (room === null) screen.append(notice);
  screen.append(bottom);

  const groupBtns = new Map<Stage, HTMLButtonElement>();
  for (const s of STAGES) {
    const b = el('button', 'cs-btn cs-group', 'group', STAGE_LABELS_TH[s]);
    b.type = 'button';
    b.addEventListener('click', () => {
      active = s;
      renderGroups();
      renderOptions();
    });
    groupBtns.set(s, b);
    groups.append(b);
  }

  function showResult(text: string, opt: CaseOption | null, penalized: boolean): void {
    result.replaceChildren();
    result.classList.toggle('cs-penalized', penalized);
    result.append(el('span', 'cs-result-text', undefined, text));
    if (opt !== null) {
      if (opt.teammate !== '') result.append(' ', el('b', 'cs-team', undefined, `${TEAMMATE_NAMES_TH[opt.teammate]}`));
      result.append(' ', el('small', 'cs-page', undefined, `— Sabiston Ch.68 หน้า ${opt.source_page}`));
    }
  }

  function renderHud(): void {
    const st = session.outcome().stability;
    stabText.textContent = ` ${st}`;
    bar.setAttribute('aria-valuenow', String(st));
    bar.setAttribute('aria-valuemax', String(tuning.stability_start));
    const pct = tuning.stability_start > 0 ? Math.max(0, Math.min(100, (st / tuning.stability_start) * 100)) : 0;
    fill.style.width = `${pct}%`;
    budgetText.textContent = String(session.remainingBudget());
  }

  function renderGroups(): void {
    for (const [s, b] of groupBtns) b.setAttribute('aria-pressed', String(s === active));
  }

  function renderOptions(): void {
    optsRow.replaceChildren();
    const chosen = new Set(session.chosenIds());
    const over = session.isFinished();
    for (const o of data.options) {
      if (o.stage !== active) continue;
      const isDone = chosen.has(o.id);
      const b = el('button', 'cs-btn cs-opt' + (isDone ? ' done' : ''), 'option', (isDone ? '✓ ' : '') + o.label_th);
      b.type = 'button';
      b.dataset.optionId = o.id;
      if (isDone || over) b.setAttribute('aria-disabled', 'true');
      b.addEventListener('click', () => choose(o));
      optsRow.append(b);
    }
  }

  function choose(o: CaseOption): void {
    if (!mounted || session.isFinished()) return;
    if (session.chosenIds().includes(o.id)) return;
    const r = session.choose(o.id);
    showResult(r.result_th, o, r.penalized);
    renderHud();
    let cueDone: Promise<void> | void = undefined;
    if (room !== null) {
      try {
        room.clearMarkers();
        const side = PALPATE_CUES.includes(r.scene_cue) ? 'R' : undefined;
        if (MARKER_CUES.includes(r.scene_cue)) room.showMarker(r.scene_cue, side);
        cueDone = room.playCue(r.scene_cue, side);
      } catch {
        cueDone = undefined; // a broken room must never strand the case
      }
    }
    renderOptions();
    if (r.finished && !finishScheduled) {
      finishScheduled = true;
      let fired = false;
      const once = (): void => {
        if (fired) return;
        fired = true;
        if (timer !== undefined) clearTimeout(timer);
        if (mounted) onFinished(session.outcome());
      };
      timer = setTimeout(once, cueDone === undefined ? 0 : FINISH_WAIT_MS);
      if (cueDone !== undefined) cueDone.then(once, once);
    }
  }

  renderGroups();
  renderOptions();
  renderHud();
  showResult(data.vignette_th, null, false);
  root.append(screen);

  return () => {
    if (!mounted && !screen.isConnected) return;
    mounted = false;
    if (timer !== undefined) clearTimeout(timer);
    screen.remove();
  };
}
