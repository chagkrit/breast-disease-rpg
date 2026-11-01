// Phone menu toggle state (owner 2026-11-01): collapse the bottom menu to one button so the patient fills the screen.
export const HIDE_MENU_LABEL_TH = '▼ ซ่อนเมนู ดูผู้ป่วย';
export const SHOW_MENU_LABEL_TH = '▲ แสดงเมนูคำถาม';
export const COLLAPSED_CLASS = 'cs-collapsed';

export function toggleLabel(collapsed: boolean): string {
  return collapsed ? SHOW_MENU_LABEL_TH : HIDE_MENU_LABEL_TH;
}
export function toggleAriaExpanded(collapsed: boolean): 'true' | 'false' {
  return collapsed ? 'false' : 'true';
}
/** Apply the collapsed state to the menu element and its toggle button. */
export function applyMenuState(menu: HTMLElement, button: HTMLButtonElement, collapsed: boolean): void {
  menu.classList.toggle(COLLAPSED_CLASS, collapsed);
  button.textContent = toggleLabel(collapsed);
  button.setAttribute('aria-expanded', toggleAriaExpanded(collapsed));
}
