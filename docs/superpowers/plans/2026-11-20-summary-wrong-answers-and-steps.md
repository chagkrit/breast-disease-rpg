# Summary: wrong answers + correct steps — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** End-of-case summary shows what the player got wrong (with textbook reason + page) and the numbered correct steps for the case, always visible.

**Architecture:** `CaseSession.outcome()` gains structured `review` items; a pure helper `correctSteps(data)` orders required options; `mountSummary` renders both sections. No JSON/content changes, no scoring changes.

**Tech Stack:** TypeScript strict, Vite, Vitest (`npm test`), Playwright e2e.

**Spec:** `docs/superpowers/specs/2026-11-20-summary-wrong-answers-and-steps-design.md`

## Global Constraints
- Text only via `textContent` (no innerHTML). Thai UI strings: heading "สิ่งที่คุณตอบไม่ถูกต้อง", heading "ขั้นตอนที่ควรทำในเคสนี้", empty state "ไม่มีข้อที่ตอบผิด" — owner must approve wording.
- Keep `data-role="reason"` on each wrong-answer item and `data-role="summary-point"` unchanged (existing e2e depend on them).
- Steps list = options with `tag==='required'`, ordered by stage (history, exam, order, diagnosis, treatment) then `requires_before`, ties by JSON order; `acceptable` excluded. Steps list always rendered.
- Do not change XP/delay/stability rules. Do not push/deploy.
- Subagent models: work = Sonnet medium; review = Opus medium.

## Review Focus
- Case where player chose nothing wrong → shows empty state, steps all ✗/✓ correctly.
- Budget-out finish (no treatment) → missed required items listed, treatment step shown ✗.
- Same option penalised twice (wrong + out-of-order) → listed once.
- `requires_before` cycle/missing id in data → helper must not loop forever (fall back to JSON order).
- Phone width 390: long Thai lines wrap, no horizontal scroll.

---
### Task 1: Pure helpers + session review items

**Files:** Modify `src/rules/caseSession.ts`; Create `src/rules/correctSteps.ts`; Test `tests/unit/rules/caseSession.test.ts`, `tests/unit/rules/correctSteps.test.ts`

**Interfaces:**
- Produces: `export interface ReviewItem { option_id: string; kind: 'wrong' | 'out_of_order' | 'missed'; label_th: string; reason_th: string; source_page: number }`; `CaseOutcome.review: ReviewItem[]` (one per option id, first kind wins; order of occurrence); `export function correctSteps(data: CaseData): CaseOption[]` in `correctSteps.ts`.

- [ ] Step 1: failing tests — `correctSteps` on `tests/fixtures/case_session.json` returns required options in stage order with `requires_before` respected; cycle input terminates; `outcome().review` for (a) a not_indicated pick → kind `wrong`, `reason_th === option.result_th`; (b) out-of-order pick → `out_of_order`; (c) finish without a required history option → `missed`; (d) clean run → `[]`; (e) option both wrong and out-of-order appears once.
- [ ] Step 2: run `npx vitest run tests/unit/rules` — expect FAIL.
- [ ] Step 3: implement `correctSteps` (stable topological sort inside each stage; on cycle/unknown id fall back to JSON order) and fill `review` in `penalize`/`penalizeOrder`/missed-required path of `caseSession.ts` (dedupe by option id). Keep existing `reasons` field intact.
- [ ] Step 4: run `npx vitest run tests/unit/rules` and `npx tsc --noEmit` — PASS.
- [ ] Step 5: commit `feat: session review items + correctSteps helper`.

### Task 2: Summary UI

**Files:** Modify `src/ui/summaryScreen.ts`, `src/ui/styles.css`; Test `tests/unit/ui/summaryScreen.test.ts`

**Interfaces:** Consumes `outcome.review`, `correctSteps(data)`, chosen ids — extend `mountSummary` with a final optional param `chosenIds: string[] = []` (update the call in `src/game.ts`/`src/main.ts` using `session.chosenIds()`).

- [ ] Step 1: failing unit tests: wrong-answers section (`data-role="review-wrong"`) renders each item with `data-role="reason"`, label, reason text, `หน้า N`; empty state when `review` empty; steps list (`data-role="correct-steps"`, `<ol>`) has one `li[data-role="step"]` per `correctSteps` with `data-done="true|false"` from chosenIds and a ✓/✗ mark; old "สิ่งที่ควรทบทวน" heading gone.
- [ ] Step 2: run `npx vitest run tests/unit/ui/summaryScreen.test.ts` — FAIL.
- [ ] Step 3: implement; steps section placed after wrong-answers, before textbook points; CSS reuses `mn-list`/`mn-ok`/`mn-bad` with wrapping (`overflow-wrap:anywhere`).
- [ ] Step 4: run `npm test` and `npx tsc --noEmit` — PASS.
- [ ] Step 5: commit `feat: summary shows wrong answers and correct steps`.

### Task 3: e2e + review

**Files:** Modify `tests/e2e/realCase*.spec.ts` (5 specs), `tests/e2e/layoutPhone.spec.ts`

- [ ] Step 1: in each realCase spec's summary assertions add: `[data-role="correct-steps"] [data-role="step"]` count equals the case's required option count; HR+ spec asserts wrong-run shows ≥1 `reason` with page; phone test asserts no horizontal scroll on summary at 390px.
- [ ] Step 2: run `npx playwright test tests/e2e/realCase*.spec.ts tests/e2e/layoutPhone.spec.ts` (chromium+webkit) — PASS; fix any existing `reason` count assertions that the dedupe changed.
- [ ] Step 3: `npm run build && npm run check:dist` — PASS; run `npm run review -- <case>` only if review-sheet tooling reads the summary (otherwise skip).
- [ ] Step 4: commit tests; append handoff round (Thai wording awaiting owner approval; no push); spawn Opus medium read-only review with paths (`src/rules/caseSession.ts`, `src/rules/correctSteps.ts`, `src/ui/summaryScreen.ts`, spec) — no conclusions given.
