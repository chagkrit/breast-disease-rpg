// Case screen: 3D Clinical Investigation RPG overlay on top of the 3D exam room (or 2.5D SVG fallback).
// Wired to the real CaseSession rules engine + Clue Bag + Interactive Medical Diagrams + Clinical Confrontation.
// All text comes from case data (set via textContent, never innerHTML). The caller owns the room.
import type { CaseData, CaseOption, SceneCue, Stage, Teammate } from '../data/caseTypes';
import { STAGES } from '../data/caseTypes';
import { INVESTIGATION_BY_CASE } from '../data/investigationData';
import { CaseSession, type CaseOutcome } from '../rules/caseSession';
import type { RpgStats } from '../rules/rpgStats';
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
import { openBreastExamModal, openOrderDiagramModal } from './diagramsModal';
import { createFallbackScene, type FallbackFocus, type FallbackSceneHandle } from './fallbackScene';
import { applyMenuState } from './menuToggle';
import { sfx } from './sfx';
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
  rpgStats?: RpgStats;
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
 * Mount the case screen into `root`. Does NOT create or dispose `room` (null = 2.5D fallback + text).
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
  const inv = INVESTIGATION_BY_CASE[data.id];
  const rpgStats: RpgStats = hud.rpgStats ?? { empathy: 1, diagnosticEye: 1, clinicalLogic: 1 };

  let active: Stage = 'history';
  let mounted = true;
  let finishScheduled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let activeModalClose: (() => void) | null = null;
  let confrontationCleared = 0;

  // Apply case-specific 3D patient look when room is present
  if (room !== null && inv !== undefined) {
    try {
      room.setPatientLook(inv.patientLook);
    } catch {
      /* ignore broken room look setter */
    }
  }

  const screen = el('div', 'cs-root');
  screen.style.setProperty(PANEL_WIDTH_VAR, PANEL_WIDTH_CSS);
  screen.style.setProperty(PHONE_MENU_MAX_VAR, PHONE_MENU_MAX_CSS);
  screen.style.setProperty(PHONE_OPTS_MAX_VAR, PHONE_OPTS_MAX_CSS);
  screen.style.setProperty(PHONE_MENU_MAX_DVH_VAR, PHONE_MENU_MAX_DVH_CSS);
  screen.style.setProperty(PHONE_OPTS_MAX_DVH_VAR, PHONE_OPTS_MAX_DVH_CSS);

  // 2.5D Stylized Fallback Scene when 3D WebGL room is unavailable
  let fallback: FallbackSceneHandle | null = null;
  if (room === null) {
    const look = inv?.patientLook ?? { gownColor: '#7eb7d9', hairColor: '#242024', skinColor: '#f1c7a6' };
    fallback = createFallbackScene(look);
    screen.append(fallback.el);
  }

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

  const muteBtn = el('button', 'cs-btn cs-mute-btn', 'mute-toggle', sfx.isMuted() ? '🔇' : '🔊');
  muteBtn.type = 'button';
  muteBtn.setAttribute('aria-label', 'เปิดหรือปิดเสียง');
  muteBtn.addEventListener('click', () => {
    const muted = sfx.toggleMute();
    muteBtn.textContent = muted ? '🔇' : '🔊';
  });

  top.append(stabChip, budgetChip, whoChip, muteBtn);

  const notice = el('div', 'cs-notice', 'notice', NO_3D_NOTICE_TH);
  notice.setAttribute('role', 'status');

  const bottom = el('div', 'cs-bottom');
  const result = el('div', 'cs-result', 'result');
  result.setAttribute('aria-live', 'polite');
  const groups = el('div', 'cs-groups', 'groups');
  const optsRow = el('div', 'cs-opts', 'options');

  // Investigation RPG Action Strip (Clue Bag + Interactive Diagram + Clinical Confrontation)
  const invBar = el('div', 'inv-toolbar', 'inv-toolbar');
  const clueBagBtn = el('button', 'cs-btn inv-tool-btn inv-bag-btn', 'clue-bag-btn', 'เบาะแส (0)');
  clueBagBtn.type = 'button';
  invBar.append(clueBagBtn);

  let examDiagramBtn: HTMLButtonElement | null = null;
  if (inv !== undefined) {
    examDiagramBtn = el('button', 'cs-btn inv-tool-btn inv-diag-btn', 'exam-diagram-btn', 'แผนภาพตรวจเต้านม');
    examDiagramBtn.type = 'button';
    examDiagramBtn.addEventListener('click', () => {
      sfx.click();
      closeActiveModal();
      activeModalClose = openBreastExamModal(
        screen,
        inv.examDiagram.targetZone,
        inv.examDiagram.zoneFindings,
        rpgStats.diagnosticEye,
      );
    });
    invBar.append(examDiagramBtn);

    const confBtn = el('button', 'cs-btn inv-tool-btn inv-conf-btn', 'confrontation-btn', 'ยื่นหลักฐาน!');
    confBtn.type = 'button';
    confBtn.addEventListener('click', () => openConfrontationModal());
    invBar.append(confBtn);
  }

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
  bottom.append(menuToggle, result, invBar, groups, optsRow);

  // Speech bubbles (spec §18): patient bubble near the head, doctor bubble above the menu.
  const patientLive = el('div', 'cs-bubble-zone', 'bubble-zone-patient');
  patientLive.setAttribute('aria-live', 'polite');
  const doctorLive = el('div', 'cs-doctor-zone', 'bubble-zone-doctor');
  doctorLive.setAttribute('aria-live', 'polite');
  menuToggle.after(patientLive, doctorLive);

  // Collected Clue Cards (auto-populated from accepted history/exam/order choices)
  const clues: CaseOption[] = [];

  // Conversation log (every accepted choice, all stages).
  const logBtn = el('button', 'cs-btn cs-log-btn', 'log-button', 'ประวัติบทสนทนา');
  logBtn.type = 'button';
  const logEntries: { opt: CaseOption }[] = [];
  let logPanel: HTMLElement | null = null;
  let logList: HTMLElement | null = null;

  function closeActiveModal(): void {
    activeModalClose?.();
    activeModalClose = null;
  }

  function showToast(text: string, tone: 'clue' | 'warn' | 'gold' = 'clue'): void {
    const t = el('div', `inv-toast inv-toast-${tone}`, undefined, text);
    screen.append(t);
    setTimeout(() => t.remove(), 2400);
  }

  function updateClueBagLabel(): void {
    clueBagBtn.textContent = `เบาะแส (${clues.length})`;
  }

  function openClueBagModal(): void {
    sfx.click();
    closeActiveModal();
    const backdrop = el('div', 'inv-modal-backdrop', 'clue-bag-modal');
    const card = el('div', 'inv-modal-card');
    const head = el('div', 'inv-modal-head');
    const titleWrap = el('div', '');
    titleWrap.append(
      el('h3', 'inv-modal-title', `กระเป๋าเบาะแส (${clues.length} ใบ)`),
      el('p', 'inv-modal-sub', 'หลักฐานที่รวบรวมจากการซักประวัติ ตรวจร่างกาย และสั่งตรวจ'),
    );
    const closeBtn = el('button', 'cs-btn inv-close-btn', undefined, 'ปิด');
    closeBtn.type = 'button';
    head.append(titleWrap, closeBtn);

    const body = el('div', 'inv-clue-list');
    if (inv !== undefined && rpgStats.empathy >= 2) {
      const empCard = el('div', 'inv-clue-item inv-clue-empathy');
      empCard.append(
        el('div', 'inv-clue-tag', undefined, `Empathy Lv.${rpgStats.empathy} Insight`),
        el('div', 'inv-clue-text', undefined, inv.empathyInsight),
      );
      body.append(empCard);
    }

    if (clues.length === 0) {
      body.append(el('p', 'inv-empty', undefined, 'ยังไม่มีเบาะแส — ซักประวัติ ตรวจร่างกาย หรือสั่งตรวจเพื่อเก็บหลักฐานครับ'));
    } else {
      for (const c of clues) {
        const item = el('div', 'inv-clue-item');
        const headRow = el('div', 'inv-clue-head');
        headRow.append(
          el('span', `inv-clue-badge inv-cat-${c.stage}`, undefined, STAGE_LABELS_TH[c.stage]),
          el('strong', 'inv-clue-title', undefined, c.label_th),
        );
        item.append(headRow, el('div', 'inv-clue-text', undefined, c.result_th));
        const diagKind = inv?.orderDiagrams[c.id];
        if (diagKind) {
          const viewImg = el('button', 'cs-btn inv-mini-btn', undefined, 'ดูภาพตรวจ');
          viewImg.type = 'button';
          viewImg.addEventListener('click', () => {
            closeActiveModal();
            activeModalClose = openOrderDiagramModal(screen, diagKind, c.label_th, c.result_th, rpgStats.diagnosticEye);
          });
          item.append(viewImg);
        }
        body.append(item);
      }
    }

    card.append(head, body);
    backdrop.append(card);
    screen.append(backdrop);

    const close = (): void => backdrop.remove();
    closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    activeModalClose = close;
  }

  function openConfrontationModal(): void {
    if (!inv || inv.confrontations.length === 0) return;
    if (clues.length < 2) {
      sfx.warn();
      showToast('เก็บเบาะแสอย่างน้อย 2 ใบก่อนเข้าสู่ช่วงยื่นหลักฐานครับ', 'warn');
      return;
    }
    sfx.objection();
    fallback?.setFocus('confrontation');
    closeActiveModal();

    let stepIdx = Math.min(confrontationCleared, inv.confrontations.length - 1);
    const selected = new Set<string>();

    const backdrop = el('div', 'inv-modal-backdrop', 'confrontation-modal');
    const card = el('div', 'inv-modal-card inv-conf-card');
    backdrop.append(card);
    screen.append(backdrop);

    const close = (): void => {
      backdrop.remove();
      fallback?.setFocus(active === 'history' || active === 'exam' || active === 'order' ? active : 'overview');
    };
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
    activeModalClose = close;

    function renderStep(): void {
      card.replaceChildren();
      const step = inv!.confrontations[stepIdx]!;
      const head = el('div', 'inv-modal-head');
      const titleWrap = el('div', '');
      titleWrap.append(
        el('h3', 'inv-modal-title inv-conf-title', `Clinical Confrontation (${stepIdx + 1}/${inv!.confrontations.length})`),
        el('p', 'inv-modal-sub', step.speakerName),
      );
      const closeBtn = el('button', 'cs-btn inv-close-btn', undefined, 'ปิด');
      closeBtn.type = 'button';
      closeBtn.addEventListener('click', close);
      head.append(titleWrap, closeBtn);

      const qBox = el('div', 'inv-conf-question', undefined, step.question);
      const body = el('div', 'inv-conf-body');
      body.append(qBox);

      if (rpgStats.clinicalLogic >= 2) {
        body.append(el('div', 'inv-logic-hint', undefined, `Clinical Logic Hint: ${step.hint}`));
      }

      const feedback = el('div', 'inv-conf-feedback');
      body.append(feedback);

      body.append(el('div', 'inv-conf-prompt', undefined, `แตะเลือกเบาะแส ${step.requiredOptionIds.length} ใบที่ตรงประเด็น:`));

      const grid = el('div', 'inv-clue-pick-grid');
      for (const c of clues) {
        const isSel = selected.has(c.id);
        const isDimmed = rpgStats.clinicalLogic >= 3 && !step.requiredOptionIds.includes(c.id);
        const b = el('button', `cs-btn inv-pick-btn${isSel ? ' selected' : ''}${isDimmed ? ' dimmed' : ''}`, undefined, `${isSel ? '✓ ' : ''}${c.label_th}`);
        b.type = 'button';
        b.addEventListener('click', () => {
          sfx.click();
          if (selected.has(c.id)) selected.delete(c.id);
          else {
            if (selected.size >= step.requiredOptionIds.length) {
              const first = selected.values().next().value;
              if (first !== undefined) selected.delete(first);
            }
            selected.add(c.id);
          }
          renderStep();
        });
        grid.append(b);
      }
      body.append(grid);

      const submitBtn = el('button', 'cs-btn inv-submit-conf', undefined, `ยื่นหลักฐาน! (${selected.size}/${step.requiredOptionIds.length})`);
      submitBtn.type = 'button';
      submitBtn.addEventListener('click', () => {
        const ok = step.requiredOptionIds.every((id) => selected.has(id));
        if (ok) {
          sfx.success();
          confrontationCleared = Math.max(confrontationCleared, stepIdx + 1);
          feedback.className = 'inv-conf-feedback ok';
          feedback.textContent = step.successText;
          selected.clear();
          if (stepIdx + 1 < inv!.confrontations.length) {
            const nextBtn = el('button', 'cs-btn inv-submit-conf', undefined, 'คำถามถัดไป →');
            nextBtn.type = 'button';
            nextBtn.addEventListener('click', () => { stepIdx += 1; renderStep(); });
            submitBtn.replaceWith(nextBtn);
          } else {
            const dxBtn = el('button', 'cs-btn inv-submit-conf', undefined, 'พร้อมสรุปการวินิจฉัยและรักษา →');
            dxBtn.type = 'button';
            dxBtn.addEventListener('click', () => {
              close();
              active = 'diagnosis';
              renderGroups();
              renderOptions();
            });
            submitBtn.replaceWith(dxBtn);
          }
        } else {
          sfx.warn();
          feedback.className = 'inv-conf-feedback bad';
          feedback.textContent = step.failureText;
        }
      });
      body.append(submitBtn);
      card.append(head, body);
    }

    renderStep();
  }

  clueBagBtn.addEventListener('click', openClueBagModal);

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
    if (e.key === 'Escape') {
      closeLog();
      closeActiveModal();
    }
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
      sfx.click();
      active = s;
      const focus: FallbackFocus = s === 'history' || s === 'exam' || s === 'order' ? s : 'overview';
      fallback?.setFocus(focus);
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
    // Quick diagram trigger when an appropriate imaging/biopsy order has a visual diagram
    const diagKind = opt !== null && !penalized ? inv?.orderDiagrams[opt.id] : undefined;
    if (diagKind && opt !== null) {
      const openImg = el('button', 'cs-btn inv-inline-diag-btn', 'open-order-diagram', 'เปิดดูภาพตรวจ');
      openImg.type = 'button';
      openImg.addEventListener('click', () => {
        sfx.click();
        closeActiveModal();
        activeModalClose = openOrderDiagramModal(screen, diagKind, opt.label_th, opt.result_th, rpgStats.diagnosticEye);
      });
      result.append(' ', openImg);
    }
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
    fallback?.setStability(st);
  }

  function renderGroups(): void {
    for (const [s, b] of groupBtns) b.setAttribute('aria-pressed', String(s === active));
    if (examDiagramBtn !== null) {
      examDiagramBtn.classList.toggle('inv-highlight', active === 'exam');
    }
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

    // Collect Clue Card for valid investigation findings (history/exam/order)
    if (!r.penalized && (o.stage === 'history' || o.stage === 'exam' || o.stage === 'order') && o.tag !== 'not_indicated') {
      if (!clues.some((c) => c.id === o.id)) {
        clues.push(o);
        updateClueBagLabel();
        sfx.clue();
        showToast(`เก็บเบาะแสใหม่ (${STAGE_LABELS_TH[o.stage]})`, 'clue');
      }
    } else if (r.penalized) {
      sfx.warn();
    } else {
      sfx.click();
    }

    if (o.stage === 'history') {
      showBubbles(o, r.result_th);
      showResult('', o, r.penalized);
    } else {
      showResult(r.result_th, o, r.penalized);
    }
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
        cueDone = undefined;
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

  const syncInset = (): void => {
    screen.style.setProperty('--cs-bottom-h', `${bottom.offsetHeight}px`);
    try {
      room?.setViewInset(panelInsetPx(window.innerWidth));
      room?.setBottomInset(bottomInsetPx(bottom.offsetHeight, window.innerWidth, window.innerHeight));
    } catch {
      /* a broken room must never strand the case */
    }
  };
  syncInset();
  window.addEventListener('resize', syncInset);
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
    closeActiveModal();
    try {
      room?.setViewInset(0);
      room?.setBottomInset(0);
      room?.onOrbitChange(() => {});
      room?.resetOrbit();
    } catch {
      /* ignore */
    }
    closeLog();
    if (timer !== undefined) clearTimeout(timer);
    screen.remove();
  };
}
