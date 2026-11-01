// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runGame, type GameDeps } from '../../src/game';
import type { ExamRoom } from '../../src/scene/examRoom';
import type { StorageLike } from '../../src/rules/progress';

class Mem implements StorageLike {
  m = new Map<string, string>();
  failWrites = false;
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.failWrites) throw new Error('quota'); this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
}

const fixture = JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8')) as Record<string, unknown>;
const caseOne = { ...fixture, id: 'one', title_th: 'เคสหนึ่ง' };

function fakeRoom() {
  const calls: string[] = [];
  const room = {
    calls,
    setDoctorGender: async (g: string) => void calls.push(`gender:${g}`),
    setPatientLook: () => {},
    playCue: () => Promise.resolve(),
    showMarker: () => {},
    clearMarkers: () => void calls.push('clear'),
    dispose: () => void calls.push('dispose'),
  };
  return room as unknown as ExamRoom & { calls: string[] };
}

let ui: HTMLElement;
let storage: Mem;
let stop: (() => void) | undefined;
beforeEach(() => {
  ui = document.createElement('div');
  document.body.append(ui);
  storage = new Mem();
});
afterEach(() => {
  stop?.();
  stop = undefined;
  ui.remove();
});

function deps(over: Partial<GameDeps> = {}): GameDeps {
  const files: Record<string, unknown> = { 'data/cases/index.json': ['one'], 'data/cases/one.json': caseOne };
  return {
    ui,
    storage,
    fetchJson: async (u) => {
      if (!(u in files)) throw new Error('404');
      return files[u];
    },
    createRoom: async () => null,
    ...over,
  };
}
const q = (role: string) => ui.querySelector<HTMLElement>(`[data-role="${role}"]`);
const clickText = (t: string) => [...ui.querySelectorAll('button')].find((b) => b.textContent?.trim() === t)?.click();
const startRules = () => (q('rules-start') as HTMLElement | null)?.click();
const clickOpt = (id: string) => ui.querySelector<HTMLElement>(`[data-option-id="${id}"]`)?.click();
async function until(fn: () => unknown) {
  await vi.waitFor(() => expect(fn()).toBeTruthy());
}
async function playToEnd() {
  clickOpt('hx_1');
  clickText('ตรวจร่างกาย'); clickOpt('ex_1');
  clickText('สั่งตรวจ'); clickOpt('od_ok');
  clickText('วินิจฉัย'); clickOpt('dx_1');
  clickText('รักษา'); clickOpt('tx_1');
}

describe('game flow', () => {
  it('showsThaiLoadingMessageWhileFetching_thenRemovesIt', async () => {
    let release: (v: unknown) => void = () => {};
    const gate = new Promise((r) => { release = r; });
    const files: Record<string, unknown> = { 'data/cases/index.json': [] };
    const started = runGame(deps({ fetchJson: async (u) => { await gate; if (!(u in files)) throw new Error('404'); return files[u]; } }));
    expect(q('boot-loading')?.textContent).toBe('กำลังเตรียมเกม…');
    release(null);
    stop = await started;
    expect(q('boot-loading')).toBeNull();
    expect(q('gender-select')).not.toBeNull();
  });

  it('settingsGenderSelectHasBackButton_unchangedGender; firstRunHasNone', async () => {
    stop = await runGame(deps());
    expect(q('gender-back')).toBeNull(); // first run: nothing to go back to
    ui.querySelector<HTMLElement>('[data-gender="female"]')?.click();
    await until(() => q('case-list'));
    clickText('ตั้งค่า');
    expect(q('gender-select')).not.toBeNull();
    expect(q('gender-back')?.textContent).toBe('กลับ');
    q('gender-back')?.click();
    expect(q('gender-select')).toBeNull();
    expect(q('case-list')).not.toBeNull();
    expect(q('doctor-title')?.textContent).toBe('พญ.');
    expect(storage.getItem('breast-rpg.profile.v1')).toContain('female');
  });

  it('asksGenderFirstWhenUnset', async () => {
    stop = await runGame(deps());
    expect(q('gender-select')).not.toBeNull();
    expect(q('case-list')).toBeNull();
    ui.querySelector<HTMLElement>('[data-gender="female"]')?.click();
    await until(() => q('case-list'));
    expect(q('doctor-title')?.textContent).toBe('พญ.');
    expect(storage.getItem('breast-rpg.profile.v1')).toContain('female');
  });

  it('asksGenderAgainWhenStoredValueCorrupt', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"alien"}');
    stop = await runGame(deps());
    expect(q('gender-select')).not.toBeNull();
  });

  it('skipsGenderWhenStored', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    stop = await runGame(deps());
    expect(q('gender-select')).toBeNull();
    expect(q('doctor-title')?.textContent).toBe('นพ.');
  });

  it('emptyCaseListShowsFriendlyState', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    stop = await runGame(deps({ fetchJson: async (u) => { if (u.endsWith('index.json')) return []; throw new Error('x'); } }));
    expect(q('empty')?.textContent).toContain('ยังไม่มีเคส');
  });

  it('playsToSummarySavesXpOnceAndListShowsIt', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    stop = await runGame(deps());
    const before = storage.getItem('breast-rpg.progress.v1');
    expect(before).toBeNull();
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    await until(() => q('rules'));
    startRules();
    await until(() => q('options'));
    clickOpt('hx_1');
    expect(storage.getItem('breast-rpg.progress.v1')).toBeNull(); // nothing saved mid-case
    clickText('ตรวจร่างกาย'); clickOpt('ex_1');
    clickText('สั่งตรวจ'); clickOpt('od_ok');
    clickText('วินิจฉัย'); clickOpt('dx_1');
    clickText('รักษา'); clickOpt('tx_1');
    await until(() => q('summary'));
    expect(JSON.parse(storage.getItem('breast-rpg.progress.v1') ?? '{}')).toEqual({ xp: 100, completed: { one: 1 } });
    clickText('เคสถัดไป');
    await until(() => q('case-list'));
    expect(q('xp')?.textContent).toContain('100');
    expect(ui.querySelector('[data-case-id="one"]')?.textContent).toContain('✓');
  });

  it('showsWarningWhenSaveFails', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    stop = await runGame(deps());
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    await until(() => q('rules'));
    startRules();
    await until(() => q('options'));
    storage.failWrites = true;
    await playToEnd();
    await until(() => q('summary'));
    expect(q('save-warning')?.textContent).toContain('บันทึกความก้าวหน้าไม่ได้ในเบราว์เซอร์นี้');
  });

  it('replayReusesRoomAndNextDisposesIt', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"female"}');
    const room = fakeRoom();
    const createRoom = vi.fn(async () => room);
    stop = await runGame(deps({ createRoom }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    await until(() => q('rules'));
    startRules();
    await until(() => q('options'));
    expect(room.calls).toContain('gender:female');
    await playToEnd();
    await until(() => q('summary'));
    expect(room.calls).not.toContain('dispose');
    clickText('เล่นเคสนี้ซ้ำ');
    await until(() => q('rules'));
    expect(q('options')).toBeNull();
    expect(q('summary')).toBeNull();
    const clearsBefore = room.calls.filter((c) => c === 'clear').length;
    startRules();
    expect(room.calls.filter((c) => c === 'clear').length).toBe(clearsBefore + 1); // markers cleared when play begins
    await until(() => q('options') && !q('summary'));
    expect(createRoom).toHaveBeenCalledTimes(1);
    expect(room.calls).toContain('clear');
    await playToEnd();
    await until(() => q('summary'));
    clickText('เคสถัดไป');
    await until(() => q('case-list'));
    expect(room.calls.filter((c) => c === 'dispose')).toHaveLength(1);
  });

  it('disposesRoomThatResolvesAfterPlayerLeftLoading', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const room = fakeRoom();
    let resolve!: (r: ExamRoom | null) => void;
    const createRoom = () => new Promise<ExamRoom | null>((r) => { resolve = r; });
    stop = await runGame(deps({ createRoom }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    await until(() => q('rules'));
    startRules();
    await until(() => q('loading'));
    clickText('กลับ');
    await until(() => q('case-list'));
    resolve(room);
    await until(() => room.calls.includes('dispose'));
    expect(q('options')).toBeNull();
    expect(q('case-list')).not.toBeNull();
  });

  it('stopDisposesLiveRoom', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const room = fakeRoom();
    const s = await runGame(deps({ createRoom: async () => room }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    await until(() => q('rules'));
    startRules();
    await until(() => q('options'));
    s();
    expect(room.calls).toContain('dispose');
    expect(ui.childElementCount).toBe(0);
  });

  it('rulesScreenShownBeforeEveryCase_withBudgetFromCase_roomCreatedOnlyAfterStart', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const createRoom = vi.fn(async () => null);
    stop = await runGame(deps({ createRoom }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    expect(q('rules')).not.toBeNull();
    expect(q('rules')?.textContent).toContain(`${(fixture as { action_budget: number }).action_budget} ครั้ง`);
    expect(q('options')).toBeNull();
    expect(createRoom).not.toHaveBeenCalled();
    startRules();
    await until(() => q('options'));
    expect(q('rules')).toBeNull();
    expect(createRoom).toHaveBeenCalledTimes(1);
  });

  it('rulesShownOnReplay_roomKeptUntilStart_andEveryReplay', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const room = fakeRoom();
    const createRoom = vi.fn(async () => room);
    stop = await runGame(deps({ createRoom }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    startRules();
    await until(() => q('options'));
    for (let i = 0; i < 2; i++) {
      await playToEnd();
      await until(() => q('summary'));
      clickText('เล่นเคสนี้ซ้ำ');
      expect(q('rules')).not.toBeNull();
      expect(q('summary')).toBeNull();
      expect(room.calls).not.toContain('dispose');
      startRules();
      expect(q('options')).not.toBeNull();
      expect(q('rules')).toBeNull();
    }
    expect(createRoom).toHaveBeenCalledTimes(1);
  });

  it('backFromRulesReturnsToListWithoutCreatingRoom', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const createRoom = vi.fn(async () => null);
    stop = await runGame(deps({ createRoom }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    q('rules-back')?.click();
    expect(q('case-list')).not.toBeNull();
    expect(q('rules')).toBeNull();
    expect(createRoom).not.toHaveBeenCalled();
  });

  it('backFromReplayRulesDisposesRoom', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const room = fakeRoom();
    stop = await runGame(deps({ createRoom: async () => room }));
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    startRules();
    await until(() => q('options'));
    await playToEnd();
    await until(() => q('summary'));
    clickText('เล่นเคสนี้ซ้ำ');
    q('rules-back')?.click();
    expect(q('case-list')).not.toBeNull();
    expect(room.calls.filter((c) => c === 'dispose')).toHaveLength(1);
  });

  it('stopWhileRulesShownCleansUp', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    const s = await runGame(deps());
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    s();
    expect(ui.childElementCount).toBe(0);
  });

  it('noPageReferenceDuringPlay_pagesOnSummary', async () => {
    storage.setItem('breast-rpg.profile.v1', '{"gender":"male"}');
    stop = await runGame(deps());
    ui.querySelector<HTMLElement>('[data-case-id="one"]')?.click();
    startRules();
    await until(() => q('options'));
    clickOpt('hx_1');
    clickText('สั่งตรวจ'); clickOpt('od_bad');
    expect(ui.textContent).not.toMatch(/หน้า \d/);
    expect(ui.textContent).not.toContain('Sabiston');
    clickText('วินิจฉัย'); clickOpt('dx_1');
    clickText('รักษา'); clickOpt('tx_1');
    await until(() => q('summary'));
    expect(q('summary')?.textContent).toMatch(/หน้า \d/);
  });
});
