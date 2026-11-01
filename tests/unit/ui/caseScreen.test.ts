// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData, SceneCue } from '../../../src/data/caseTypes';
import { DEFAULT_TUNING } from '../../../src/rules/tuning';
import type { CaseOutcome } from '../../../src/rules/caseSession';
import type { ExamRoom } from '../../../src/scene/examRoom';
import { mountCaseScreen } from '../../../src/ui/caseScreen';

const CUES: Record<string, SceneCue> = { hx_1: 'talk', ex_1: 'palpate_breast', od_ok: 'imaging', dx_1: 'talk' };

function data(): CaseData {
  const r = loadCase(JSON.parse(readFileSync('tests/fixtures/case_session.json', 'utf8')));
  if (!r.ok || r.data === null) throw new Error(r.errors.join('; '));
  for (const o of r.data.options) if (CUES[o.id]) o.scene_cue = CUES[o.id] as SceneCue;
  return r.data;
}

interface FakeRoom extends ExamRoom {
  calls: string[];
  cueResolvers: (() => void)[];
}

function fakeRoom(manual = false): FakeRoom {
  const calls: string[] = [];
  const cueResolvers: (() => void)[] = [];
  const room = {
    calls,
    cueResolvers,
    setDoctorGender: async () => {},
    setPatientLook: () => {},
    playCue: (cue: SceneCue, side?: string) => {
      calls.push(`play:${cue}:${side ?? ''}`);
      return manual ? new Promise<void>((res) => cueResolvers.push(res)) : Promise.resolve();
    },
    showMarker: (cue: SceneCue, side?: string) => void calls.push(`marker:${cue}:${side ?? ''}`),
    clearMarkers: () => void calls.push('clear'),
    dispose: () => void calls.push('dispose'),
  };
  return room as unknown as FakeRoom;
}

let root: HTMLElement;
beforeEach(() => {
  document.body.innerHTML = '';
  root = document.createElement('div');
  document.body.appendChild(root);
});
afterEach(() => vi.useRealTimers());

const flush = () => new Promise<void>((r) => setTimeout(r, 0));
const q = <T extends HTMLElement>(sel: string) => root.querySelector(sel) as T;
const group = (label: string) => [...root.querySelectorAll<HTMLButtonElement>('[data-role="group"]')].find((b) => b.textContent === label)!;
const opts = () => [...root.querySelectorAll<HTMLButtonElement>('[data-role="option"]')];
const opt = (id: string) => root.querySelector<HTMLButtonElement>(`[data-option-id="${id}"]`)!;
const pick = (g: string, id: string) => {
  group(g).click();
  opt(id).click();
};

function mount(room: ExamRoom | null, onFinished: (o: CaseOutcome) => void = () => {}, hud?: Parameters<typeof mountCaseScreen>[5]) {
  return mountCaseScreen(root, data(), DEFAULT_TUNING, room, onFinished, hud);
}

describe('mountCaseScreen', () => {
  it('showsFiveGroupButtonsAndTheVignette', () => {
    mount(null);
    const labels = [...root.querySelectorAll('[data-role="group"]')].map((b) => b.textContent);
    expect(labels).toEqual(['ซักประวัติ', 'ตรวจร่างกาย', 'สั่งตรวจ', 'วินิจฉัย', 'รักษา']);
    expect(q('[data-role="result"]').textContent).toContain('ข้อความสมมติสำหรับทดสอบกติกาเท่านั้น');
  });

  it('usesRealButtonsWithTypeAndAriaAttributes', () => {
    mount(null);
    for (const b of root.querySelectorAll('button')) expect(b.getAttribute('type')).toBe('button');
    expect(q('[data-role="result"]').getAttribute('aria-live')).toBe('polite');
    expect(group('ซักประวัติ').getAttribute('aria-pressed')).toBe('true');
    expect(group('สั่งตรวจ').getAttribute('aria-pressed')).toBe('false');
    group('สั่งตรวจ').click();
    expect(group('สั่งตรวจ').getAttribute('aria-pressed')).toBe('true');
    expect(group('ซักประวัติ').getAttribute('aria-pressed')).toBe('false');
  });

  it('groupClickShowsOnlyThatStagesOptions', () => {
    mount(null);
    expect(opts().map((b) => b.dataset.optionId)).toEqual(['hx_1']);
    group('สั่งตรวจ').click();
    expect(opts().map((b) => b.dataset.optionId)).toEqual(['od_ok', 'od_bad']);
    expect(opts()[0]!.textContent).toContain('สั่งตรวจที่ยอมรับได้');
  });

  it('choiceShowsResultTeammateNoPageAndDropsBudgetByOne', () => {
    mount(null);
    expect(q('[data-role="budget"]').textContent).toContain('8');
    pick('สั่งตรวจ', 'od_bad');
    const text = q('[data-role="result"]').textContent ?? '';
    expect(text).toContain('ผลตรวจที่ไม่จำเป็น');
    expect(text).toContain('รังสีแพทย์');
    expect(text).not.toContain('หน้า');
    expect(text).not.toContain('Sabiston');
    expect(text).not.toMatch(/840/);
    expect(q('[data-role="budget"]').textContent).toContain('7');
  });

  it('noTeammateNameWhenNoTeammate', () => {
    mount(null);
    pick('ซักประวัติ', 'hx_1');
    const text = q('[data-role="result"]').textContent ?? '';
    expect(text).not.toContain('รังสีแพทย์');
    expect(text).not.toContain('พยาธิแพทย์');
    expect(text).not.toContain('หน้า');
  });

  it('playsTheOptionsSceneCueWithSideRForPalpation', async () => {
    const room = fakeRoom();
    mount(room);
    pick('ซักประวัติ', 'hx_1');
    pick('ตรวจร่างกาย', 'ex_1');
    pick('สั่งตรวจ', 'od_ok');
    await flush();
    const plays = room.calls.filter((c) => c.startsWith('play:'));
    expect(plays).toEqual(['play:talk:', 'play:palpate_breast:R', 'play:imaging:']);
  });

  it('showsMarkersOnlyForExamCues', () => {
    const room = fakeRoom();
    mount(room);
    pick('ซักประวัติ', 'hx_1');
    pick('ตรวจร่างกาย', 'ex_1');
    pick('สั่งตรวจ', 'od_ok');
    expect(room.calls.filter((c) => c.startsWith('marker:'))).toEqual(['marker:palpate_breast:R']);
  });

  it('marksChosenOptionsAndRepeatClicksDoNotReplayOrChargeBudget', () => {
    const room = fakeRoom();
    mount(room);
    group('ซักประวัติ').click();
    opt('hx_1').click();
    expect(opt('hx_1').classList.contains('done')).toBe(true);
    const n = room.calls.length;
    opt('hx_1').click();
    opt('hx_1').click();
    expect(room.calls.length).toBe(n);
    expect(q('[data-role="budget"]').textContent).toContain('7');
  });

  it('callsOnFinishedExactlyOnceAndIgnoresClicksAfterFinish', async () => {
    const room = fakeRoom();
    const done = vi.fn();
    mount(room, done);
    pick('ซักประวัติ', 'hx_1');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    await flush();
    expect(done).toHaveBeenCalledTimes(1);
    expect((done.mock.calls[0]![0] as CaseOutcome).treatment_correct).toBe(true);
    const calls = room.calls.length;
    const text = q('[data-role="result"]').textContent;
    group('สั่งตรวจ').click();
    opt('od_ok').click();
    opt('od_bad').click();
    await flush();
    expect(room.calls.length).toBe(calls);
    expect(q('[data-role="result"]').textContent).toBe(text);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('waitsForTheFinalCueButNeverLongerThanTwoSeconds', async () => {
    vi.useFakeTimers();
    const room = fakeRoom(true);
    const done = vi.fn();
    mount(room, done);
    pick('ซักประวัติ', 'hx_1');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    await vi.advanceTimersByTimeAsync(500);
    expect(done).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('unmountWhileFinalCuePendingNeverCallsOnFinished', async () => {
    vi.useFakeTimers();
    const room = fakeRoom(true);
    const done = vi.fn();
    const unmount = mount(room, done);
    pick('ซักประวัติ', 'hx_1');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    unmount();
    for (const r of room.cueResolvers) r();
    await vi.advanceTimersByTimeAsync(5000);
    expect(done).not.toHaveBeenCalled();
  });

  it('roomThatThrowsSynchronouslyDoesNotStrandTheCase', async () => {
    const room = fakeRoom();
    room.playCue = () => {
      throw new Error('boom');
    };
    const done = vi.fn();
    mount(room, done);
    pick('ซักประวัติ', 'hx_1');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    await flush();
    expect(done).toHaveBeenCalledTimes(1);
    expect(q('[data-role="result"]').textContent).not.toContain('หน้า');
  });

  it('nullRoomShowsNoticeAndIsPlayableToTheEnd', async () => {
    const done = vi.fn();
    mount(null, done);
    expect(root.textContent).toContain('ไม่สามารถแสดงภาพ 3 มิติได้ เล่นต่อด้วยข้อความ');
    pick('ซักประวัติ', 'hx_1');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    await flush();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('noNoticeWhenRoomPresent', () => {
    mount(fakeRoom());
    expect(root.textContent).not.toContain('ไม่สามารถแสดงภาพ 3 มิติได้');
  });

  it('hudShowsStabilityFromOutcomeBudgetAndHudProps', () => {
    mount(null, () => {}, { xp: 120, level: 2, title: 'พญ.' });
    expect(q('[data-role="stability"]').textContent).toContain('100');
    expect(q('[data-role="level"]').textContent).toContain('2');
    expect(q('[data-role="level"]').textContent).toContain('120');
    expect(q('[data-role="title"]').textContent).toBe('พญ.');
    pick('สั่งตรวจ', 'od_bad'); // not_indicated => one delay step => 100 - 25
    expect(q('[data-role="stability"]').textContent).toContain('75');
    expect(q('[data-role="stability-bar"]').getAttribute('aria-valuenow')).toBe('75');
    expect(q('[data-role="budget"]').textContent).toContain('7');
  });

  it('unmountRemovesEverythingAndStopsListeners', async () => {
    const room = fakeRoom();
    const done = vi.fn();
    const before = root.innerHTML;
    const unmount = mount(room, done);
    expect(root.innerHTML).not.toBe(before);
    const btn = group('ซักประวัติ');
    unmount();
    expect(root.innerHTML).toBe(before);
    expect(root.childElementCount).toBe(0);
    btn.click();
    await flush();
    expect(room.calls).toEqual([]);
    expect(done).not.toHaveBeenCalled();
    expect(() => unmount()).not.toThrow();
  });

  it('doesNotDisposeOrCreateTheRoom', () => {
    const room = fakeRoom();
    mount(room)();
    expect(room.calls).not.toContain('dispose');
  });

  it('rendersDataAsTextNotHtml', () => {
    const d = data();
    d.vignette_th = '<img src=x onerror=alert(1)>';
    mountCaseScreen(root, d, DEFAULT_TUNING, null, () => {});
    expect(root.querySelector('img')).toBeNull();
    expect(root.textContent).toContain('<img src=x');
  });
});

describe('speech bubbles and conversation log (Task 8b)', () => {
  const bubble = (who: 'doctor' | 'patient') => root.querySelectorAll<HTMLElement>(`[data-role="bubble-${who}"]`);
  const logBtn = () => root.querySelector<HTMLButtonElement>('[data-role="log-button"]')!;
  const panel = () => root.querySelector<HTMLElement>('[data-role="log-panel"]');
  const entries = () => [...root.querySelectorAll<HTMLElement>('[data-role="log-entry"]')];

  it('historyChoiceShowsDoctorAndPatientBubbles', () => {
    mount(null);
    opt('hx_1').click();
    expect(bubble('doctor').length).toBe(1);
    expect(bubble('doctor')[0]!.textContent).toBe('ซักประวัติสมมติ');
    expect(bubble('patient').length).toBe(1);
    expect(bubble('patient')[0]!.textContent).toContain('ผลซักประวัติ');
    expect(bubble('patient')[0]!.textContent).not.toContain('หน้า');
    expect(bubble('patient')[0]!.textContent).not.toContain('819');
    const live = bubble('patient')[0]!.closest('[aria-live="polite"],[role="status"]');
    expect(live).not.toBeNull();
    expect(bubble('doctor')[0]!.closest('[aria-live="polite"],[role="status"]')).not.toBeNull();
  });

  it('resultBarCollapsedWhenEmpty', () => {
    mount(null);
    const bar = q('[data-role="result"]');
    expect(bar.classList.contains('cs-empty')).toBe(false); // the vignette is shown first
    pick('ซักประวัติ', 'hx_1');
    expect((bar.textContent ?? '').trim()).toBe('');
    expect(bar.classList.contains('cs-empty')).toBe(true); // answer is in the bubble, bar stays hidden
    expect(bar.getAttribute('aria-live')).toBe('polite'); // still a live region, not removed
    pick('ตรวจร่างกาย', 'ex_1');
    expect(bar.classList.contains('cs-empty')).toBe(false);
    expect(bar.textContent).toContain('ผลตรวจร่างกาย');
  });

  it('nonHistoryChoiceKeepsResultLine', () => {
    mount(null);
    pick('ตรวจร่างกาย', 'ex_1');
    expect(bubble('doctor').length).toBe(0);
    expect(bubble('patient').length).toBe(0);
    expect(q('[data-role="result"]').textContent).toContain('ผลตรวจร่างกาย');
    expect(q('[data-role="result"]').textContent).not.toContain('หน้า');
  });

  it('bubbleReplacedByNextQuestion', () => {
    const d = data();
    d.options.push({ ...d.options.find((o) => o.id === 'hx_1')!, id: 'hx_2', label_th: 'คำถามที่สอง', result_th: 'คำตอบที่สอง', source_page: 821 });
    mountCaseScreen(root, d, DEFAULT_TUNING, null, () => {});
    opt('hx_1').click();
    opt('hx_2').click();
    expect(bubble('patient').length).toBe(1);
    expect(bubble('patient')[0]!.textContent).toContain('คำตอบที่สอง');
    expect(bubble('patient')[0]!.textContent).not.toContain('ผลซักประวัติ');
    expect(bubble('doctor').length).toBe(1);
    expect(bubble('doctor')[0]!.textContent).toBe('คำถามที่สอง');
  });

  it('bubblesWorkWithoutRoom', () => {
    mount(null);
    opt('hx_1').click();
    expect(bubble('patient').length).toBe(1);
  });

  it('conversationLogListsAllEntriesInOrder', () => {
    const fin = vi.fn();
    mount(null, fin);
    expect(panel()).toBeNull();
    pick('ซักประวัติ', 'hx_1');
    opt('hx_1').click(); // repeat: no new entry
    pick('ตรวจร่างกาย', 'ex_1');
    pick('สั่งตรวจ', 'od_ok');
    pick('วินิจฉัย', 'dx_1');
    pick('รักษา', 'tx_1');
    expect(logBtn().textContent).toBe('ประวัติบทสนทนา');
    logBtn().click();
    expect(panel()).not.toBeNull();
    const rows = entries();
    expect(rows.length).toBe(5);
    const stages = ['ซักประวัติ', 'ตรวจร่างกาย', 'สั่งตรวจ', 'วินิจฉัย', 'รักษา'];
    const labels = ['ซักประวัติสมมติ', 'ตรวจร่างกายสมมติ', 'สั่งตรวจที่ยอมรับได้', 'วินิจฉัยถูกสมมติ', 'รักษาถูกสมมติ'];
    const results = ['ผลซักประวัติ', 'ผลตรวจร่างกาย', 'ผลตรวจที่ยอมรับได้', 'วินิจฉัยถูก', 'รักษาถูก'];
    const pages = [819, 830, 835, 850, 860];
    rows.forEach((r, i) => {
      expect(r.textContent).toContain(stages[i]!);
      expect(r.textContent).toContain(labels[i]!);
      expect(r.textContent).toContain(results[i]!);
      expect(r.textContent).not.toContain('หน้า');
      expect(r.textContent).not.toContain(String(pages[i]));
    });
    // after finish: clicking an option adds nothing
    opt('tx_1')?.click();
    expect(entries().length).toBe(5);
    // close by button
    root.querySelector<HTMLButtonElement>('[data-role="log-close"]')!.click();
    expect(panel()).toBeNull();
  });

  it('logClosesOnEscapeAndUnmountRemovesPanelAndListeners', () => {
    const un = mount(null);
    opt('hx_1').click();
    logBtn().click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(panel()).toBeNull();
    logBtn().click();
    const spy = vi.spyOn(document, 'removeEventListener');
    un();
    expect(root.querySelector('.cs-root')).toBeNull();
    expect(panel()).toBeNull();
    expect(spy.mock.calls.some((c) => c[0] === 'keydown')).toBe(true);
  });

  it('logTextIsTextContentNotHtml', () => {
    const d = data();
    d.options.find((o) => o.id === 'hx_1')!.result_th = '<img src=x onerror=alert(1)>ตอบ';
    d.options.find((o) => o.id === 'hx_1')!.label_th = '<b>ถาม</b>';
    mountCaseScreen(root, d, DEFAULT_TUNING, null, () => {});
    opt('hx_1').click();
    logBtn().click();
    expect(root.querySelector('img')).toBeNull();
    expect(root.querySelector('.cs-root b:not([data-role])')?.textContent ?? '').not.toBe('ถาม');
    expect(bubble('patient')[0]!.textContent).toContain('<img src=x');
    expect(entries()[0]!.textContent).toContain('<b>ถาม</b>');
  });
});
