// Full game flow (Task 9): gender -> case list -> case -> summary -> list / replay.
// Dependencies are injected so the flow is unit-testable; src/main.ts supplies the real ones
// (and owns the single safeStorage() instance and the createExamRoom/dispose lifetime).
import type { CaseData } from './data/caseTypes';
import { ProfileStore, doctorTitle, type DoctorGender } from './rules/profile';
import { ProgressStore, levelFor, type Progress, type StorageLike } from './rules/progress';
import { DEFAULT_TUNING, parseTuning, type Tuning } from './rules/tuning';
import type { CaseOutcome } from './rules/caseSession';
import type { ExamRoom } from './scene/examRoom';
import { mountCaseScreen } from './ui/caseScreen';
import { loadApprovedCases, mountCaseList, mountGenderSelect } from './ui/menus';
import { mountRules } from './ui/rulesScreen';
import { mountSummary } from './ui/summaryScreen';

export const SAVE_WARNING_TH = 'บันทึกความก้าวหน้าไม่ได้ในเบราว์เซอร์นี้';
export const LOADING_TH = 'กำลังเตรียมห้องตรวจ…';
export const LOADING_GAME_TH = 'กำลังเตรียมเกม…';

export interface GameDeps {
  ui: HTMLElement;
  /** One shared storage instance (main.ts calls safeStorage() once). */
  storage: StorageLike;
  fetchJson: (url: string) => Promise<unknown>;
  /** Resolves to null when 3D is unavailable. disposing the room is the caller-provided room's job. */
  createRoom: () => Promise<ExamRoom | null>;
}

/** Starts the game; resolves (after the first screen is up) to a stop function. */
export async function runGame(deps: GameDeps): Promise<() => void> {
  const { ui } = deps;
  const progressStore = new ProgressStore(deps.storage);
  const profileStore = new ProfileStore(deps.storage);
  // Never leave the page blank while tuning + case files are fetched.
  const boot = document.createElement('div');
  boot.className = 'mn-root mn-loading';
  boot.dataset.role = 'boot-loading';
  const bootMsg = document.createElement('p');
  bootMsg.textContent = LOADING_GAME_TH;
  boot.append(bootMsg);
  ui.append(boot);
  let tuning: Tuning = DEFAULT_TUNING;
  let cases: CaseData[] = [];
  try {
    try {
      tuning = parseTuning(await deps.fetchJson('data/tuning.json'));
    } catch (e) {
      console.warn('data/tuning.json unavailable, using defaults', e);
    }
    cases = await loadApprovedCases(deps.fetchJson);
  } finally {
    boot.remove();
  }
  const progress: Progress = progressStore.load();
  let gender: DoctorGender | null = profileStore.loadGender();

  let nav = 0; // bumped on every screen change; stale async work compares against it
  let unmountScreen: (() => void) | null = null;
  let room: ExamRoom | null = null;
  let warning: HTMLElement | null = null;
  let stopped = false;

  function warnSave(): void {
    if (warning !== null) return;
    warning = document.createElement('div');
    warning.className = 'mn-warning';
    warning.dataset.role = 'save-warning';
    warning.setAttribute('role', 'alert');
    warning.textContent = SAVE_WARNING_TH;
    ui.append(warning);
  }

  function clearScreen(): void {
    nav += 1;
    unmountScreen?.();
    unmountScreen = null;
  }

  function releaseRoom(): void {
    room?.dispose();
    room = null;
  }

  function hud() {
    return { xp: progress.xp, level: levelFor(progress.xp, tuning.xp_per_level), title: doctorTitle(gender ?? 'male') };
  }

  function showGender(): void {
    clearScreen();
    unmountScreen = mountGenderSelect(
      ui,
      (g) => {
        gender = g;
        if (!profileStore.saveGender(g)) warnSave();
        showList();
      },
      // Reopened from the case list (gender already chosen): allow going back unchanged. First run: no back.
      gender === null ? undefined : showList,
    );
  }

  function showList(): void {
    clearScreen();
    releaseRoom();
    if (gender === null) return showGender();
    const entries = cases.map((c) => ({ id: c.id, title_th: c.title_th, completed: progress.completed[c.id] ?? 0 }));
    unmountScreen = mountCaseList(ui, entries, levelFor(progress.xp, tuning.xp_per_level), progress.xp, gender, startCase, showGender);
  }

  /** Owner 2026-11-01: instructions before EVERY case start (list pick and replay). No room work happens until the player confirms. */
  function startCase(id: string): void {
    const found = cases.find((c) => c.id === id);
    if (found === undefined) return;
    const data: CaseData = found;
    clearScreen();
    unmountScreen = mountRules(ui, data, tuning, () => loadRoomThenPlay(data), showList);
  }

  function replayCase(data: CaseData): void {
    clearScreen();
    // The room (if any) stays alive behind the rules; showList (back) releases it.
    unmountScreen = mountRules(ui, data, tuning, () => {
      room?.clearMarkers();
      play(data);
    }, showList);
  }

  function loadRoomThenPlay(data: CaseData): void {
    clearScreen();
    const token = nav;
    const loading = document.createElement('div');
    loading.className = 'mn-root mn-loading';
    loading.dataset.role = 'loading';
    const msg = document.createElement('p');
    msg.textContent = LOADING_TH;
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'mn-btn';
    back.textContent = 'กลับ';
    back.addEventListener('click', showList);
    loading.append(msg, back);
    ui.append(loading);
    unmountScreen = () => loading.remove();
    void deps.createRoom().then(
      (r) => afterRoom(r),
      () => afterRoom(null),
    );
    function afterRoom(r: ExamRoom | null): void {
      if (stopped || token !== nav) {
        r?.dispose(); // the player left (or the game stopped) before the room finished loading
        return;
      }
      room = r;
      if (r !== null && gender !== null) void r.setDoctorGender(gender).catch(() => {});
      play(data);
    }
  }

  function play(data: CaseData): void {
    clearScreen();
    const token = nav;
    unmountScreen = mountCaseScreen(ui, data, tuning, room, (o) => finished(data, o, token), hud());
  }

  function finished(data: CaseData, outcome: CaseOutcome, token: number): void {
    if (token !== nav) return;
    clearScreen();
    progressStore.applyOutcome(progress, data.id, outcome.xp_delta);
    if (!progressStore.save(progress)) warnSave();
    const level = levelFor(progress.xp, tuning.xp_per_level);
    unmountScreen = mountSummary(
      ui,
      data,
      outcome,
      progress.xp,
      level,
      showList,
      () => replayCase(data),
    );
  }

  if (gender === null) showGender();
  else showList();

  return () => {
    stopped = true;
    clearScreen();
    releaseRoom();
    warning?.remove();
    warning = null;
  };
}
