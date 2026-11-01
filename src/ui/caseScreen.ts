// Case screen: Thai HTML overlay on top of the 3D exam room, wired to the rules engine (Task 8).
// All text comes from case data (set via textContent, never innerHTML). The caller owns the room.
import type { CaseData, CaseOption, SceneCue, Stage, Teammate } from '../data/caseTypes';
import { STAGES } from '../data/caseTypes';
import { CaseSession, type CaseOutcome } from '../rules/caseSession';
import type { Tuning } from '../rules/tuning';
import type { ExamRoom } from '../scene/examRoom';
import {
  PANEL_WIDTH_CSS,
  PANEL_WIDTH_VAR,
  PHONE_MENU_MAX_CSS,
  PHONE_MENU_MAX_DVH_CSS,
  PHONE_MENU_MAX_DVH_VAR,
  PHONE_MENU_MAX_VAR,
  PHONE_OPTS_MAX_CSS,
  PHONE_OPTS_MAX_DVH_CSS,
  PHONE_OPTS_MAX_DVH_VAR,
  PHONE_OPTS_MAX_VAR,
  bottomInsetPx,
  panelInsetPx,
} from '../scene/viewInset';
import { applyMenuState } from './menuToggle';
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

/** Orbit-view labels (owner 2026-11-01). */
export const VIEW_RESET_TH = '⟲ กลับมุมแพทย์';
export const VIEW_HINT_TH = 'ลากภาพเพื่อหมุนดูรอบตัวผู้ป่วย';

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
  screen.style.setProperty(PANEL_WIDTH_VAR, PANEL_WIDTH_CSS);
  screen.style.setProperty(PHONE_MENU_MAX_VAR, PHONE_MENU_MAX_CSS);
  screen.style.setProperty(PHONE_OPTS_MAX_VAR, PHONE_OPTS_MAX_CSS);
  screen.style.setProperty(PHONE_MENU_MAX_DVH_VAR, PHONE_MENU_MAX_DVH_CSS);
  screen.style.setProperty(PHONE_OPTS_MAX_DVH_VAR, PHONE_OPTS_MAX_DVH_CSS);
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
  // Collapsed (cs-empty) whenever it has no text: an empty bar is only a stray border (reviewer,
  // Task 11d). It stays in the accessibility tree (not display:none) so aria-live keeps announcing.
  const result = el('div', 'cs-result', 'result');
  result.setAttribute('aria-live', 'polite');
  const groups = el('div', 'cs-groups', 'groups');
  const optsRow = el('div', 'cs-opts', 'options');
  // Phones: one button collapses the whole menu so the patient fills the screen (hidden >= 900px by CSS).
  const menuToggle = el('button', 'cs-btn cs-menu-toggle', 'menu-toggle');
  menuToggle.type = 'button';
  let menuCollapsed = false;
  applyMenuState(bottom, menuToggle, menuCollapsed);
  menuToggle.addEventListener('click', () => {
    menuCollapsed = !menuCollapsed;
    applyMenuState(bottom, menuToggle, menuCollapsed);
    syncInset();
  });
  bottom.append(menuToggle, result, groups, optsRow);

  // Speech bubbles (spec §18): patient bubble near the head, doctor bubble above the menu.
  const patientLive = el('div', 'cs-bubble-zone', 'bubble-zone-patient');
  patientLive.setAttribute('aria-live', 'polite');
  const doctorLive = el('div', 'cs-doctor-zone', 'bubble-zone-doctor');
  doctorLive.setAttribute('aria-live', 'polite');
  // Both zones live in the bottom menu: narrow screens pin the patient zone near the head (fixed),
  // wide screens stack them at the top of the right-side panel (styles.css).
  menuToggle.after(patientLive, doctorLive);

  // Conversation log (every accepted choice, all stages).
  const logBtn = el('button', 'cs-btn cs-log-btn', 'log-button', 'ประวัติบทสนทนา');
  logBtn.type = 'button';
  const logEntries: { opt: CaseOption }[] = [];
  let logPanel: HTMLElement | null = null;
  let logList: HTMLElement | null = null;

  function appendLogEntry(o: CaseOption, list: HTMLElement): void {
    const li = el('li', 'cs-log-entry', 'log-entry');
    li.append(
      el('b', 'cs-log-stage', undefined, STAGE_LABELS_TH[o.stage]),
      ' · ',
      el('span', 'cs-log-label', undefined, o.label_th),
      el('div', 'cs-log-result', undefined, o.result_th),
    );
    list.append(li);
  }
  function onKeydown(e: KeyboardEvent): void {
    if (e.key === 'Escape') closeLog();
  }
  let bottomObserver: ResizeObserver | undefined;
  function syncBottom(): void {
    screen.style.setProperty('--cs-bottom-h', `${bottom.offsetHeight}px`);
  }
  function closeLog(): void {
    document.removeEventListener('keydown', onKeydown);
    window.removeEventListener('resize', syncBottom);
    bottomObserver?.disconnect();
    bottomObserver = undefined;
    logPanel?.remove();
    logPanel = null;
    logList = null;
    logBtn.setAttribute('aria-expanded', 'false');
  }
  function openLog(): void {
    if (logPanel !== null) return;
    logPanel = el('div', 'cs-log', 'log-panel');
    logPanel.setAttribute('role', 'dialog');
    logPanel.setAttribute('aria-label', 'ประวัติบทสนทนา');
    const head = el('div', 'cs-log-head');
    const close = el('button', 'cs-btn cs-log-close', 'log-close', 'ปิด');
    close.type = 'button';
    close.addEventListener('click', closeLog);
    head.append(el('b', '', undefined, 'ประวัติบทสนทนา'), close);
    logList = el('ol', 'cs-log-list');
    for (const e of logEntries) appendLogEntry(e.opt, logList);
    logPanel.append(head, logList);
    screen.append(logPanel);
    document.addEventListener('keydown', onKeydown);
    syncBottom();
    window.addEventListener('resize', syncBottom);
    if (typeof ResizeObserver !== 'undefined') {
      bottomObserver = new ResizeObserver(syncBottom);
      bottomObserver.observe(bottom);
    }
    logBtn.setAttribute('aria-expanded', 'true');
  }
  logBtn.setAttribute('aria-expanded', 'false');
  logBtn.addEventListener('click', () => (logPanel === null ? openLog() : closeLog()));

  function showBubbles(o: CaseOption, text: string): void {
    doctorLive.replaceChildren(el('div', 'cs-bubble cs-bubble-doctor', 'bubble-doctor', o.label_th));
    const pb = el('div', 'cs-bubble cs-bubble-patient', 'bubble-patient');
    pb.append(el('span', 'cs-bubble-text', undefined, text));
    patientLive.replaceChildren(pb);
  }

  screen.append(top, logBtn);
  // Orbit view (owner 2026-11-01): a hint until the player first drags, then a button back to the doctor's view.
  if (room !== null) {
    const viewBtn = el('button', 'cs-btn cs-view-btn', 'view-reset', VIEW_RESET_TH);
    viewBtn.type = 'button';
    viewBtn.hidden = true;
    const viewHint = el('div', 'cs-view-hint', 'view-hint', VIEW_HINT_TH);
    viewBtn.addEventListener('click', () => {
      try {
        room.resetOrbit();
      } catch {
        /* a broken room must never strand the case */
      }
    });
    try {
      room.onOrbitChange((orbited) => {
        viewBtn.hidden = !orbited;
        if (orbited) viewHint.hidden = true;
      });
      screen.append(viewHint, viewBtn);
    } catch {
      /* room without an orbit view (or broken): no hint, no button */
    }
  }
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
    // Page references are shown only on the end-of-case summary (owner 2026-11-01).
    if (opt !== null && opt.teammate !== '') result.append(' ', el('b', 'cs-team', undefined, `${TEAMMATE_NAMES_TH[opt.teammate]}`));
    // History answers live in the speech bubbles, so the bar would otherwise render empty.
    result.classList.toggle('cs-empty', (result.textContent ?? '').trim() === '');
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
    if (o.stage === 'history') {
      showBubbles(o, r.result_th);
      showResult('', o, r.penalized); // the bubble carries the answer; the result line stays empty
    } else showResult(r.result_th, o, r.penalized);
    logEntries.push({ opt: o });
    if (logList !== null) appendLogEntry(o, logList);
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

  // Wide screens: the menu is a right-side panel, so tell the room to centre the patient in the free area.
  const syncInset = (): void => {
    screen.style.setProperty('--cs-bottom-h', `${bottom.offsetHeight}px`); // phones: log button sits just above the menu
    try {
      room?.setViewInset(panelInsetPx(window.innerWidth));
      room?.setBottomInset(bottomInsetPx(bottom.offsetHeight, window.innerWidth, window.innerHeight));
    } catch {
      /* a broken room must never strand the case */
    }
  };
  syncInset();
  window.addEventListener('resize', syncInset);
  // The menu's height changes with its content (results, options, collapse): re-frame the patient.
  let insetObserver: ResizeObserver | undefined;
  if (typeof ResizeObserver !== 'undefined') {
    insetObserver = new ResizeObserver(syncInset);
    insetObserver.observe(bottom);
  }

  return () => {
    if (!mounted && !screen.isConnected) return;
    mounted = false;
    window.removeEventListener('resize', syncInset);
    insetObserver?.disconnect();
    try {
      room?.setViewInset(0);
      room?.setBottomInset(0);
      room?.onOrbitChange(() => {}); // the screen's button is gone
      room?.resetOrbit(); // the next case starts from the doctor's view
    } catch {
      /* ignore */
    }
    closeLog();
    if (timer !== undefined) clearTimeout(timer);
    screen.remove();
  };
}
