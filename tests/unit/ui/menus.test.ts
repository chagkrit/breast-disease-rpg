// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadApprovedCases, mountCaseList, mountGenderSelect } from '../../../src/ui/menus';

let root: HTMLElement;
beforeEach(() => {
  root = document.createElement('div');
  document.body.append(root);
});
afterEach(() => {
  root.remove();
  vi.restoreAllMocks();
});

const q = (role: string) => root.querySelector(`[data-role="${role}"]`);
const entries = [
  { id: 'a', title_th: 'เคสเอ', completed: 2 },
  { id: 'b', title_th: 'เคสบี', completed: 0 },
];

describe('mountGenderSelect', () => {
  it('offersBothTitlesAndReportsChoice', () => {
    const chosen = vi.fn();
    mountGenderSelect(root, chosen);
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-role="gender"]')];
    expect(btns.map((b) => b.dataset.gender)).toEqual(['male', 'female']);
    btns[1]?.click();
    expect(chosen).toHaveBeenCalledWith('female');
    btns[0]?.click();
    expect(chosen).toHaveBeenLastCalledWith('male');
  });

  it('unmountRemovesDom', () => {
    const un = mountGenderSelect(root, () => {});
    un();
    un();
    expect(root.childElementCount).toBe(0);
  });
});

describe('mountCaseList', () => {
  it('marksCompletedCasesWithTick', () => {
    mountCaseList(root, entries, 1, 0, 'male', () => {}, () => {});
    const items = [...root.querySelectorAll('[data-role="case-item"]')];
    expect(items[0]?.textContent).toContain('✓');
    expect(items[1]?.textContent).not.toContain('✓');
  });

  it('showsFemaleTitleAndAvatar', () => {
    mountCaseList(root, entries, 3, 700, 'female', () => {}, () => {});
    expect(q('doctor-title')?.textContent).toBe('พญ.');
    expect(q('avatar')?.getAttribute('data-gender')).toBe('female');
    expect(q('level')?.textContent).toContain('3');
    expect(q('xp')?.textContent).toContain('700');
  });

  it('showsMaleTitle', () => {
    mountCaseList(root, entries, 1, 0, 'male', () => {}, () => {});
    expect(q('doctor-title')?.textContent).toBe('นพ.');
    expect(q('avatar')?.getAttribute('data-gender')).toBe('male');
  });

  it('selectAndSettingsCallBack', () => {
    const select = vi.fn();
    const settings = vi.fn();
    mountCaseList(root, entries, 1, 0, 'male', select, settings);
    root.querySelectorAll<HTMLButtonElement>('[data-role="case-item"]')[1]?.click();
    expect(select).toHaveBeenCalledWith('b');
    q('settings')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(settings).toHaveBeenCalledTimes(1);
  });

  it('emptyListShowsFriendlyThaiMessage', () => {
    mountCaseList(root, [], 1, 0, 'male', () => {}, () => {});
    expect(root.querySelectorAll('[data-role="case-item"]')).toHaveLength(0);
    expect(q('empty')?.textContent).toContain('ยังไม่มีเคส');
  });

  it('rendersTitleAsText', () => {
    mountCaseList(root, [{ id: 'x', title_th: '<img src=x onerror=alert(1)>', completed: 0 }], 1, 0, 'male', () => {}, () => {});
    expect(root.querySelector('img')).toBeNull();
  });
});

describe('loadApprovedCases', () => {
  const good = (id: string) => ({
    id,
    title_th: `เคส ${id}`,
    vignette_th: 'v',
    action_budget: 3,
    options: [
      { id: 'dx', stage: 'diagnosis', label_th: 'dx', tag: 'required', result_th: 'r', teammate: '', source_page: 830 },
      { id: 'tx', stage: 'treatment', label_th: 'tx', tag: 'required', result_th: 'r', teammate: '', source_page: 831 },
    ],
    correct_diagnosis_id: 'dx',
    correct_treatment_id: 'tx',
    summary_points: [{ text_th: 't', quote_en: 'q', source_page: 832 }],
  });

  it('loadsEveryListedCase', async () => {
    const files: Record<string, unknown> = {
      'data/cases/index.json': ['one', 'two'],
      'data/cases/one.json': good('one'),
      'data/cases/two.json': good('two'),
    };
    const got = await loadApprovedCases(async (u) => files[u]);
    expect(got.map((c) => c.id)).toEqual(['one', 'two']);
  });

  it('skipsBrokenCasesAndLogsFileAndError', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bad = { ...good('bad'), source_page: 1, options: [] };
    const files: Record<string, unknown> = {
      'data/cases/index.json': ['bad', 'one', 'gone'],
      'data/cases/bad.json': bad,
      'data/cases/one.json': good('one'),
    };
    const got = await loadApprovedCases(async (u) => {
      if (!(u in files)) throw new Error('404');
      return files[u];
    });
    expect(got.map((c) => c.id)).toEqual(['one']);
    const logged = err.mock.calls.map((c) => c.join(' ')).join('\n');
    expect(logged).toContain('data/cases/bad.json');
    expect(logged).toContain('options');
    expect(logged).toContain('data/cases/gone.json');
  });

  it('skipsIdThatDoesNotMatchTheFileId', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const files: Record<string, unknown> = { 'data/cases/index.json': ['one'], 'data/cases/one.json': good('other') };
    expect(await loadApprovedCases(async (u) => files[u])).toEqual([]);
    expect(err).toHaveBeenCalled();
  });

  it('badIndexGivesEmptyListWithLog', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await loadApprovedCases(async () => ({ cases: ['x'] }))).toEqual([]);
    expect(await loadApprovedCases(async () => {
      throw new Error('offline');
    })).toEqual([]);
    expect(err).toHaveBeenCalledTimes(2);
  });

  it('skipsNonStringAndUnsafeIds', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const asked: string[] = [];
    const got = await loadApprovedCases(async (u) => {
      asked.push(u);
      return u.endsWith('index.json') ? [7, '../secret', '', 'ok'] : good('ok');
    });
    expect(got.map((c) => c.id)).toEqual(['ok']);
    expect(asked).toEqual(['data/cases/index.json', 'data/cases/ok.json']);
    expect(err).toHaveBeenCalledTimes(3);
  });
});
