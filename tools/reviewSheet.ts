// Owner review sheet: renders a case as Thai Markdown so the owner can check every fact
// against the textbook without reading code. Ported from tools/review_sheet.gd.
// CLI: npm run review -- <case_id> [--draft]
//   reads public/data/cases/<id>.json (or docs/drafts/cases/<id>.json with --draft),
//   writes docs/review/<id>.md.  Exit codes: 0 ok, 1 load/validate/write error, 2 usage or bad id.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCase } from '../src/data/caseLoader';
import type { CaseData } from '../src/data/caseTypes';

const CASES_DIR = 'public/data/cases';
const DRAFTS_DIR = 'docs/drafts/cases';
const REVIEW_DIR = 'docs/review';
const DRAFT_FLAG = '--draft';
const USAGE = 'usage: npm run review -- <case_id> [--draft]';

const STAGE_TH: Record<string, string> = {
  history: 'ซักประวัติ',
  exam: 'ตรวจร่างกาย',
  order: 'สั่งตรวจ',
  diagnosis: 'วินิจฉัย',
  treatment: 'รักษา',
};
const TAG_TH: Record<string, string> = {
  required: 'จำเป็น (required)',
  acceptable: 'ยอมรับได้ (acceptable)',
  not_indicated: 'ไม่มีข้อบ่งชี้ (not_indicated)',
};

/** True when the id is safe to use as a file name: only A-Z a-z 0-9 _ - (whole string). */
export function isValidCaseId(id: string): boolean {
  return /^[A-Za-z0-9_-]+$/.test(id);
}

/** Path (relative to the project root) of the case JSON. */
export function casePath(id: string, draft: boolean): string {
  return `${draft ? DRAFTS_DIR : CASES_DIR}/${id}.json`;
}

function cell(text: string): string {
  return text.replaceAll('|', '\\|').replaceAll('\r', ' ').replaceAll('\n', ' ');
}

function answerLine(data: CaseData, optionId: string): string {
  const o = data.options.find((x) => x.id === optionId);
  return o ? `${o.label_th} (หน้า ${o.source_page})` : `⚠ ไม่พบตัวเลือก id=${optionId}`;
}

export function renderReviewSheet(data: CaseData): string {
  const L: string[] = [];
  L.push(`# เอกสารตรวจเคส: ${data.title_th}`, '');
  L.push(`รหัสเคส: \`${data.id}\`  |  จำนวนการกระทำที่ผู้เล่นทำได้: ${data.action_budget}`, '');
  L.push('> วิธีตรวจ: เทียบแต่ละบรรทัดกับหน้าตำราที่ระบุ หากไม่ตรงให้ทำเครื่องหมายและแจ้งผู้พัฒนา', '');
  L.push('## เฉลย (คำตอบที่ถูกต้องของเคสนี้)', '');
  L.push(`- การวินิจฉัยที่ถูกต้อง: ${answerLine(data, data.correct_diagnosis_id)}`);
  L.push(`- การรักษาที่ถูกต้อง: ${answerLine(data, data.correct_treatment_id)}`, '');
  L.push('## เรื่องราวผู้ป่วย (ข้อความที่ผู้เล่นเห็นตอนเริ่ม)', '');
  L.push(data.vignette_th, '');
  L.push('## ตารางตัวเลือกทั้งหมด', '');
  L.push('| ขั้น | ตัวเลือก | ป้าย | ผลที่ผู้เล่นได้รับ | หน้าตำรา |');
  L.push('|---|---|---|---|---|');
  for (const o of data.options) {
    L.push(
      `| ${STAGE_TH[o.stage] ?? o.stage} | ${cell(o.label_th)} | ${TAG_TH[o.tag] ?? o.tag} | ${cell(o.result_th)} | หน้า ${o.source_page} |`,
    );
  }
  L.push('');
  // Listed in the order stored in the case file (not re-sorted here), so no sort order is claimed.
  L.push('## ผลของความล่าช้า (ตามลำดับในไฟล์เคส)', '');
  if (data.delay_outcomes.length === 0) {
    L.push('ตำราไม่ได้ระบุผลของความล่าช้าสำหรับเคสนี้ เกมจะแสดงเพียงคำว่า "ล่าช้า" เท่านั้น');
  } else {
    data.delay_outcomes.forEach((d, i) => L.push(`${i + 1}. ${d.text_th} (หน้า ${d.source_page})`));
  }
  L.push('');
  // Option-specific bad outcomes and extra (non-textbook) references are shown to players in the summary, so the owner must see them here too.
  const withConsequence = data.options.filter((o) => o.consequence !== undefined);
  if (withConsequence.length > 0) {
    L.push('## ผลเสียเฉพาะตัวเลือก (แสดงในหน้าสรุปแทนข้อความล่าช้าทั่วไป)', '');
    for (const o of withConsequence) L.push(`- ${cell(o.label_th)}: ${cell(o.consequence!.text_th)} (หน้า ${o.consequence!.source_page})`);
    L.push('');
  }
  if ((data.extra_references ?? []).length > 0) {
    L.push('## แหล่งอ้างอิงเพิ่มเติม (นอกตำรา แสดงใต้อ้างอิงตำราในหน้าสรุป)', '');
    for (const r of data.extra_references ?? []) L.push(`- ${r}`);
    L.push('');
  }
  L.push('## สรุปที่ผู้เล่นจะเห็น', '');
  data.summary_points.forEach((s, i) => {
    L.push(`${i + 1}. ${s.text_th} (หน้า ${s.source_page})`);
    L.push(`   - ข้อความอ้างอิงจากตำรา: "${s.quote_en}"`);
  });
  L.push('');
  return L.join('\n');
}

export interface Io {
  log: (msg: string) => void;
  error: (msg: string) => void;
}

/** CLI body. `args` excludes node/script. `root` is the project root. Returns the exit code. */
export function runReview(args: string[], root: string, io: Io = console): number {
  const draft = args.includes(DRAFT_FLAG);
  const positional = args.filter((a) => a !== DRAFT_FLAG);
  if (positional.length !== 1 || args.length > 2 || args.filter((a) => a === DRAFT_FLAG).length > 1) {
    io.error(USAGE);
    return 2;
  }
  const id = positional[0]!;
  if (!isValidCaseId(id)) {
    io.error(`invalid case id '${id}' (allowed: ^[A-Za-z0-9_-]+$)`);
    return 2;
  }
  const inPath = join(root, casePath(id, draft));
  if (!existsSync(inPath)) {
    io.error(`case file not found: ${casePath(id, draft)}`);
    return 1;
  }
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(inPath, 'utf8'));
  } catch (e) {
    io.error(`cannot parse ${casePath(id, draft)}: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
  const r = loadCase(raw);
  if (!r.ok || r.data === null) {
    for (const e of r.errors) io.error(e);
    return 1;
  }
  const outRel = `${REVIEW_DIR}/${id}.md`;
  try {
    mkdirSync(join(root, REVIEW_DIR), { recursive: true });
    writeFileSync(join(root, outRel), renderReviewSheet(r.data), 'utf8');
  } catch (e) {
    io.error(`cannot write ${outRel}: ${e instanceof Error ? e.message : String(e)}`);
    return 1;
  }
  io.log(`wrote ${outRel}`);
  return 0;
}

// Run only when executed directly (not when imported by tests).
if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = runReview(process.argv.slice(2), process.cwd());
}
