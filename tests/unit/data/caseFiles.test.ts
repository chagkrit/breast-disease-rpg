import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';

const CASE_DIRS = ['public/data/cases', 'docs/drafts/cases'];
const FIBROADENOMA_PATHS = ['docs/drafts/cases/fibroadenoma.json', 'public/data/cases/fibroadenoma.json'];

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function caseFiles(): string[] {
  const out: string[] = [];
  for (const dir of CASE_DIRS) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir)) {
      if (f.toLowerCase().endsWith('.json') && f !== 'index.json') out.push(`${dir}/${f}`);
    }
  }
  return out;
}

describe('case files on disk', () => {
  it('everyCaseFileLoads', () => {
    for (const path of caseFiles()) {
      const r = loadCase(readJson(path));
      expect(r.ok, `${path} failed to load:\n${r.errors.join('\n')}`).toBe(true);
    }
  });

  it('fibroadenomaCaseLoads', () => {
    const found = FIBROADENOMA_PATHS.find((p) => existsSync(p));
    expect(found, `fibroadenoma.json not found in ${FIBROADENOMA_PATHS.join(', ')}`).toBeTruthy();
    if (!found) return;
    const r = loadCase(readJson(found));
    expect(r.ok, `${found}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('fibroadenoma');
  });

  it('everyIdInIndexHasAFile', () => {
    const indexPath = 'public/data/cases/index.json';
    if (!existsSync(indexPath)) return;
    const idx = readJson(indexPath) as unknown;
    const ids: unknown[] = Array.isArray(idx)
      ? idx
      : idx && typeof idx === 'object' && Array.isArray((idx as { cases?: unknown }).cases)
        ? ((idx as { cases: unknown[] }).cases)
        : [];
    for (const entry of ids) {
      const id = typeof entry === 'string' ? entry : (entry as { id?: unknown } | null)?.id;
      expect(typeof id, 'index entry must have an id').toBe('string');
      expect(existsSync(`public/data/cases/${String(id)}.json`), `missing file for ${String(id)}`).toBe(true);
    }
  });
});
