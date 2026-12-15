// RPG Clinical Stats & Rank progression stored alongside ProgressStore (never throws).
import type { CaseOutcome } from './caseSession';
import type { StorageLike } from './progress';

export type StatKey = 'empathy' | 'diagnosticEye' | 'clinicalLogic';
export type CaseRank = 'S' | 'A' | 'B' | 'C';

export interface RpgStats {
  empathy: number;
  diagnosticEye: number;
  clinicalLogic: number;
}

export interface RpgProfile {
  stats: RpgStats;
  unspentPoints: number;
  lastLevelAwarded: number;
  ranks: Record<string, CaseRank>;
}

export const MAX_STAT_LEVEL = 5;

const RANK_ORDER: Record<CaseRank, number> = { C: 1, B: 2, A: 3, S: 4 };

export function freshRpgProfile(): RpgProfile {
  return {
    stats: { empathy: 1, diagnosticEye: 1, clinicalLogic: 1 },
    unspentPoints: 1, // 1 starter point so students can customize their doctor right away
    lastLevelAwarded: 1,
    ranks: {},
  };
}

export function computeRank(outcome: CaseOutcome): CaseRank {
  if (outcome.diagnosis_correct && outcome.treatment_correct && outcome.delay_steps === 0 && outcome.stability >= 80) {
    return 'S';
  }
  if (outcome.diagnosis_correct && outcome.treatment_correct && outcome.delay_steps <= 1) {
    return 'A';
  }
  if (outcome.treatment_correct) return 'B';
  return 'C';
}

function clampStat(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 1;
  return Math.max(1, Math.min(MAX_STAT_LEVEL, Math.trunc(v)));
}

function isRank(v: unknown): v is CaseRank {
  return v === 'S' || v === 'A' || v === 'B' || v === 'C';
}

export class RpgStatsStore {
  constructor(
    private readonly storage: StorageLike,
    private readonly key = 'breast-rpg.rpg.v1',
  ) {}

  load(): RpgProfile {
    const base = freshRpgProfile();
    try {
      const raw = this.storage.getItem(this.key);
      if (raw === null) return base;
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return base;
      const obj = parsed as Record<string, unknown>;
      const st = (typeof obj['stats'] === 'object' && obj['stats'] !== null ? obj['stats'] : {}) as Record<string, unknown>;
      base.stats = {
        empathy: clampStat(st['empathy']),
        diagnosticEye: clampStat(st['diagnosticEye']),
        clinicalLogic: clampStat(st['clinicalLogic']),
      };
      if (typeof obj['unspentPoints'] === 'number' && Number.isFinite(obj['unspentPoints'])) {
        base.unspentPoints = Math.max(0, Math.trunc(obj['unspentPoints']));
      }
      if (typeof obj['lastLevelAwarded'] === 'number' && Number.isFinite(obj['lastLevelAwarded'])) {
        base.lastLevelAwarded = Math.max(1, Math.trunc(obj['lastLevelAwarded']));
      }
      if (typeof obj['ranks'] === 'object' && obj['ranks'] !== null) {
        for (const [k, v] of Object.entries(obj['ranks'] as Record<string, unknown>)) {
          if (isRank(v)) base.ranks[k] = v;
        }
      }
      return base;
    } catch {
      return freshRpgProfile();
    }
  }

  save(p: RpgProfile): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify(p));
      return true;
    } catch {
      return false;
    }
  }

  syncLevel(p: RpgProfile, currentLevel: number): boolean {
    if (currentLevel > p.lastLevelAwarded) {
      p.unspentPoints += currentLevel - p.lastLevelAwarded;
      p.lastLevelAwarded = currentLevel;
      return true;
    }
    return false;
  }

  upgradeStat(p: RpgProfile, key: StatKey): boolean {
    if (p.unspentPoints <= 0 || p.stats[key] >= MAX_STAT_LEVEL) return false;
    p.stats[key] += 1;
    p.unspentPoints -= 1;
    return true;
  }

  recordRank(p: RpgProfile, caseId: string, rank: CaseRank): void {
    const prev = p.ranks[caseId];
    if (!prev || RANK_ORDER[rank] > RANK_ORDER[prev]) {
      p.ranks[caseId] = rank;
    }
  }
}
