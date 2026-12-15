// Stylized 2.5D SVG Exam Room Fallback shown when WebGL / 3D GLB scene is unavailable.
// Uses pure SVG DOM elements (no external assets) with smooth CSS camera focus transitions.
import type { PatientLook } from '../data/investigationData';

export type FallbackFocus = 'overview' | 'history' | 'exam' | 'order' | 'confrontation';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

const FOCUS_TRANSFORM: Record<FallbackFocus, string> = {
  overview: 'scale(1) translate(0%, 0%)',
  history: 'scale(1.36) translate(14%, -4%)',
  exam: 'scale(1.36) translate(-14%, -4%)',
  order: 'scale(1.42) translate(0%, -6%)',
  confrontation: 'scale(1.28) translate(-3%, -2%)',
};

export interface FallbackSceneHandle {
  el: HTMLElement;
  setFocus(f: FallbackFocus): void;
  setStability(stability: number): void;
}

export function createFallbackScene(look: PatientLook): FallbackSceneHandle {
  const wrap = document.createElement('div');
  wrap.className = 'cs-fallback-scene';
  wrap.dataset.role = 'fallback-scene';
  wrap.setAttribute('aria-hidden', 'true');

  const svg = svgEl('svg', { viewBox: '0 0 640 360', preserveAspectRatio: 'xMidYMid slice', class: 'cs-fallback-svg' });

  // Background wall & floor
  svg.append(
    svgEl('rect', { x: '0', y: '0', width: '640', height: '235', fill: '#121d2d' }),
    svgEl('rect', { x: '0', y: '235', width: '640', height: '125', fill: '#1c2839' }),
    svgEl('line', { x1: '0', y1: '235', x2: '640', y2: '235', stroke: '#33465c', 'stroke-width': '2' }),
    svgEl('rect', { x: '24', y: '42', width: '592', height: '6', rx: '3', fill: '#4fb3a9', opacity: '0.45' }),
  );

  // Center Radiology LightBox & Desk
  svg.append(
    svgEl('rect', { x: '256', y: '96', width: '128', height: '78', rx: '7', fill: '#0b1220', stroke: '#4a5d72', 'stroke-width': '3' }),
    svgEl('rect', { x: '264', y: '104', width: '112', height: '62', rx: '3', fill: '#0f4c64', opacity: '0.9' }),
    svgEl('circle', { cx: '298', cy: '135', r: '15', fill: 'none', stroke: '#7dd3fc', 'stroke-width': '2', 'stroke-dasharray': '4 3' }),
    svgEl('line', { x1: '324', y1: '120', x2: '364', y2: '120', stroke: '#bae6fd', 'stroke-width': '2', opacity: '0.8' }),
    svgEl('line', { x1: '324', y1: '134', x2: '358', y2: '134', stroke: '#bae6fd', 'stroke-width': '2', opacity: '0.6' }),
    svgEl('line', { x1: '324', y1: '148', x2: '350', y2: '148', stroke: '#bae6fd', 'stroke-width': '2', opacity: '0.5' }),
    svgEl('rect', { x: '314', y: '174', width: '12', height: '18', fill: '#64748b' }),
    svgEl('rect', { x: '232', y: '192', width: '176', height: '14', rx: '3', fill: '#334155' }),
    svgEl('rect', { x: '248', y: '206', width: '10', height: '54', fill: '#475569' }),
    svgEl('rect', { x: '382', y: '206', width: '10', height: '54', fill: '#475569' }),
  );

  // Patient Aura + Chair + Stylized Patient (Left)
  const aura = svgEl('ellipse', { cx: '148', cy: '286', rx: '54', ry: '14', fill: '#4fb3a9', opacity: '0.32' });
  svg.append(
    aura,
    svgEl('rect', { x: '116', y: '208', width: '64', height: '66', rx: '10', fill: '#334155' }),
    svgEl('path', { d: 'M116 244 C116 196 180 196 180 244 Z', fill: look.gownColor }),
    svgEl('circle', { cx: '148', cy: '166', r: '24', fill: look.skinColor }),
    svgEl('path', { d: 'M122 164 C122 134 174 134 174 164 C162 150 134 150 122 164 Z', fill: look.hairColor }),
  );

  // Exam Table (Right)
  svg.append(
    svgEl('rect', { x: '454', y: '210', width: '144', height: '64', rx: '6', fill: '#334155' }),
    svgEl('rect', { x: '448', y: '196', width: '156', height: '18', rx: '5', fill: '#0f766e' }),
    svgEl('rect', { x: '554', y: '182', width: '38', height: '14', rx: '4', fill: '#f1f5f9' }),
  );

  // Attending Spotlight (visible during Confrontation)
  const attending = svgEl('g', { opacity: '0' });
  attending.append(
    svgEl('rect', { x: '310', y: '126', width: '74', height: '148', rx: '24', fill: '#f8fafc', opacity: '0.94' }),
    svgEl('circle', { cx: '347', cy: '104', r: '22', fill: '#ecc09a' }),
    svgEl('rect', { x: '332', y: '98', width: '30', height: '6', rx: '2', fill: '#0f172a' }),
  );
  svg.append(attending);

  wrap.append(svg);

  return {
    el: wrap,
    setFocus(f: FallbackFocus) {
      svg.style.transform = FOCUS_TRANSFORM[f];
      attending.setAttribute('opacity', f === 'confrontation' ? '1' : '0');
    },
    setStability(stability: number) {
      const color = stability < 50 ? '#e2604f' : stability >= 80 ? '#4fb3a9' : '#e8a33d';
      aura.setAttribute('fill', color);
    },
  };
}
