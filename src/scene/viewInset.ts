// Shared layout rule (owner 2026-11-01): on viewports at least WIDE_MIN_PX wide the in-case
// menu is a right-side panel of min(PANEL_MAX_PX, PANEL_VW of the width). The CSS media query
// in src/ui/styles.css repeats these numbers (a unit test keeps them in sync).
export const WIDE_MIN_PX = 900;
export const PANEL_MAX_PX = 440;
export const PANEL_VW = 0.38;
/** CSS value of the panel width, for the --cs-panel-w custom property. */
export const PANEL_WIDTH_CSS = `min(${PANEL_MAX_PX}px, ${Math.round(PANEL_VW * 100)}vw)`;
export const PANEL_WIDTH_VAR = '--cs-panel-w';

/** Width in px of the right-side panel for a viewport width (0 = bottom layout, no panel). */
export function panelInsetPx(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth < WIDE_MIN_PX) return 0;
  return Math.min(PANEL_MAX_PX, viewportWidth * PANEL_VW);
}

// ---- phones (< WIDE_MIN_PX): the menu is a bottom sheet (owner 2026-11-01, "คำถามอยู่ด้านล่าง บังผู้ป่วย") ----
/** Max height of the whole bottom menu, as a share of the viewport height (internal scroll beyond it). */
export const PHONE_MENU_MAX_VH = 46;
/** Max height of the options list, as a share of the viewport height. */
export const PHONE_OPTS_MAX_VH = 22;
/** The camera never reserves more than this share of the height for the menu. */
export const BOTTOM_INSET_MAX_FRAC = 0.6;
export const PHONE_MENU_MAX_VAR = '--cs-menu-max-h';
export const PHONE_OPTS_MAX_VAR = '--cs-opts-max-h';
export const PHONE_MENU_MAX_CSS = `${PHONE_MENU_MAX_VH}vh`;
export const PHONE_OPTS_MAX_CSS = `${PHONE_OPTS_MAX_VH}vh`;

/** Height in px of the bottom menu that hides part of the canvas (0 on wide screens / bad input). */
export function bottomInsetPx(menuHeight: number, viewportWidth: number, viewportHeight: number): number {
  if (!Number.isFinite(menuHeight) || !Number.isFinite(viewportHeight) || viewportHeight <= 0) return 0;
  if (!Number.isFinite(viewportWidth) || viewportWidth >= WIDE_MIN_PX) return 0;
  return Math.min(Math.max(0, menuHeight), viewportHeight * BOTTOM_INSET_MAX_FRAC);
}

/** Vertical FOV (deg) that shows, in the free area above a bottom inset, what `fovDeg` shows on the whole canvas (tan-space k = h/(h-inset)). */
export function widenFovForBottomInset(fovDeg: number, insetPx: number, viewportHeight: number): number {
  if (!(insetPx > 0) || !(viewportHeight > insetPx)) return fovDeg;
  const k = viewportHeight / (viewportHeight - insetPx);
  return (2 * Math.atan(Math.tan((fovDeg * Math.PI) / 360) * k) * 180) / Math.PI;
}
/** Dynamic-viewport (iOS toolbar-aware) variants of the same caps; CSS applies them under @supports (height: 1dvh). */
export const PHONE_MENU_MAX_DVH_VAR = '--cs-menu-max-dh';
export const PHONE_OPTS_MAX_DVH_VAR = '--cs-opts-max-dh';
export const PHONE_MENU_MAX_DVH_CSS = `${PHONE_MENU_MAX_VH}dvh`;
export const PHONE_OPTS_MAX_DVH_CSS = `${PHONE_OPTS_MAX_VH}dvh`;
