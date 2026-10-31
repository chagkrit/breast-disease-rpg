import { afterEach, describe, expect, it, vi } from 'vitest';
import { ProgressStore, levelFor, safeStorage, type StorageLike } from '../../../src/rules/progress';

class MemStorage implements StorageLike {
  data = new Map<string, string>();
  getItem(k: string): string | null {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.data.set(k, v);
  }
  removeItem(k: string): void {
    this.data.delete(k);
  }
}

const KEY = 'breast-rpg.progress.v1';

function storeWith(raw: string): { store: ProgressStore; mem: MemStorage } {
  const mem = new MemStorage();
  mem.setItem(KEY, raw);
  return { store: new ProgressStore(mem), mem };
}

describe('ProgressStore', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('missingDataGivesFreshProgress', () => {
    const p = new ProgressStore(new MemStorage()).load();
    expect(p.xp).toBe(0);
    expect(levelFor(p.xp, 300)).toBe(1);
    expect(p.completed).toEqual({});
  });

  it('corruptDataGivesFreshProgressWithoutError', () => {
    const { store } = storeWith('\u0001\u0002 not json [[[ {{{ garbage');
    const p = store.load();
    expect(p.xp).toBe(0);
    expect(levelFor(p.xp, 300)).toBe(1);
    expect(p.completed).toEqual({});
  });

  it('wrongTypedOrNegativeValuesAreSanitised', () => {
    let p = storeWith('{"xp":-50,"completed":[1,2]}').store.load();
    expect(p.xp).toBe(0);
    expect(p.completed).toEqual({});
    p = storeWith('{"xp":"lots","completed":{"a":2,"b":"x","c":-3,"d":1.0}}').store.load();
    expect(p.xp).toBe(0);
    expect(p.completed).toEqual({ a: 2, d: 1 });
    p = storeWith('[1,2,3]').store.load();
    expect(p).toEqual({ xp: 0, completed: {} });
    p = storeWith('null').store.load();
    expect(p).toEqual({ xp: 0, completed: {} });
    p = storeWith('{"xp":1,"completed":"nope"}').store.load();
    expect(p).toEqual({ xp: 1, completed: {} });
  });

  it('applyOutcomeClampsXpAtZero', () => {
    const store = new ProgressStore(new MemStorage());
    const p = { xp: 50, completed: {} as Record<string, number> };
    store.applyOutcome(p, 'c1', -200);
    expect(p.xp).toBe(0);
    store.applyOutcome(p, 'c1', 120);
    expect(p.xp).toBe(120);
    expect(p.completed['c1']).toBe(2);
  });

  it('saveThenLoadRoundtrip', () => {
    const mem = new MemStorage();
    const store = new ProgressStore(mem);
    const p = store.load();
    store.applyOutcome(p, 'case_a', 100);
    store.applyOutcome(p, 'case_a', 40);
    store.applyOutcome(p, 'case_b', 70);
    expect(store.save(p)).toBe(true);
    const q = new ProgressStore(mem).load();
    expect(q.xp).toBe(210);
    expect(q.completed).toEqual({ case_a: 2, case_b: 1 });
  });

  it('levelRisesAtXpPerLevel', () => {
    expect(levelFor(299, 300)).toBe(1);
    expect(levelFor(300, 300)).toBe(2);
    expect(levelFor(650, 300)).toBe(3);
  });

  it('levelGuardsNonPositiveXpPerLevel', () => {
    expect(levelFor(5, 0)).toBe(6);
    expect(levelFor(5, -10)).toBe(6);
  });

  it('saveReturnsFalseWhenSetItemThrows', () => {
    const mem = new MemStorage();
    mem.setItem = () => {
      throw new Error('quota');
    };
    const store = new ProgressStore(mem);
    expect(store.save({ xp: 10, completed: {} })).toBe(false);
  });

  it('loadReturnsDefaultsWhenGetItemThrows', () => {
    const mem = new MemStorage();
    mem.getItem = () => {
      throw new Error('denied');
    };
    expect(new ProgressStore(mem).load()).toEqual({ xp: 0, completed: {} });
  });

  it('storedFloatXpIsAcceptedAsInteger', () => {
    expect(storeWith('{"xp":100.0}').store.load().xp).toBe(100);
  });

  it('safeStorageFallsBackToMemoryWhenLocalStorageMissing', () => {
    vi.stubGlobal('window', {});
    const s = safeStorage();
    s.setItem('k', 'v');
    expect(s.getItem('k')).toBe('v');
    s.removeItem('k');
    expect(s.getItem('k')).toBeNull();
  });

  it('safeStorageFallsBackToMemoryWhenAccessThrows', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    });
    const s = safeStorage();
    s.setItem('k', 'v');
    expect(s.getItem('k')).toBe('v');
  });

  it('safeStorageFallsBackWhenLocalStorageMethodsThrow', () => {
    const bad = {
      getItem: () => {
        throw new Error('x');
      },
      setItem: () => {
        throw new Error('x');
      },
      removeItem: () => {
        throw new Error('x');
      },
    };
    vi.stubGlobal('window', { localStorage: bad });
    const s = safeStorage();
    s.setItem('k', 'v');
    expect(s.getItem('k')).toBe('v');
  });

  it('safeStorageUsesWindowLocalStorageWhenAvailable', () => {
    const mem = new MemStorage();
    vi.stubGlobal('window', { localStorage: mem });
    const s = safeStorage();
    s.setItem('k', 'v');
    expect(mem.getItem('k')).toBe('v');
  });
});
