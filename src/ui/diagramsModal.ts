// Interactive Medical Diagrams (Option A): Breast & Axilla Exam + Stylized US / Mammogram / Pathology.
// Pure DOM + SVG (no innerHTML of untrusted text; all text via textContent).
import type { ExamZone, OrderDiagramKind } from '../data/investigationData';
import { sfx } from './sfx';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>, text?: string): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (text !== undefined) e.textContent = text;
  return e;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export function openBreastExamModal(
  root: HTMLElement,
  targetZone: ExamZone,
  zoneFindings: Record<ExamZone, string>,
  diagnosticEye: number,
): () => void {
  let position: 'sitting' | 'supine' = 'supine';
  const inspected = new Set<ExamZone>();

  const backdrop = el('div', 'inv-modal-backdrop');
  backdrop.dataset.role = 'diagram-modal';
  const card = el('div', 'inv-modal-card');

  const head = el('div', 'inv-modal-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('h3', 'inv-modal-title', 'Interactive Breast & Axilla Exam'),
    el('p', 'inv-modal-sub', diagnosticEye >= 2 ? 'แตะโซนที่ต้องการคลำตรวจ · Diagnostic Eye ช่วยไฮไลต์ตำแหน่งสำคัญ' : 'แตะโซนที่ต้องการคลำตรวจ (RUQ, RLQ, หัวนม, Axilla)'),
  );
  const closeBtn = el('button', 'cs-btn inv-close-btn', 'ปิด');
  closeBtn.type = 'button';
  head.append(titleWrap, closeBtn);

  const posRow = el('div', 'inv-pos-row');
  const btnSit = el('button', 'cs-btn inv-pos-btn', 'ท่านั่ง (Sitting)');
  const btnSup = el('button', 'cs-btn inv-pos-btn', 'ท่านอนหงาย (Supine)');
  btnSit.type = 'button';
  btnSup.type = 'button';
  posRow.append(btnSit, btnSup);

  const svgHost = el('div', 'inv-svg-host');
  const readout = el('div', 'inv-readout', 'แตะที่ตำแหน่งบนแผนภาพเต้านมขวาหรือรักแร้เพื่ออ่านผลการตรวจร่างกาย');

  card.append(head, posRow, svgHost, readout);
  backdrop.append(card);
  root.append(backdrop);

  function renderDiagram(): void {
    btnSit.setAttribute('aria-pressed', String(position === 'sitting'));
    btnSup.setAttribute('aria-pressed', String(position === 'supine'));
    svgHost.replaceChildren();

    const s = svgEl('svg', { viewBox: '0 0 320 220', class: 'inv-diagram-svg' });
    s.append(svgEl('text', { x: '160', y: '18', 'text-anchor': 'middle', fill: '#a9b6c4', 'font-size': '11', 'font-weight': '600' }, `เต้านมขวา & รักแร้ขวา — ${position === 'sitting' ? 'ท่านั่ง' : 'ท่านอนหงาย'}`));

    const hintZone = diagnosticEye >= 2 ? targetZone : null;

    // Axilla
    const gAx = svgEl('g', { class: 'inv-zone', cursor: 'pointer' });
    gAx.append(
      svgEl('ellipse', {
        cx: '64', cy: '72', rx: '34', ry: '24',
        fill: inspected.has('Axilla') ? '#0e7490' : '#1e293b',
        stroke: hintZone === 'Axilla' ? '#e8c46a' : '#4fb3a9',
        'stroke-width': hintZone === 'Axilla' ? '3' : '2',
        'stroke-dasharray': '4 2',
      }),
      svgEl('text', { x: '64', y: '76', 'text-anchor': 'middle', fill: '#f2f5f8', 'font-size': '11', 'font-weight': '700' }, 'Axilla'),
    );
    gAx.addEventListener('click', () => pickZone('Axilla'));
    s.append(gAx);

    // Base breast circle
    s.append(svgEl('circle', { cx: '175', cy: '124', r: '76', fill: '#273546', stroke: '#5a6f85', 'stroke-width': '2' }));

    // RUQ
    const gRuq = svgEl('g', { class: 'inv-zone', cursor: 'pointer' });
    gRuq.append(
      svgEl('path', {
        d: 'M175,124 L175,48 A76,76 0 0,0 99,124 Z',
        fill: inspected.has('RUQ') ? '#0284c7' : '#3a4c61',
        stroke: '#94a3b8', 'stroke-width': '1.5',
      }),
      svgEl('text', { x: '142', y: '98', 'text-anchor': 'middle', fill: '#fff', 'font-size': '12', 'font-weight': '700' }, 'RUQ'),
    );
    if (hintZone === 'RUQ') {
      gRuq.append(svgEl('circle', { cx: '144', cy: '94', r: '16', fill: 'none', stroke: '#e8c46a', 'stroke-width': '2.5', 'stroke-dasharray': '3 2' }));
    }
    gRuq.addEventListener('click', () => pickZone('RUQ'));
    s.append(gRuq);

    // RLQ
    const gRlq = svgEl('g', { class: 'inv-zone', cursor: 'pointer' });
    gRlq.append(
      svgEl('path', {
        d: 'M175,124 L99,124 A76,76 0 0,0 175,200 Z',
        fill: inspected.has('RLQ') ? '#0284c7' : '#3a4c61',
        stroke: '#94a3b8', 'stroke-width': '1.5',
      }),
      svgEl('text', { x: '142', y: '160', 'text-anchor': 'middle', fill: '#fff', 'font-size': '12', 'font-weight': '700' }, 'RLQ'),
    );
    if (hintZone === 'RLQ') {
      gRlq.append(svgEl('circle', { cx: '144', cy: '156', r: '16', fill: 'none', stroke: '#e8c46a', 'stroke-width': '2.5', 'stroke-dasharray': '3 2' }));
    }
    gRlq.addEventListener('click', () => pickZone('RLQ'));
    s.append(gRlq);

    // Inner quadrants reference
    s.append(
      svgEl('path', { d: 'M175,124 L175,48 A76,76 0 0,1 251,124 Z', fill: '#273546', stroke: '#5a6f85', 'stroke-width': '1' }),
      svgEl('path', { d: 'M175,124 L251,124 A76,76 0 0,1 175,200 Z', fill: '#273546', stroke: '#5a6f85', 'stroke-width': '1' }),
      svgEl('text', { x: '212', y: '98', 'text-anchor': 'middle', fill: '#8fa1b5', 'font-size': '10' }, 'UIQ'),
      svgEl('text', { x: '212', y: '160', 'text-anchor': 'middle', fill: '#8fa1b5', 'font-size': '10' }, 'LIQ'),
    );

    // Subareolar / Nipple
    const gNip = svgEl('g', { class: 'inv-zone', cursor: 'pointer' });
    gNip.append(
      svgEl('circle', {
        cx: '175', cy: '124', r: '24',
        fill: inspected.has('Subareolar') ? '#0284c7' : '#8b2640',
        stroke: hintZone === 'Subareolar' ? '#e8c46a' : '#fda4af',
        'stroke-width': hintZone === 'Subareolar' ? '3' : '2',
      }),
      svgEl('circle', { cx: '175', cy: '124', r: '7', fill: '#fecdd3' }),
      svgEl('text', { x: '175', y: '127', 'text-anchor': 'middle', fill: '#fff', 'font-size': '8', 'font-weight': '700' }, 'หัวนม'),
    );
    gNip.addEventListener('click', () => pickZone('Subareolar'));
    s.append(gNip);

    svgHost.append(s);
  }

  function pickZone(z: ExamZone): void {
    sfx.click();
    inspected.add(z);
    readout.textContent = `[${z} · ${position === 'sitting' ? 'ท่านั่ง' : 'ท่านอนหงาย'}] ${zoneFindings[z]}`;
    renderDiagram();
  }

  btnSit.addEventListener('click', () => { sfx.click(); position = 'sitting'; renderDiagram(); });
  btnSup.addEventListener('click', () => { sfx.click(); position = 'supine'; renderDiagram(); });

  const close = (): void => {
    backdrop.remove();
  };
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

  renderDiagram();
  return close;
}

export function openOrderDiagramModal(
  root: HTMLElement,
  kind: OrderDiagramKind,
  title: string,
  resultText: string,
  diagnosticEye: number,
): () => void {
  const backdrop = el('div', 'inv-modal-backdrop');
  backdrop.dataset.role = 'diagram-modal';
  const card = el('div', 'inv-modal-card');

  const head = el('div', 'inv-modal-head');
  const titleWrap = el('div', '');
  titleWrap.append(
    el('h3', 'inv-modal-title', title),
    el('p', 'inv-modal-sub', 'แตะที่รอยโรคบนภาพเพื่อดูจุดเด่นทางรังสี/พยาธิ'),
  );
  const closeBtn = el('button', 'cs-btn inv-close-btn', 'ปิด');
  closeBtn.type = 'button';
  head.append(titleWrap, closeBtn);

  const svgHost = el('div', 'inv-svg-host');
  const s = svgEl('svg', { viewBox: '0 0 320 200', class: 'inv-diagram-svg' });
  const hintStroke = diagnosticEye >= 2 ? '#e8c46a' : 'transparent';

  let note = 'แตะตำแหน่งสำคัญบนภาพเพื่อเน้นดูรายละเอียด';
  const readout = el('div', 'inv-readout', resultText);

  const targetGroup = svgEl('g', { cursor: 'pointer' });

  if (kind.startsWith('us_')) {
    s.append(
      svgEl('rect', { width: '320', height: '200', fill: '#080c14' }),
      svgEl('path', { d: 'M18,20 L302,20 L278,186 L42,186 Z', fill: '#1c293a', opacity: '0.7' }),
    );
    if (kind === 'us_fibroadenoma') {
      s.append(svgEl('rect', { x: '112', y: '112', width: '96', height: '66', fill: '#94a3b8', opacity: '0.16' }));
      targetGroup.append(
        svgEl('ellipse', { cx: '160', cy: '96', rx: '46', ry: '26', fill: '#0f172a', stroke: '#cbd5e1', 'stroke-width': '2' }),
        svgEl('ellipse', { cx: '160', cy: '96', rx: '54', ry: '33', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        svgEl('text', { x: '160', y: '100', 'text-anchor': 'middle', fill: '#7dd3fc', 'font-size': '10', 'font-weight': '700' }, 'Solid Oval 2 cm'),
      );
      note = 'Diagnostic Eye: ก้อนเนื้อตัน (solid) รูปวงรีขอบเรียบชัด แกนยาวขนานผิวหนัง (BI-RADS 4A)';
    } else if (kind === 'us_abscess') {
      targetGroup.append(
        svgEl('path', { d: 'M106,94 C104,64 148,54 184,62 C216,70 222,102 204,124 C184,142 124,138 110,118 Z', fill: '#020617', stroke: '#94a3b8', 'stroke-width': '4' }),
        svgEl('circle', { cx: '146', cy: '108', r: '3', fill: '#64748b' }),
        svgEl('circle', { cx: '170', cy: '114', r: '4', fill: '#64748b' }),
        svgEl('ellipse', { cx: '162', cy: '98', rx: '64', ry: '44', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        svgEl('text', { x: '162', y: '96', 'text-anchor': 'middle', fill: '#fda4af', 'font-size': '10', 'font-weight': '700' }, 'Abscess 3.5 cm'),
      );
      note = 'Diagnostic Eye: โพรงของเหลวขอบหนามี internal debris เหมาะกับการเจาะดูดด้วยเข็มนำทางด้วยอัลตราซาวนด์';
    } else if (kind === 'us_papilloma') {
      s.append(svgEl('path', { d: 'M28,84 L292,94 L292,126 L28,116 Z', fill: '#020617', stroke: '#64748b', 'stroke-width': '2' }));
      targetGroup.append(
        svgEl('ellipse', { cx: '165', cy: '106', rx: '22', ry: '13', fill: '#64748b', stroke: '#e2e8f0', 'stroke-width': '1.5' }),
        svgEl('circle', { cx: '165', cy: '106', r: '28', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        svgEl('text', { x: '165', y: '148', 'text-anchor': 'middle', fill: '#c4b5fd', 'font-size': '10', 'font-weight': '700' }, 'Intraductal Mass 0.8 cm'),
      );
      note = 'Diagnostic Eye: ท่อน้ำนมใหญ่ใต้หัวนมขยายและมีรอยโรคเนื้อตัน 0.8 ซม. ภายในท่อ (BI-RADS 4)';
    } else {
      // us_idc
      s.append(svgEl('rect', { x: '132', y: '126', width: '56', height: '58', fill: '#020617', opacity: '0.85' }));
      targetGroup.append(
        svgEl('polygon', { points: '160,54 174,76 196,74 182,98 192,122 164,132 140,126 128,100 138,76', fill: '#090d16', stroke: '#e2e8f0', 'stroke-width': '2' }),
        svgEl('circle', { cx: '160', cy: '96', r: '44', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        svgEl('text', { x: '160', y: '158', 'text-anchor': 'middle', fill: '#fcd34d', 'font-size': '10', 'font-weight': '700' }, 'Taller-than-wide · Shadowing'),
      );
      note = 'Diagnostic Eye: ก้อนขอบไม่เรียบเป็นแฉก แนวตั้งมากกว่าแนวนอน มีเงาด้านหลัง (BI-RADS 5)';
    }
  } else if (kind.startsWith('mammo_')) {
    s.append(
      svgEl('rect', { width: '320', height: '200', fill: '#020617' }),
      svgEl('path', { d: 'M36,18 C170,22 246,68 246,104 C246,148 170,182 36,186 Z', fill: '#283649', opacity: '0.78' }),
    );
    if (kind === 'mammo_dcis') {
      targetGroup.append(
        svgEl('circle', { cx: '148', cy: '86', r: '28', fill: '#1e293b', opacity: '0.6', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        ...[[140, 80], [148, 84], [156, 78], [144, 92], [154, 90], [136, 90], [160, 86]].map(([cx, cy]) =>
          svgEl('circle', { cx: String(cx), cy: String(cy), r: '2.2', fill: '#ffffff' }),
        ),
        svgEl('text', { x: '148', y: '132', 'text-anchor': 'middle', fill: '#7fd6a0', 'font-size': '10', 'font-weight': '700' }, 'Clustered Pleomorphic Calcifications (4C)'),
      );
      note = 'Diagnostic Eye: กลุ่มหินปูนรูปร่างหลากหลายเรียงเป็นเส้น/แตกกิ่ง (linear/branching) ในพื้นที่ 1.5 ซม.';
    } else if (kind === 'mammo_idc_diffuse') {
      targetGroup.append(
        svgEl('polygon', { points: '154,52 162,72 184,66 170,84 190,96 166,98 170,118 152,100 134,114 142,92 120,86 142,76', fill: '#e2e8f0', opacity: '0.92' }),
        ...[[90, 56], [104, 130], [122, 152], [186, 134], [202, 108], [110, 96], [174, 148], [86, 114]].map(([cx, cy]) =>
          svgEl('circle', { cx: String(cx), cy: String(cy), r: '2.3', fill: '#fde047' }),
        ),
        svgEl('circle', { cx: '154', cy: '88', r: '42', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
        svgEl('text', { x: '160', y: '174', 'text-anchor': 'middle', fill: '#fde047', 'font-size': '10', 'font-weight': '700' }, 'Spiculated Mass + Diffuse Microcalcifications'),
      );
      note = 'Diagnostic Eye: ก้อนขอบเป็นแฉก 3 ซม. ร่วมกับหินปูนกระจายทั่วเต้านม (diffuse) — ข้อห้ามของการผ่าตัดสงวนเต้า!';
    } else {
      targetGroup.append(
        svgEl('text', { x: '136', y: '104', 'text-anchor': 'middle', fill: '#7dd3fc', 'font-size': '11', 'font-weight': '700' }, 'BI-RADS 1 (Normal)'),
      );
      note = 'Diagnostic Eye: ไม่พบก้อนหรือหินปูนผิดปกติบนแมมโมแกรม ควรดูผลอัลตราซาวนด์ใต้หัวนมประกอบ';
    }
  } else {
    // Pathology / Microbiology microscope view
    s.append(svgEl('rect', { width: '320', height: '200', fill: '#0f172a' }));
    const ringColor = kind === 'path_idc' || kind === 'path_dcis' ? '#e2604f' : kind === 'path_abscess' ? '#e8a33d' : '#4fb3a9';
    targetGroup.append(
      svgEl('circle', { cx: '160', cy: '100', r: '74', fill: '#fdf2f8', stroke: ringColor, 'stroke-width': '4' }),
      svgEl('circle', { cx: '136', cy: '84', r: '15', fill: '#db2777', opacity: '0.4' }),
      svgEl('circle', { cx: '178', cy: '98', r: '19', fill: '#9333ea', opacity: '0.35' }),
      svgEl('circle', { cx: '150', cy: '126', r: '14', fill: '#be185d', opacity: '0.4' }),
      svgEl('circle', { cx: '160', cy: '100', r: '62', fill: 'none', stroke: hintStroke, 'stroke-width': '2.5', 'stroke-dasharray': '4 3' }),
      svgEl('text', { x: '160', y: '104', 'text-anchor': 'middle', fill: '#1e293b', 'font-size': '11', 'font-weight': '700' }, 'Pathology / Lab View'),
    );
    note = 'Diagnostic Eye: ตรวจสอบความสอดคล้องของผลชิ้นเนื้อกับภาพรังสีและลักษณะทางคลินิก';
  }

  targetGroup.addEventListener('click', () => {
    sfx.clue();
    readout.textContent = diagnosticEye >= 2 ? `${note}\n${resultText}` : resultText;
  });
  s.append(targetGroup);
  svgHost.append(s);

  card.append(head, svgHost, readout);
  backdrop.append(card);
  root.append(backdrop);

  const close = (): void => backdrop.remove();
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  return close;
}
