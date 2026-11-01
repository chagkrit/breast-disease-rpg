// Rules / instructions screen shown before EVERY case start (owner 2026-11-01).
// Numbers come from the tuning file + the case's action_budget (never hard-coded).
// Text via textContent only; bold spans are built as elements.
import type { CaseData } from '../data/caseTypes';
import type { Tuning } from '../rules/tuning';
import './styles.css';

type Part = string | { b: string };

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, role?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (role) e.dataset.role = role;
  if (text !== undefined) e.textContent = text;
  return e;
}

export const RULES_TITLE_TH = 'คำชี้แจงก่อนเริ่มเคส';
export const RULES_START_TH = 'เข้าใจแล้ว เริ่มเคส';

/** The rule lines (exported for tests/reuse). Bold segments are {b}. */
export function ruleLines(data: CaseData, t: Tuning): Part[][] {
  const budget = Math.max(0, Math.trunc(data.action_budget));
  return [
    ['คุณมีโควตา ', { b: `${budget} ครั้ง` }, ' ตั้งแต่ซักประวัติ ตรวจร่างกาย สั่งตรวจ วินิจฉัย จนถึงรักษา — ทุกการเลือกใช้โควตา 1 ครั้ง ถ้าโควตาหมดก่อนเลือกการรักษา ผู้ป่วยจะล่าช้า'],
    ['เลือกสิ่งที่ไม่ควรทำ (เช่น ถามหรือส่งตรวจที่ไม่จำเป็นสำหรับผู้ป่วยรายนี้) ', { b: `เสีย ${t.xp_penalty_not_indicated} XP` }, ' และนับเป็นความล่าช้า'],
    ['ถามหรือตรวจสิ่งที่ไม่ผิดแต่ไม่จำเป็น ไม่เสีย XP แต่เปลืองโควตา — เลือกเท่าที่จำเป็น'],
    [`ข้ามขั้นที่จำเป็น (ซักประวัติ/ตรวจร่างกาย/สั่งตรวจ) เสีย ${t.xp_penalty_missing_required} XP ต่อข้อ; วินิจฉัยผิดเสีย ${t.xp_penalty_wrong_diagnosis} XP; รักษาผิดเสีย ${t.xp_penalty_wrong_treatment} XP`],
    [`ทำตามลำดับ ซักประวัติ → ตรวจร่างกาย → สั่งตรวจ → วินิจฉัย → รักษา: ข้ามไปขั้นถัดไปก่อนทำข้อที่จำเป็นของขั้นก่อนครบ, รักษาก่อนวินิจฉัย หรือทำหัตถการผิดลำดับ (เช่น เจาะดูดก่อนทำอัลตราซาวนด์) `, { b: `เสีย ${t.xp_penalty_out_of_order} XP` }, ' และนับเป็นความล่าช้า'],
    ['เลือกการรักษาแล้วเคสจบทันที — ทำครบ วินิจฉัยและรักษาถูก ไม่ล่าช้าเลย ได้ ', { b: `+${t.xp_correct} XP` }],
    ['หน้าอ้างอิงจาก textbook และเหตุผลที่เสียคะแนนจะแสดงในหน้าสรุปหลังจบเคส'],
  ];
}

/**
 * Mount the rules screen. `onStart` fires at most once (button); `onBack` (optional) adds a back button.
 * Returns an idempotent unmount that removes the DOM and disarms the buttons.
 */
export function mountRules(
  root: HTMLElement,
  data: CaseData,
  tuning: Tuning,
  onStart: () => void,
  onBack?: () => void,
): () => void {
  let live = true;
  let started = false;
  const screen = el('div', 'mn-root', 'rules');
  screen.setAttribute('role', 'dialog');
  screen.setAttribute('aria-modal', 'true');
  const titleId = `rules-title-${Math.random().toString(36).slice(2, 8)}`;
  screen.setAttribute('aria-labelledby', titleId);
  const panel = el('div', 'mn-panel mn-rules');
  const h = el('h1', 'mn-title', undefined, RULES_TITLE_TH);
  h.id = titleId;
  panel.append(h, el('p', 'mn-sub', 'rules-case', data.title_th));
  const ul = el('ul', 'mn-list mn-rules-list', 'rules-list');
  for (const parts of ruleLines(data, tuning)) {
    const li = el('li', 'mn-rule', 'rule');
    for (const p of parts) li.append(typeof p === 'string' ? document.createTextNode(p) : el('b', '', undefined, p.b));
    ul.append(li);
  }
  panel.append(ul);

  const row = el('div', 'mn-row');
  const start = el('button', 'mn-btn mn-btn-primary', 'rules-start', RULES_START_TH);
  start.type = 'button';
  start.addEventListener('click', () => {
    if (!live || started) return;
    started = true;
    onStart();
  });
  row.append(start);
  if (onBack !== undefined) {
    const back = el('button', 'mn-btn', 'rules-back', 'กลับ');
    back.type = 'button';
    back.addEventListener('click', () => {
      if (live) onBack();
    });
    row.append(back);
  }
  panel.append(row);
  screen.append(panel);
  root.append(screen);
  start.focus();

  return () => {
    live = false;
    screen.remove();
  };
}
