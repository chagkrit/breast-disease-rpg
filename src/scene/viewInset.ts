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
