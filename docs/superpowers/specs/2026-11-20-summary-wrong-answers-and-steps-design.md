# Summary screen: wrong answers + correct steps (short design)

Date: 2026-11-20. Owner request: at end of case, besides textbook points, show (a) what the player answered incorrectly, (b) the correct steps 1,2,3,4… for that case. Owner confirmed: steps are shown every time (not collapsible).

## Intent
Students should leave each case knowing exactly what they got wrong and why, and the correct order of care.

## Goals / non-goals
- Goals: new section "สิ่งที่คุณตอบไม่ถูกต้อง" (wrong choices, out-of-order steps, missed required steps, each with textbook reason + page); new section "ขั้นตอนที่ควรทำในเคสนี้" numbered 1..n, always visible, ticking steps the player did.
- Non-goals: no change to scoring/XP rules; no new JSON fields or content authoring for the 5 cases; `acceptable` options not listed in the steps.
- Anti-goal: no duplicate of the existing "สิ่งที่ควรทบทวน" list — new wrong-answers section replaces it.

## Approaches
1. (Picked) Derive everything from existing data: reason text = option `result_th`, steps = `required` options ordered by stage then `requires_before`. Zero content work, works for all cases.
2. Author per-case step lists in JSON: more control, but 5 cases of new medical text to verify. Rejected.

## Design
- caseSession.outcome() additionally exposes structured review items (option id, kind: wrong|out_of_order|missed, label, source_page).
- summaryScreen renders wrong-answers section (reason from option `result_th`; strip the "ไม่ใช่วิธีที่ถูก:" style prefix only if trivial, else show as is) and the steps list with ✓/✗ per step from chosen ids.
- Step order: STAGE_ORDER, then topological by `requires_before`, ties by JSON order. Treatment/diagnosis step = `correct_*_id`.
- Tests: unit for ordering + review items; e2e summary assertions updated for all cases; Thai strings need owner approval (flag in handoff).

## Left to builder
Exact CSS, wording of headings (proposed above).
