import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';

const CASE_DIRS = ['public/data/cases', 'docs/drafts/cases'];
const FIBROADENOMA_PATH = 'public/data/cases/fibroadenoma.json'; // owner-approved 2026-10-31 (Task 11b)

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
    expect(existsSync(FIBROADENOMA_PATH), `${FIBROADENOMA_PATH} must exist (real, owner-approved case)`).toBe(true);
    const r = loadCase(readJson(FIBROADENOMA_PATH));
    expect(r.ok, `${FIBROADENOMA_PATH}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('fibroadenoma');
  });

  it('abscessMastitisCaseLoads', () => {
    const path = 'public/data/cases/abscess_mastitis.json'; // owner-approved 2026-11-01
    const r = loadCase(readJson(path));
    expect(r.ok, `${path}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('abscess_mastitis');
  });

  it('papillomaNippleDischargeCaseLoads', () => {
    const path = 'public/data/cases/papilloma_nipple_discharge.json'; // owner-approved 2026-11-02
    const r = loadCase(readJson(path));
    expect(r.ok, `${path}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('papilloma_nipple_discharge');
  });

  it('dcisCaseLoads', () => {
    const path = 'public/data/cases/dcis.json'; // owner-approved 2026-11-02
    const r = loadCase(readJson(path));
    expect(r.ok, `${path}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('dcis');
  });

  it('hrPositiveEarlyCaseLoads', () => {
    const path = 'public/data/cases/hr_positive_early.json'; // owner-approved 2026-11-02
    const r = loadCase(readJson(path));
    expect(r.ok, `${path}:\n${r.errors.join('\n')}`).toBe(true);
    expect(r.data?.id).toBe('hr_positive_early');
  });

  it('publicIndexListsApprovedCases', () => {
    expect(readJson('public/data/cases/index.json')).toEqual(['fibroadenoma', 'abscess_mastitis', 'papilloma_nipple_discharge', 'dcis', 'hr_positive_early']);
  });

  it('indexIsAStringArrayAndEveryIdHasAFile', () => {
    const indexPath = 'public/data/cases/index.json';
    expect(existsSync(indexPath), 'public/data/cases/index.json must exist').toBe(true);
    const idx = readJson(indexPath);
    expect(Array.isArray(idx), 'index.json must be a JSON array of case id strings').toBe(true);
    for (const id of idx as unknown[]) {
      expect(typeof id, `index entry ${JSON.stringify(id)} must be a string`).toBe('string');
      expect(existsSync(`public/data/cases/${String(id)}.json`), `missing file for ${String(id)}`).toBe(true);
    }
  });
});
