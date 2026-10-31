import type { StorageLike } from './progress';

export type DoctorGender = 'male' | 'female';

export function doctorTitle(g: DoctorGender): 'นพ.' | 'พญ.' {
  return g === 'female' ? 'พญ.' : 'นพ.';
}

export class ProfileStore {
  constructor(
    private readonly storage: StorageLike,
    private readonly key = 'breast-rpg.profile.v1',
  ) {}

  /** null when unset, corrupt, or not 'male'/'female'. Never throws. */
  loadGender(): DoctorGender | null {
    try {
      const raw = this.storage.getItem(this.key);
      if (raw === null) return null;
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null) return null;
      const g = (parsed as Record<string, unknown>)['gender'];
      return g === 'male' || g === 'female' ? g : null;
    } catch {
      return null;
    }
  }

  /** Returns false (never throws) when the write fails. */
  saveGender(g: DoctorGender): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify({ gender: g }));
      return true;
    } catch {
      return false;
    }
  }
}
