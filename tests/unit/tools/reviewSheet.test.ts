import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCase } from '../../../src/data/caseLoader';
import type { CaseData } from '../../../src/data/caseTypes';
import { casePath, isValidCaseId, renderReviewSheet, runReview } from '../../../tools/reviewSheet';

function fixture(): CaseData {
  const raw = JSON.parse(readFileSync('tests/fixtures/case_valid.json', 'utf8'));
  const r = loadCase(raw);
  if (!r.ok || r.data === null) throw new Error('fixture invalid: ' + r.errors.join('; '));
  return r.data;
}

/** Text of one "## " section (heading line through the line before the next "## "). */
function section(md: string, headingPart: string): string[] {
  const lines = md.split('\n');
  const start = lines.findIndex((l) => l.startsWith('## ') && l.includes(headingPart));
  expect(start, `section "${headingPart}" exists`).toBeGreaterThanOrEqual(0);
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  return lines.slice(start, end);
}

describe('renderReviewSheet (ported from test_review_sheet.gd)', () => {
  it('lists every option exactly once with label, tag and page (old: lists_every_option_with_tag_and_page)', () => {
    const d = fixture();
    const rows = section(renderReviewSheet(d), 'ตารางตัวเลือก').filter((l) => l.startsWith('| ') && !l.startsWith('| ขั้น'));
    expect(rows.length).toBe(d.options.length);
    const tagTh = {
      required: 'จำเป็น (required)',
      acceptable: 'ยอมรับได้ (acceptable)',
      not_indicated: 'ไม่มีข้อบ่งชี้ (not_indicated)',
    };
    for (const o of d.options) {
      const mine = rows.filter((l) => l.includes(o.label_th));
      expect(mine.length, o.id).toBe(1);
      expect(mine[0]).toContain(tagTh[o.tag]);
      expect(mine[0]).toContain(`หน้า ${o.source_page}`);
    }
  });

  it('answer key section has the exact diagnosis and treatment lines (old: shows_answer_key_first)', () => {
    const d = fixture();
    const key = section(renderReviewSheet(d), 'เฉลย');
    expect(key.some((l) => l === '- การวินิจฉัยที่ถูกต้อง: วินิจฉัยสมมติ (หน้า 850)')).toBe(true);
    expect(key.some((l) => l === '- การรักษาที่ถูกต้อง: รักษาสมมติ (หน้า 865)')).toBe(true);
  });

  it('section order: เฉลย < vignette < table < delay < summary', () => {
    const md = renderReviewSheet(fixture());
    const pos = [
      md.indexOf('## เฉลย'),
      md.indexOf('ข้อความสมมติสำหรับทดสอบ'),
      md.indexOf('| ขั้น'),
      md.indexOf('## ผลของความล่าช้า'),
      md.indexOf('## สรุปที่ผู้เล่นจะเห็น'),
    ];
    expect(pos.every((p) => p >= 0)).toBe(true);
    for (let i = 1; i < pos.length; i++) expect(pos[i]!).toBeGreaterThan(pos[i - 1]!);
  });

  it('lists delay outcomes and summary points with pages (old: lists_delay_outcomes_and_summary_points_with_pages)', () => {
    const md = renderReviewSheet(fixture());
    const delay = section(md, 'ผลของความล่าช้า');
    expect(delay).toContain('1. ล่าช้าเล็กน้อย (หน้า 845)');
    expect(delay).toContain('2. ล่าช้ามาก (หน้า 846)');
    const sum = section(md, 'สรุปที่ผู้เล่นจะเห็น');
    expect(sum).toContain('1. ประเด็นสมมติ (หน้า 860)');
    expect(sum).toContain('   - ข้อความอ้างอิงจากตำรา: "placeholder quote"');
  });

  it('delay heading does not claim a sort order the code does not apply', () => {
    const md = renderReviewSheet(fixture());
    expect(md).not.toContain('เรียงจากน้อยไปมาก');
  });

  it('empty delay_outcomes says plainly the textbook gives none (old: says_plainly_when_no_delay_outcomes)', () => {
    const d = fixture();
    d.delay_outcomes = [];
    const delay = section(renderReviewSheet(d), 'ผลของความล่าช้า');
    expect(delay).toContain('ตำราไม่ได้ระบุผลของความล่าช้าสำหรับเคสนี้ เกมจะแสดงเพียงคำว่า "ล่าช้า" เท่านั้น');
    expect(delay.join('\n')).not.toContain('ล่าช้าเล็กน้อย');
  });

  it('unknown correct id renders a warning, not a silent id', () => {
    const d = fixture();
    d.correct_diagnosis_id = 'nope_dx';
    d.correct_treatment_id = 'nope_tx';
    const key = section(renderReviewSheet(d), 'เฉลย');
    expect(key).toContain('- การวินิจฉัยที่ถูกต้อง: ⚠ ไม่พบตัวเลือก id=nope_dx');
    expect(key).toContain('- การรักษาที่ถูกต้อง: ⚠ ไม่พบตัวเลือก id=nope_tx');
  });

  it('pipes and newlines (incl. CR) in cells do not break the table', () => {
    const d = fixture();
    d.options[0]!.label_th = 'ก|ข\r\nค\nง\rจ';
    d.options[0]!.result_th = 'ผล|หนึ่ง\r\nสอง';
    const rows = section(renderReviewSheet(d), 'ตารางตัวเลือก').filter((l) => l.startsWith('|'));
    expect(rows.length).toBe(2 + d.options.length);
    // an unescaped pipe count: header has 6 pipes (5 columns); every row must too
    for (const r of rows) expect(r.replace(/\\\|/g, '').split('|').length - 1).toBe(6);
    const row = rows.find((l) => l.includes('ก\\|ข'))!;
    expect(row).toContain('ก\\|ข  ค ง จ'); // each of \r and \n becomes one space
    expect(row).toContain('ผล\\|หนึ่ง  สอง');
    expect(renderReviewSheet(d)).not.toContain('\r');
  });
});

describe('case id guard and CLI', () => {
  it('rejects path characters and accepts safe ids (old: case_id_guard_rejects_path_characters)', () => {
    for (const bad of ['../x', 'a/b', 'a\\b', '', 'x.json', 'a b', '..', 'fibro adenoma', 'abc\n', 'ก']) {
      expect(isValidCaseId(bad), JSON.stringify(bad)).toBe(false);
    }
    for (const good of ['fibroadenoma', 'case_01', 'Case-2']) expect(isValidCaseId(good), good).toBe(true);
  });

  it('casePath switches to drafts dir (old: case_path_switches_to_drafts_dir)', () => {
    expect(casePath('fibroadenoma', false)).toBe('public/data/cases/fibroadenoma.json');
    expect(casePath('fibroadenoma', true)).toBe('docs/drafts/cases/fibroadenoma.json');
  });

  function tmpRoot(): string {
    const root = mkdtempSync(join(tmpdir(), 'review-'));
    mkdirSync(join(root, 'docs/drafts/cases'), { recursive: true });
    mkdirSync(join(root, 'public/data/cases'), { recursive: true });
    return root;
  }
  const quiet = { log: () => {}, error: () => {} };

  it('bad id exits 2 before reading or writing anything (old: run_rejects_bad_case_id_before_reading)', () => {
    const root = tmpRoot();
    expect(runReview(['../x'], root, quiet)).toBe(2);
    expect(runReview(['a/b', '--draft'], root, quiet)).toBe(2);
    expect(existsSync(join(root, 'docs/review'))).toBe(false);
    expect(existsSync(join(root, 'docs/x.md'))).toBe(false);
  });

  it('usage errors exit 2', () => {
    const root = tmpRoot();
    expect(runReview([], root, quiet)).toBe(2);
    expect(runReview(['a', 'b'], root, quiet)).toBe(2);
    expect(runReview(['a', '--draft', 'x'], root, quiet)).toBe(2);
  });

  it('missing file exits 1 and writes nothing', () => {
    const root = tmpRoot();
    expect(runReview(['nothere', '--draft'], root, quiet)).toBe(1);
    expect(existsSync(join(root, 'docs/review'))).toBe(false);
  });

  it('invalid case JSON exits 1 and prints the errors', () => {
    const root = tmpRoot();
    writeFileSync(join(root, 'docs/drafts/cases/bad.json'), '{"id":"bad"}');
    const errs: string[] = [];
    expect(runReview(['bad', '--draft'], root, { log: () => {}, error: (m) => errs.push(m) })).toBe(1);
    expect(errs.length).toBeGreaterThan(0);
    expect(existsSync(join(root, 'docs/review/bad.md'))).toBe(false);
  });

  it('non-JSON file exits 1', () => {
    const root = tmpRoot();
    writeFileSync(join(root, 'docs/drafts/cases/junk.json'), 'not json');
    expect(runReview(['junk', '--draft'], root, quiet)).toBe(1);
  });

  it('valid draft writes docs/review/<id>.md equal to renderReviewSheet; non-draft reads public/', () => {
    const root = tmpRoot();
    const text = readFileSync('tests/fixtures/case_valid.json', 'utf8');
    writeFileSync(join(root, 'docs/drafts/cases/case_a.json'), text);
    writeFileSync(join(root, 'public/data/cases/case_b.json'), text);
    expect(runReview(['case_a', '--draft'], root, quiet)).toBe(0);
    expect(runReview(['case_b'], root, quiet)).toBe(0);
    const expected = renderReviewSheet(fixture());
    expect(readFileSync(join(root, 'docs/review/case_a.md'), 'utf8')).toBe(expected);
    expect(readFileSync(join(root, 'docs/review/case_b.md'), 'utf8')).toBe(expected);
    // non-draft must not read drafts
    expect(runReview(['case_a'], root, quiet)).toBe(1);
  });
});
