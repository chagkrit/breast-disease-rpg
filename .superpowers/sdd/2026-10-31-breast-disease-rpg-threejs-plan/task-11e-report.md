# Task 11e report: right-side option panel on wide screens (owner 2026-11-01)

Status: DONE.
Changes: src/scene/viewInset.ts (shared constants 900/440/38vw + panelInsetPx), src/scene/examRoom.ts (room.setViewInset(px): view offset x=inset/2, no bottom band, FOV/hand k use free-area aspect, hands mapped into free area; debugProjectWorld test helper), src/ui/caseScreen.ts (patient zone moved into .cs-bottom, syncs inset on mount/resize, resets on unmount), src/ui/styles.css (>=900px right panel; HUD/log button/log panel limited to left area; patient zone fixed on narrow so <900 is unchanged).
Tests: unit viewInset.test.ts (incl. CSS sync); e2e layoutRight.spec.ts (1440x900, 1280x800, 1024x768 chromium+webkit; panel right, HUD/log btn/options no overlap, elementFromPoint, bubbles vs options, head/chest/lap projection in free area, log works; 390x844 bottom layout); caseScreen.spec log-panel test adapted for wide (log beside panel).
Results: npm test 213 pass; tsc clean; build + check:dist OK; e2e 54 passed (+1 fixed after run, re-run caseScreen 17/17 chromium).
Evidence: production/qa/evidence/layout-right-{1440x900,1280x800,1024x768}.png and layout-right-log-*.png. Other regenerated evidence PNGs reverted.
Concerns: feet/knees are below the frame (camera framing unchanged vertically); head to lap visible. Wide-screen evidence PNGs of older specs (case-screen-*16x10 etc.) are now stale vs new layout (reverted per instruction). handoff.md untouched (shows modified by another agent, not committed).
