import { describe, expect, it } from 'vitest';
import { ProfileStore, doctorTitle } from '../../../src/rules/profile';
import type { StorageLike } from '../../../src/rules/progress';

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

const KEY = 'breast-rpg.profile.v1';

describe('ProfileStore', () => {
  it('unsetGenderIsNull', () => {
    expect(new ProfileStore(new MemStorage()).loadGender()).toBeNull();
  });

  it('invalidGenderValueIsNull', () => {
    const mem = new MemStorage();
    mem.setItem(KEY, '{"gender":"x"}');
    expect(new ProfileStore(mem).loadGender()).toBeNull();
    mem.setItem(KEY, 'garbage{');
    expect(new ProfileStore(mem).loadGender()).toBeNull();
    mem.setItem(KEY, 'null');
    expect(new ProfileStore(mem).loadGender()).toBeNull();
  });

  it('femaleRoundtripAndFormat', () => {
    const mem = new MemStorage();
    const store = new ProfileStore(mem);
    expect(store.saveGender('female')).toBe(true);
    expect(mem.getItem(KEY)).toBe('{"gender":"female"}');
    expect(new ProfileStore(mem).loadGender()).toBe('female');
  });

  it('maleRoundtrip', () => {
    const mem = new MemStorage();
    new ProfileStore(mem).saveGender('male');
    expect(new ProfileStore(mem).loadGender()).toBe('male');
  });

  it('storageErrorsNeverThrow', () => {
    const mem = new MemStorage();
    mem.setItem = () => {
      throw new Error('quota');
    };
    mem.getItem = () => {
      throw new Error('denied');
    };
    const store = new ProfileStore(mem);
    expect(store.saveGender('male')).toBe(false);
    expect(store.loadGender()).toBeNull();
  });

  it('doctorTitleMapsGender', () => {
    expect(doctorTitle('male')).toBe('นพ.');
    expect(doctorTitle('female')).toBe('พญ.');
  });
});
