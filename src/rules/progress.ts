/** Player progress (XP + completed counts) kept as JSON in browser storage. Nothing here throws. */

export interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export interface Progress {
  xp: number;
  /** case_id -> number of times finished */
  completed: Record<string, number>;
}

class MemoryStorage implements StorageLike {
  private readonly data = new Map<string, string>();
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

/** window.localStorage if usable (probed with a write), otherwise an in-memory store. */
export function safeStorage(): StorageLike {
  try {
    const ls = (globalThis as { window?: { localStorage?: StorageLike } }).window?.localStorage;
    if (ls) {
      const probe = 'breast-rpg.probe';
      ls.setItem(probe, '1');
      ls.removeItem(probe);
      return ls;
    }
  } catch {
    // blocked storage (privacy mode, sandboxed iframe, ...) -> fall through
  }
  return new MemoryStorage();
}

/** Level starts at 1 and rises by 1 every xpPerLevel XP. xpPerLevel < 1 is treated as 1. */
export function levelFor(xp: number, xpPerLevel: number): number {
  return 1 + Math.floor(Math.max(xp, 0) / Math.max(xpPerLevel, 1));
}

function freshProgress(): Progress {
  return { xp: 0, completed: {} };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export class ProgressStore {
  constructor(
    private readonly storage: StorageLike,
    private readonly key = 'breast-rpg.progress.v1',
  ) {}

  /** Missing/corrupt data or bad values -> fresh or sanitised Progress. */
  load(): Progress {
    const p = freshProgress();
    try {
      const raw = this.storage.getItem(this.key);
      if (raw === null) return p;
      const parsed: unknown = JSON.parse(raw);
      if (!isPlainObject(parsed)) return p;
      const xp = parsed['xp'];
      if (typeof xp === 'number' && Number.isFinite(xp)) p.xp = Math.max(Math.trunc(xp), 0);
      const comp = parsed['completed'];
      if (isPlainObject(comp)) {
        for (const [k, n] of Object.entries(comp)) {
          if (typeof n === 'number' && Number.isFinite(n) && Math.trunc(n) > 0) {
            p.completed[k] = Math.trunc(n);
          }
        }
      }
      return p;
    } catch {
      return freshProgress();
    }
  }

  /** Returns false (never throws) when the write fails. */
  save(p: Progress): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify({ xp: p.xp, completed: p.completed }));
      return true;
    } catch {
      return false;
    }
  }

  /** Call once when a case ends. xpDelta may be negative; XP never goes below 0. Does not save. */
  applyOutcome(p: Progress, caseId: string, xpDelta: number): void {
    p.xp = Math.max(p.xp + xpDelta, 0);
    p.completed[caseId] = (p.completed[caseId] ?? 0) + 1;
  }
}
