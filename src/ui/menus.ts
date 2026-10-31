// Menus: gender select, case list, and the approved-case loader (Task 9).
// All text is set via textContent. Each mount returns an unmount function.
import { loadCase } from '../data/caseLoader';
import type { CaseData } from '../data/caseTypes';
import { doctorTitle, type DoctorGender } from '../rules/profile';
import './styles.css';

export interface CaseListEntry {
  id: string;
  title_th: string;
  completed: number;
}

const SAFE_ID = /^[A-Za-z0-9_-]+$/;
const SVG_NS = 'http://www.w3.org/2000/svg';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, role?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (role) e.dataset.role = role;
  if (text !== undefined) e.textContent = text;
  return e;
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

/** Simple drawn doctor avatar (no photos); differs by gender. */
function avatar(g: DoctorGender): SVGSVGElement {
  const s = svg('svg', { viewBox: '0 0 64 64', width: '56', height: '56', 'aria-hidden': 'true' });
  s.setAttribute('class', 'mn-avatar');
  s.dataset.role = 'avatar';
  s.dataset.gender = g;
  const hair = g === 'female' ? '#5a3a2a' : '#2b2b33';
  if (g === 'female') s.append(svg('rect', { x: '14', y: '14', width: '36', height: '40', rx: '16', fill: hair }));
  s.append(
    svg('circle', { cx: '32', cy: '24', r: '12', fill: '#f1c9a5' }),
    svg('path', { d: 'M20 22 Q32 6 44 22 Q38 14 32 14 Q26 14 20 22Z', fill: hair }),
    svg('path', { d: 'M10 64 Q10 40 32 40 Q54 40 54 64Z', fill: '#ffffff' }),
    svg('path', { d: 'M27 40 L32 50 L37 40Z', fill: '#4fb3a9' }),
  );
  return s;
}

export function mountGenderSelect(root: HTMLElement, onChosen: (g: DoctorGender) => void, onBack?: () => void): () => void {
  const screen = el('div', 'mn-root', 'gender-select');
  const panel = el('div', 'mn-panel');
  panel.append(el('h1', 'mn-title', undefined, 'เลือกแพทย์ของคุณ'), el('p', 'mn-sub', undefined, 'เลือกคำนำหน้าชื่อและมือที่จะปรากฏในห้องตรวจ'));
  const row = el('div', 'mn-row');
  const defs: [DoctorGender, string][] = [
    ['male', 'นพ. (ชาย)'],
    ['female', 'พญ. (หญิง)'],
  ];
  for (const [g, label] of defs) {
    const b = el('button', 'mn-btn mn-gender', 'gender');
    b.type = 'button';
    b.dataset.gender = g;
    b.append(avatar(g), el('span', '', undefined, label));
    b.addEventListener('click', () => onChosen(g));
    row.append(b);
  }
  panel.append(row);
  if (onBack !== undefined) {
    const back = el('button', 'mn-btn mn-back', 'gender-back', 'กลับ');
    back.type = 'button';
    back.addEventListener('click', onBack);
    panel.append(back);
  }
  screen.append(panel);
  root.append(screen);
  return () => screen.remove();
}

export function mountCaseList(
  root: HTMLElement,
  entries: CaseListEntry[],
  level: number,
  xp: number,
  gender: DoctorGender,
  onSelect: (id: string) => void,
  onSettings: () => void,
): () => void {
  const screen = el('div', 'mn-root', 'case-list');
  const panel = el('div', 'mn-panel');
  const head = el('div', 'mn-head');
  const who = el('div', 'mn-who');
  who.append(avatar(gender));
  const info = el('div', '');
  const t = el('div', '');
  t.append(el('b', '', 'doctor-title', doctorTitle(gender)));
  info.append(t, el('span', 'mn-stat', 'level', `Lv ${level}`), ' · ', el('span', 'mn-stat', 'xp', `XP ${xp}`));
  who.append(info);
  const settings = el('button', 'mn-btn', 'settings', 'ตั้งค่า');
  settings.type = 'button';
  settings.addEventListener('click', onSettings);
  head.append(who, settings);
  panel.append(head, el('h1', 'mn-title', undefined, 'เลือกเคสผู้ป่วย'));
  if (entries.length === 0) {
    panel.append(el('p', 'mn-empty', 'empty', 'ยังไม่มีเคส — เคสใหม่จะเพิ่มเข้ามาเร็ว ๆ นี้'));
  } else {
    const list = el('div', 'mn-cases');
    for (const e of entries) {
      const b = el('button', 'mn-btn mn-case', 'case-item');
      b.type = 'button';
      b.dataset.caseId = e.id;
      b.append(el('span', '', undefined, e.title_th));
      if (e.completed > 0) b.append(' ', el('b', 'mn-tick', undefined, '✓'));
      b.addEventListener('click', () => onSelect(e.id));
      list.append(b);
    }
    panel.append(list);
  }
  screen.append(panel);
  root.append(screen);
  return () => screen.remove();
}

/**
 * Reads data/cases/index.json (string[] of case ids) then each case via loadCase.
 * Broken cases are skipped with console.error naming the file. Never throws.
 */
export async function loadApprovedCases(fetchJson: (url: string) => Promise<unknown>): Promise<CaseData[]> {
  const indexUrl = 'data/cases/index.json';
  let ids: unknown;
  try {
    ids = await fetchJson(indexUrl);
  } catch (e) {
    console.error(`${indexUrl}: cannot load case index (${e instanceof Error ? e.message : String(e)})`);
    return [];
  }
  if (!Array.isArray(ids)) {
    console.error(`${indexUrl}: must be a JSON array of case id strings`);
    return [];
  }
  const out: CaseData[] = [];
  for (const id of ids as unknown[]) {
    if (typeof id !== 'string' || !SAFE_ID.test(id)) {
      console.error(`${indexUrl}: skipped invalid case id ${JSON.stringify(id)}`);
      continue;
    }
    const url = `data/cases/${id}.json`;
    try {
      const r = loadCase(await fetchJson(url));
      if (!r.ok || r.data === null) {
        console.error(`${url}: case skipped\n${r.errors.join('\n')}`);
      } else if (r.data.id !== id) {
        console.error(`${url}: case skipped (file id '${r.data.id}' does not match index id '${id}')`);
      } else {
        out.push(r.data);
      }
    } catch (e) {
      console.error(`${url}: case skipped (${e instanceof Error ? e.message : String(e)})`);
    }
  }
  return out;
}
