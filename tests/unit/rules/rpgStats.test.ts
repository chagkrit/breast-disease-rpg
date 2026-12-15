import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { computeRank, freshRpgProfile, MAX_STAT_LEVEL, RpgStatsStore } from '../../../src/rules/rpgStats';
import { INVESTIGATION_BY_CASE } from '../../../src/data/investigationData';
import type { CaseData } from '../../../src/data/caseTypes';
import type { CaseOutcome } from '../../../src/rules/caseSession';
import type { StorageLike } from '../../../src/rules/progress';

function memStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
    removeItem: (k: string) => {
      map.delete(k);
    },
  };
}

function makeOutcome(overrides: Partial<CaseOutcome> = {}): CaseOutcome {
  return {
    diagnosis_correct: true,
    treatment_correct: true,
    delay_steps: 0,
    stability: 100,
    xp_delta: 100,
    delay_text_th: '',
    reasons: [],
    consequences: [],
    ...overrides,
  };
}

describe('RpgStatsStore & computeRank', () => {
  it('computes S/A/B/C ranks accurately from CaseOutcome', () => {
    expect(computeRank(makeOutcome({ stability: 100, delay_steps: 0 }))).toBe('S');
    expect(computeRank(makeOutcome({ stability: 75, delay_steps: 0 }))).toBe('A');
    expect(computeRank(makeOutcome({ stability: 100, delay_steps: 1 }))).toBe('A');
    expect(computeRank(makeOutcome({ diagnosis_correct: false, treatment_correct: true }))).toBe('B');
    expect(computeRank(makeOutcome({ diagnosis_correct: true, treatment_correct: false }))).toBe('C');
  });

  it('loads fresh profile on empty or corrupt storage without throwing', () => {
    const store = new RpgStatsStore(memStorage());
    const fresh = store.load();
    expect(fresh).toEqual(freshRpgProfile());
    expect(fresh.unspentPoints).toBe(1);

    const badStorage: StorageLike = {
      getItem: () => '{not-valid-json',
      setItem: () => {
        throw new Error('quota');
      },
      removeItem: () => {},
    };
    const badStore = new RpgStatsStore(badStorage);
    expect(badStore.load()).toEqual(freshRpgProfile());
    expect(badStore.save(fresh)).toBe(false);
  });

  it('awards stat points on level-up, enforces MAX_STAT_LEVEL, and keeps best rank', () => {
    const storage = memStorage();
    const store = new RpgStatsStore(storage);
    const p = store.load();

    expect(store.syncLevel(p, 3)).toBe(true);
    expect(p.unspentPoints).toBe(3); // 1 starter + 2 levels
    expect(store.syncLevel(p, 3)).toBe(false);

    expect(store.upgradeStat(p, 'diagnosticEye')).toBe(true);
    expect(p.stats.diagnosticEye).toBe(2);
    expect(p.unspentPoints).toBe(2);

    p.stats.empathy = MAX_STAT_LEVEL;
    expect(store.upgradeStat(p, 'empathy')).toBe(false);

    store.recordRank(p, 'dcis', 'B');
    expect(p.ranks['dcis']).toBe('B');
    store.recordRank(p, 'dcis', 'S');
    expect(p.ranks['dcis']).toBe('S');
    store.recordRank(p, 'dcis', 'A');
    expect(p.ranks['dcis']).toBe('S'); // never downgrades

    expect(store.save(p)).toBe(true);
    expect(store.load()).toEqual(p);
  });
});

describe('INVESTIGATION_BY_CASE integrity against real Sabiston case JSONs', () => {
  const casesDir = resolve(process.cwd(), 'public/data/cases');
  const index = JSON.parse(readFileSync(resolve(casesDir, 'index.json'), 'utf8')) as string[];

  it('maps every real case with valid option IDs and zero page/Sabiston leaks', () => {
    for (const caseId of index) {
      const cfg = INVESTIGATION_BY_CASE[caseId];
      expect(cfg, `Missing investigation config for ${caseId}`).toBeDefined();
      if (!cfg) continue;

      const raw = JSON.parse(readFileSync(resolve(casesDir, `${caseId}.json`), 'utf8')) as CaseData;
      const allIds = new Set<string>(raw.options.map((o) => o.id));
      const orderIds = new Set<string>(raw.options.filter((o) => o.stage === 'order').map((o) => o.id));

      for (const orderId of Object.keys(cfg.orderDiagrams)) {
        expect(orderIds.has(orderId), `Unknown order diagram ID ${orderId} in ${caseId}`).toBe(true);
      }

      expect(cfg.confrontations.length).toBeGreaterThanOrEqual(1);
      for (const conf of cfg.confrontations) {
        for (const reqId of conf.requiredOptionIds) {
          expect(allIds.has(reqId), `Unknown confrontation option ID ${reqId} in ${caseId}`).toBe(true);
        }
      }

      const serialized = JSON.stringify(cfg);
      expect(serialized).not.toMatch(/หน้า\s*\d/);
      expect(serialized).not.toMatch(/Sabiston/i);
    }
  });
});
