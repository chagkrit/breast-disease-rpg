import { describe, expect, it } from 'vitest';
import { COLLAPSED_CLASS, HIDE_MENU_LABEL_TH, SHOW_MENU_LABEL_TH, applyMenuState, toggleAriaExpanded, toggleLabel } from '../../../src/ui/menuToggle';

describe('menu toggle state', () => {
  it('labels and aria-expanded follow the collapsed state', () => {
    expect(toggleLabel(false)).toBe('▼ ซ่อนเมนู ดูผู้ป่วย');
    expect(toggleLabel(true)).toBe('▲ แสดงเมนูคำถาม');
    expect(HIDE_MENU_LABEL_TH).not.toBe(SHOW_MENU_LABEL_TH);
    expect(toggleAriaExpanded(false)).toBe('true');
    expect(toggleAriaExpanded(true)).toBe('false');
  });
  it('applyMenuState sets class, label and aria together and is reversible', () => {
    const menu = document.createElement('div');
    const btn = document.createElement('button');
    applyMenuState(menu, btn, true);
    expect(menu.classList.contains(COLLAPSED_CLASS)).toBe(true);
    expect(btn.textContent).toBe(SHOW_MENU_LABEL_TH);
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    applyMenuState(menu, btn, false);
    expect(menu.classList.contains(COLLAPSED_CLASS)).toBe(false);
    expect(btn.textContent).toBe(HIDE_MENU_LABEL_TH);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
  });
});
