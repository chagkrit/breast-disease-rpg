# เกม RPG โรคเต้านม (three.js + Blender) — แผนการสร้าง

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** เว็บแอปเกมสำหรับนักศึกษาแพทย์ปี 4 ที่ใช้ห้องตรวจ 3D มุมมองบุคคลที่หนึ่ง (เลือกเพศแพทย์ได้) ให้ทบทวน diagnosis และ management ของ 4 โรคเต้านม โดยเนื้อหาทางการแพทย์ทุกข้อตรงกับ Sabiston Ch.68

**Architecture:** แยกสามชั้นเหมือนแผนเดิม (1) ข้อมูลเคส JSON พร้อมหน้าอ้างอิง (2) ตรรกะ TypeScript ล้วนที่ไม่แตะ DOM/three.js และทดสอบด้วย Vitest (ย้ายจาก GDScript โดยใช้ตรรกะเดิม) (3) ฉาก 3D three.js ห้องตรวจ พร้อม UI ภาษาไทยเป็น HTML/CSS ซ้อนบนฉาก โมเดลสร้างด้วยสคริปต์ Python ของ Blender เพื่อสร้างซ้ำได้ เนื้อหาเข้าเกมได้ต่อเมื่อผ่านด่านตรวจ (ผู้ตรวจอิสระเทียบ PDF แล้วเจ้าของอนุมัติเฉลย)

**Tech Stack:** TypeScript, Vite, three.js, Vitest (+ jsdom สำหรับ UI), Playwright (Chromium + WebKit), tsx สำหรับเครื่องมือบรรทัดคำสั่ง, Blender (สคริปต์ Python, ส่งออก GLB), @gltf-transform/core สำหรับตรวจโมเดล, ฟอนต์ Noto Sans Thai (OFL)

**Spec:** `/Users/chagkrit/Library/CloudStorage/GoogleDrive-nansurg7@gmail.com/My Drive/03_งานวิจัย & วิชาการ/Disease of the breast RPG/docs/superpowers/specs/2026-10-31-breast-disease-rpg-design.md` — §16 และ §17 แทนที่ส่วนที่เป็น Godot/2D; §8, §12 (ยกเว้นข้อ 4 เรื่องฟอนต์ Godot), §14–§15 (ยกเว้น Godot export) ยังมีผล

**ต้นฉบับตรรกะที่ต้องย้าย:** git tag `godot-final` (ผู้ควบคุมสร้างก่อน Task 1) ชี้ไปที่โค้ด GDScript สุดท้ายบน branch `build/web-rpg-v1` อ่านด้วย `git show godot-final:<path>` ไฟล์หลัก: `src/data/case_loader.gd`, `src/rules/case_session.gd`, `src/rules/tuning.gd`, `src/rules/progress_store.gd`, `src/rules/progress.gd`, `tools/review_sheet.gd`, และเทสต์ใน `tests/unit/**`. ledger ของแผนเดิม (กติกา R12–R18 และข้อเล็กที่เลื่อนไว้): `.superpowers/sdd/2026-10-31-breast-disease-rpg-plan/progress.md`

## Global Constraints

- เว็บแอป static สร้างด้วย Vite + TypeScript + three.js; ไม่ใช้ Godot; ไม่ใช้เชิงพาณิชย์; ห้าม deploy หรือ push ไป remote จนกว่าเจ้าของสั่ง
- เวอร์ชันแพ็กเกจพินแบบตรงตัว (ไม่มี `^`/`~`) และต้องออกมาแล้วอย่างน้อย 2 สัปดาห์ ณ วันที่ติดตั้ง
- **ไม่แนบ PDF ใด ๆ ในผลลัพธ์ build** (`dist/`) และไม่คัดลอกข้อความยาวจาก textbook เข้า repo; `quote_en` ไม่เกิน 20 คำ
- ข้อเท็จจริงทางการแพทย์ทุกข้อมาจาก Sabiston Ch.68 หน้า 819–865 (เลขหน้าที่พิมพ์ในบท) ทุกข้อมี `source_page`; ถ้า textbook ไม่ระบุ ห้ามแต่ง
- **ห้ามแสดงภาพทางการแพทย์ที่แต่งขึ้น** (ภาพ mammogram/ultrasound/พยาธิวิทยาปลอม) ผลตรวจแสดงเป็นข้อความจากไฟล์เคสพร้อมไอคอนทั่วไปเท่านั้น
- ผลของความล่าช้าใช้เฉพาะที่ Ch.68 ระบุ ถ้าไม่ระบุแสดง "ล่าช้า"
- เนื้อหาเวอร์ชันแรก 4 เคส: fibroadenoma, abscess/mastitis, papilloma ที่มี nipple discharge, DCIS; เคสที่เจ้าของยังไม่อนุมัติอยู่ใน `docs/drafts/cases/` และเกมโหลดไม่ได้
- กติกาเกมคงเดิมทุกข้อ (R12–R18 ใน ledger เดิม): ลงโทษเฉพาะ `not_indicated` ทุกขั้น; ค่า tuning: xp_correct 100, xp_penalty_not_indicated 20, xp_penalty_missing_required 30, xp_penalty_wrong_diagnosis 40, xp_penalty_wrong_treatment 40, stability_start 100, stability_drop_per_delay 25, xp_per_level 300
- 3D เฉพาะห้องตรวจ OPD มุมมองบุคคลที่หนึ่ง; หน้าเลือกเคส ตั้งค่า และสรุปเป็นหน้า HTML
- สไตล์โมเดล: low-poly, flat-shaded, วัสดุเดียวต่อชิ้น ไม่มี texture, ส่งออก GLB; ผู้ป่วย ≤ 4,000 สามเหลี่ยม; มือ/แขนแต่ละแบบ ≤ 1,500; โมเดลรวม ≤ 10 MB
- ผู้ป่วยสวมชุดผู้ป่วยตลอด การตรวจแสดงด้วยจุด/ไอคอนบนชุด ไม่แสดงร่างกายเปลือย
- เพศแพทย์ (`male`/`female`) เลือกครั้งแรก เปลี่ยนได้ในตั้งค่า มีผลเฉพาะภาพ (มือ/แขน, รูปโปรไฟล์, "นพ."/"พญ.") ไม่มีผลต่อคะแนนหรือข้อความในเคส
- ข้อความผู้เล่นเป็นภาษาไทย ศัพท์การแพทย์อังกฤษตาม textbook; ใช้ฟอนต์ Noto Sans Thai ที่ฝังในโปรเจกต์ (ใบอนุญาต OFL พร้อมไฟล์ใบอนุญาต)
- XP/เลเวล/เพศ บันทึกใน `localStorage` ของเบราว์เซอร์เท่านั้น ไม่ส่งข้อมูลผู้เล่นออกนอกเครื่อง; XP นับเมื่อจบเคสเท่านั้น
- ทุกเคสเป็นเคสสมมติ ไม่มีข้อมูลระบุตัวผู้ป่วยจริง
- commit message ลงท้ายด้วย `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` และ `Claude-Session: https://claude.ai/code/session_01PFJ12XK3gK8L9nyux1q7Q3`

## Review Focus

1. ตัวเลือก `acceptable` หรือที่ textbook ไม่ได้พูดถึง ไม่ลด XP ในทุกขั้น รวมวินิจฉัย/รักษา (Task 3)
2. งบหมดก่อนรักษา → เคสจบเป็นผลล่าช้า ทุกขั้นล่าช้ามีบรรทัดเหตุผล (Task 3)
3. `localStorage` ใช้ไม่ได้หรือโยน error (Safari private mode, ถูกบล็อก) → เล่นได้ปกติ แค่ไม่บันทึก และไม่ crash; ค่าที่บันทึกเสีย/ชนิดผิด → เริ่มใหม่ (Task 4)
4. WebGL ใช้ไม่ได้หรือโหลด GLB ไม่สำเร็จ → เล่นเคสต่อได้ด้วย UI ข้อความ พร้อมข้อความแจ้ง (Task 7, 8)
5. ไฟล์เคสเสีย/ไม่ผ่าน schema → ไม่แสดงในรายการเคส และเขียน error ระบุไฟล์และฟิลด์ใน console (Task 2, 9)
6. ภาษาไทยแสดงผิด (สระ/วรรณยุกต์ซ้อน, ฟอนต์ไม่โหลด) บน Chromium และ WebKit (Task 8, 10)
7. PDF หรือไฟล์ร่างเคส (`docs/drafts`) หลุดเข้า `dist/` (Task 1, 10)
8. ค่าเพศที่บันทึกไว้ไม่ใช่ `male`/`female` → ถามใหม่ (Task 4, 9)

---

## โครงสร้างไฟล์

`$ROOT` = `/Users/chagkrit/Library/CloudStorage/GoogleDrive-nansurg7@gmail.com/My Drive/03_งานวิจัย & วิชาการ/Disease of the breast RPG`

| ไฟล์ | หน้าที่ |
|---|---|
| `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts` | ตั้งค่าโปรเจกต์ |
| `index.html` | หน้าเว็บเดียว มี `<canvas>` และ `<div id="ui">` |
| `src/data/caseTypes.ts` | ชนิด `CaseOption`, `CaseData`, ค่าคงที่ stage/tag/teammate/sceneCue |
| `src/data/caseLoader.ts` | ตรวจ schema ของเคส |
| `src/rules/tuning.ts`, `src/rules/caseSession.ts` | กติกาหนึ่งเคส |
| `src/rules/progress.ts`, `src/rules/profile.ts` | บันทึก XP/เลเวล และเพศแพทย์ |
| `src/scene/examRoom.ts`, `src/scene/sceneCues.ts` | ฉาก 3D ห้องตรวจ |
| `src/ui/caseScreen.ts`, `src/ui/summaryScreen.ts`, `src/ui/menus.ts`, `src/ui/styles.css` | หน้าจอ HTML |
| `src/main.ts` | สลับหน้าจอและเชื่อมทุกส่วน |
| `tools/reviewSheet.ts` | สร้างเอกสารตรวจให้เจ้าของ |
| `blender/*.py` | สร้างโมเดลและภาพตัวอย่าง |
| `public/models/*.glb` | โมเดลที่สร้างจาก `blender/` (commit ไว้) |
| `public/data/tuning.json`, `public/data/cases/index.json`, `public/data/cases/<id>.json` | ข้อมูลที่เกมโหลด (เฉพาะเคสที่อนุมัติ) |
| `public/fonts/` | Noto Sans Thai + `OFL.txt` |
| `docs/drafts/cases/` | ร่างเคสที่ยังไม่อนุมัติ (ไม่เข้า build) |
| `docs/review/<id>.md` | เอกสารตรวจที่สร้างอัตโนมัติ |
| `tests/unit/**.test.ts`, `tests/e2e/*.spec.ts`, `tests/fixtures/*.json` | เทสต์ |
| `production/qa/evidence/` | ภาพหน้าจอหลักฐาน |

---

### Task 1: เปลี่ยนโปรเจกต์เป็นเว็บ three.js

**Files:**
- Delete: `project.godot`, `export_presets.cfg`, `addons/`, `src/**/*.gd`, `src/**/*.uid`, `src/main.tscn`, `tests/unit/**/*.gd`, `tests/unit/**/*.uid`, `tools/review_sheet.gd*`, `tools/export_web.sh`, `assets/data/tuning.json` (ย้ายไป `public/data/`)
- Keep: `tests/fixtures/*.json`, `docs/**`, `.claude/`, `CLAUDE.md`, `project.yaml`
- Create: `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.ts`, `public/data/tuning.json`, `tests/unit/smoke.test.ts`, `tools/check-dist.mjs`
- Modify: `.gitignore` (เพิ่ม `node_modules/`, `dist/`, `test-results/`, `playwright-report/`), `CLAUDE.md` (Technology Stack = three.js/TypeScript/Vite), `project.yaml` (เอนจินไม่ใช่ Godot)

**Interfaces:**
- Produces: คำสั่ง `npm test` (Vitest), `npm run build` (→ `dist/`), `npm run dev`, `npm run check:dist` (รัน `tools/check-dist.mjs`)

- [ ] **Step 1:** ตรวจว่ามี tag `godot-final` (ผู้ควบคุมสร้าง) แล้วสร้าง branch `build/threejs-v1` จาก `build/web-rpg-v1`
- [ ] **Step 2:** ลบไฟล์ Godot ตามรายการ ย้าย `assets/data/tuning.json` → `public/data/tuning.json` (เพิ่มคีย์ `xp_penalty_wrong_treatment: 40` ถ้ายังไม่มี)
- [ ] **Step 3:** ติดตั้ง `three`, `vite`, `typescript`, `vitest`, `jsdom`, `@playwright/test`, `tsx`, `@gltf-transform/core`, `@types/three` แบบพินเวอร์ชันตรงตัว
- [ ] **Step 4: เขียนเทสต์** `tests/unit/smoke.test.ts` → `test('smoke runs', () => expect(true).toBe(true))` และ `tools/check-dist.mjs` ที่ exit 1 ถ้าใน `dist/` มีไฟล์ `*.pdf` หรือมีเส้นทาง `drafts`
- [ ] **Step 5:** รัน `npm test` Expected: 1 passed; รัน `npm run build && npm run check:dist` Expected: exit 0
- [ ] **Step 6:** แก้ `CLAUDE.md`/`project.yaml` แล้วรัน `bash .claude/hooks/session-start.sh` ให้แน่ใจว่าไม่มี error ร้ายแรงจาก schema (ถ้าค่า engine ที่ไม่รู้จักทำให้ hook เตือน ให้บันทึกในรายงาน ไม่ต้องแก้ hook)
- [ ] **Step 7: Commit** (`chore: switch project from godot to three.js web stack`)

---

### Task 2: โมเดลข้อมูลเคสและตัวโหลด (ย้ายจาก GDScript)

**Files:**
- Create: `src/data/caseTypes.ts`, `src/data/caseLoader.ts`, `tests/unit/data/caseLoader.test.ts`, `tests/unit/data/caseFiles.test.ts`

**Interfaces:**
- Produces:
  - `type Stage = 'history'|'exam'|'order'|'diagnosis'|'treatment'`; `type Tag = 'required'|'acceptable'|'not_indicated'`; `type Teammate = ''|'radiologist'|'pathologist'`; `type SceneCue = 'talk'|'inspect'|'palpate_breast'|'palpate_axilla'|'imaging'|'biopsy'|'none'`
  - `interface CaseOption { id: string; stage: Stage; label_th: string; tag: Tag; result_th: string; teammate: Teammate; source_page: number; scene_cue: SceneCue }`
  - `interface PageText { text_th: string; source_page: number }`; `interface SummaryPoint extends PageText { quote_en: string }`
  - `interface CaseData { id: string; title_th: string; vignette_th: string; action_budget: number; options: CaseOption[]; correct_diagnosis_id: string; correct_treatment_id: string; delay_outcomes: PageText[]; summary_points: SummaryPoint[] }`
  - `interface CaseLoadResult { ok: boolean; errors: string[]; data: CaseData | null }`
  - `function loadCase(raw: unknown): CaseLoadResult`

- [ ] **Step 1: ย้ายเทสต์** อ่านเทสต์เดิม `git show godot-final:tests/unit/data/test_case_loader.gd` แล้วเขียนทุกเทสต์เป็น Vitest ชื่อเดียวกันแบบ camelCase (รวม 819/865 ผ่าน, 818/866 ไม่ผ่าน; สะสมทุก error; error ขึ้นต้นด้วย `[case_id]` และชื่อฟิลด์; `delay_outcomes` ว่างหรือไม่มีผ่าน; ชนิดผิดไม่ผ่าน; `summary_points` ว่างไม่ผ่าน; id ซ้ำ; label/result ว่าง; teammate ไม่รู้จัก) เพิ่ม: `scene_cue` ไม่มี → `'none'`, ค่าไม่รู้จัก → error; ตัวเลือกที่ id เท่ากับ `correct_treatment_id` หรือ `correct_diagnosis_id` แต่ติด `not_indicated` → error (ข้อเล็กที่เลื่อนจาก Task 4 เดิม)
- [ ] **Step 2:** `caseFiles.test.ts` โหลดทุก `.json` ใน `public/data/cases/` (ยกเว้น `index.json`) และ `docs/drafts/cases/` ด้วย `loadCase` ต้อง ok; และทุก id ใน `public/data/cases/index.json` ต้องมีไฟล์จริง (ถ้าโฟลเดอร์ยังไม่มีให้ข้าม)
- [ ] **Step 3:** รัน `npx vitest run tests/unit/data` Expected: FAIL (ยังไม่มีโมดูล)
- [ ] **Step 4:** เขียน `caseTypes.ts` และ `loadCase` ตามตรรกะของ `case_loader.gd` เดิม (ตัวเลขทศนิยมที่เป็นจำนวนเต็ม เช่น 830.0 ยอมรับ, 830.5 ไม่ยอมรับ)
- [ ] **Step 5:** รันอีกครั้ง Expected: PASS ทั้งหมด
- [ ] **Step 6: Commit** (`feat: port case data model and loader to typescript`)

---

### Task 3: กติกาเคส (ย้ายจาก GDScript)

**Files:**
- Create: `src/rules/tuning.ts`, `src/rules/caseSession.ts`, `tests/unit/rules/caseSession.test.ts`, `tests/unit/rules/tuning.test.ts`

**Interfaces:**
- Consumes: `CaseData`, `CaseOption`
- Produces:
  - `interface Tuning { xp_correct; xp_penalty_not_indicated; xp_penalty_missing_required; xp_penalty_wrong_diagnosis; xp_penalty_wrong_treatment; stability_start; stability_drop_per_delay; xp_per_level }` (ทั้งหมด `number`), `const DEFAULT_TUNING: Tuning`, `function parseTuning(raw: unknown): Tuning` (คีย์ที่หาย/ชนิดผิด/ติดลบ → ค่าเริ่มต้น; `xp_per_level < 1` → 1)
  - `interface ChoiceResult { result_th: string; penalized: boolean; finished: boolean; scene_cue: SceneCue; teammate: Teammate }`
  - `interface CaseOutcome { diagnosis_correct: boolean; treatment_correct: boolean; delay_steps: number; stability: number; xp_delta: number; delay_text_th: string; reasons: PageText[] }`
  - `class CaseSession { constructor(data: CaseData, tuning: Tuning); choose(optionId: string): ChoiceResult; isFinished(): boolean; outcome(): CaseOutcome; remainingBudget(): number; chosenIds(): string[] }`

- [ ] **Step 1: ย้ายเทสต์** จาก `git show godot-final:tests/unit/rules/test_case_session.gd` ครบทุกข้อ (25 เทสต์ รวม R12–R18: เลือกซ้ำ/ id ไม่รู้จักไม่นับ, ขาด required หักต่อข้อ, งบหมด, วินิจฉัยผิดไปต่อได้, รักษาผิดจบเคส, `acceptable` dx/tx ไม่ถูกหัก, รักษาที่ `acceptable` นับว่าถูก, ข้อความล่าช้าว่าง → "ล่าช้า", งบหมดมีบรรทัดเหตุผล `ยังไม่ได้เลือกการรักษาที่ถูกต้องภายในงบการกระทำ: <label>`) ค่าที่คาดหวัง เช่น ทำถูกหมด xp_delta 100, delay 0, stability 100; ไม่ควรทำ 1 ครั้ง xp_delta −20, delay 1, stability 75 เพิ่ม: `ChoiceResult.scene_cue` เท่ากับของตัวเลือก; `action_budget` ≤ 0 → เคสจบทันทีเป็นงบหมด; เทสต์ `parseTuning` (ไฟล์ว่าง, คีย์ผิดชนิด, ค่าติดลบ, xp_per_level 0)
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียน `tuning.ts`, `caseSession.ts` ตามตรรกะ `case_session.gd` เดิม (คงความเห็นกติกาการเขียนเคสที่หัวไฟล์)
- [ ] **Step 4:** รัน Expected: PASS
- [ ] **Step 5: Commit** (`feat: port case session rules to typescript`)

---

### Task 4: บันทึก XP/เลเวล และเพศแพทย์ใน localStorage

**Files:**
- Create: `src/rules/progress.ts`, `src/rules/profile.ts`, `tests/unit/rules/progress.test.ts`, `tests/unit/rules/profile.test.ts`

**Interfaces:**
- Produces:
  - `interface StorageLike { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }`; `function safeStorage(): StorageLike` (คืน `window.localStorage` ถ้าใช้ได้ ไม่เช่นนั้นคืนที่เก็บในหน่วยความจำ)
  - `interface Progress { xp: number; completed: Record<string, number> }`; `function levelFor(xp: number, xpPerLevel: number): number` (เริ่ม 1)
  - `class ProgressStore { constructor(storage: StorageLike, key = 'breast-rpg.progress.v1'); load(): Progress; save(p: Progress): boolean; applyOutcome(p: Progress, caseId: string, xpDelta: number): void }`
  - `type DoctorGender = 'male' | 'female'`; `class ProfileStore { constructor(storage: StorageLike, key = 'breast-rpg.profile.v1'); loadGender(): DoctorGender | null; saveGender(g: DoctorGender): boolean }`; `function doctorTitle(g: DoctorGender): 'นพ.' | 'พญ.'`

- [ ] **Step 1: ย้ายเทสต์** จาก `git show godot-final:tests/unit/rules/test_progress_store.gd` (ไม่มีข้อมูล → xp 0 เลเวล 1; ข้อมูลเสีย → เริ่มใหม่ไม่ throw; XP ไม่ต่ำกว่า 0; บันทึกแล้วโหลดได้ค่าเดิม; xp 300 → เลเวล 2; ค่าชนิดผิด/ติดลบถูกทำความสะอาด; xp_per_level < 1 ถือเป็น 1) เพิ่ม: `setItem` โยน error → `save` คืน `false` ไม่ throw (Review Focus 3); `getItem` โยน error → `load` คืนค่าเริ่มต้น; xp ที่เก็บเป็น `100.0` → 100; `ProfileStore`: ยังไม่เลือก → null, ค่า `"x"` → null (Review Focus 8), บันทึก/โหลด `female`; `doctorTitle('male') === 'นพ.'`, `doctorTitle('female') === 'พญ.'`
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียนโมดูลทั้งสอง (JSON ใน localStorage)
- [ ] **Step 4:** รัน Expected: PASS
- [ ] **Step 5: Commit** (`feat: browser progress and doctor profile storage`)

---

### Task 5: เครื่องมือสร้างเอกสารตรวจ (ย้ายจาก GDScript)

**Files:**
- Create: `tools/reviewSheet.ts`, `tests/unit/tools/reviewSheet.test.ts`; เพิ่ม script `"review": "tsx tools/reviewSheet.ts"` ใน `package.json`

**Interfaces:**
- Consumes: `loadCase`, `CaseData`
- Produces: `function renderReviewSheet(data: CaseData): string`; CLI `npm run review -- <case_id> [--draft]` อ่าน `public/data/cases/<id>.json` (หรือ `docs/drafts/cases/<id>.json` เมื่อมี `--draft`) เขียน `docs/review/<id>.md`; id ต้องตรง `^[A-Za-z0-9_-]+$`

- [ ] **Step 1: ย้ายเทสต์** จาก `git show godot-final:tests/unit/tools/test_review_sheet.gd` และทำให้แข็งขึ้นตามข้อเล็กที่เลื่อนไว้: แยกส่วน "เฉลย" ออกมาแล้วยืนยันบรรทัด `การวินิจฉัยที่ถูกต้อง: <label> (หน้า N)` และ `การรักษาที่ถูกต้อง: <label> (หน้า N)`; ลำดับ เฉลย < vignette < ตาราง < ผลล่าช้า < สรุป; ทุกตัวเลือกมีแถวเดียวที่มี label, ป้าย, และ `หน้า N`; `|` และขึ้นบรรทัดใหม่ (รวม `\r`) ในเซลล์ไม่ทำให้ตารางพัง; id เฉลยที่ไม่มีอยู่แสดง `⚠ ไม่พบตัวเลือก id=<id>`; `delay_outcomes` ว่างแสดงข้อความว่า textbook ไม่ได้ระบุ และเกมจะแสดงเพียง "ล่าช้า"; id `../x` ถูกปฏิเสธ; หัวข้อผลล่าช้าไม่เขียนว่าเรียงลำดับ ถ้าโค้ดไม่ได้เรียง
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียน `renderReviewSheet` และ CLI
- [ ] **Step 4:** รัน Expected: PASS; รัน `npm run review -- <fixture-copy> --draft` กับสำเนาฟิกซ์เจอร์ชั่วคราวใน `docs/drafts/cases/` ได้ไฟล์ใน `docs/review/` แล้วลบสำเนาและไฟล์ผลลัพธ์ทดลองทิ้ง
- [ ] **Step 5: Commit** (`feat: port owner review sheet tool to typescript`)

---

### Task 6: โมเดล 3D ด้วยสคริปต์ Blender

**Files:**
- Create: `blender/common.py` (วัสดุสีเรียบ, flat shading, ฟังก์ชันส่งออก GLB), `blender/build_room.py`, `blender/build_patient.py`, `blender/build_hands.py`, `blender/build_all.py`, `blender/render_previews.py`, `tests/unit/models/models.test.ts`
- Output (commit): `public/models/room.glb`, `public/models/patient.glb`, `public/models/hands_male.glb`, `public/models/hands_female.glb`, `production/qa/evidence/models/*.png`

**Interfaces:**
- Produces: ชื่อโหนดใน GLB ที่ฉากใช้: ผู้ป่วย `Patient`, จุดยึด (empty) `Cue_Talk`, `Cue_Inspect`, `Cue_Breast_L`, `Cue_Breast_R`, `Cue_Axilla_L`, `Cue_Axilla_R`; ห้อง `Room`, `Bed`, `Desk`, `LightBox`, `Curtain`, จุดกล้อง `Camera_POV`; มือ `Hands` พร้อมกระดูก/วัตถุ `Hand_L`, `Hand_R`; ผู้ป่วยมีวัสดุชื่อ `Gown`, `Skin`, `Hair` เพื่อเปลี่ยนสีในฉาก

- [ ] **Step 1: เขียนเทสต์** `models.test.ts` (ใช้ `@gltf-transform/core` อ่าน GLB): ไฟล์ทั้ง 4 มีอยู่; ผู้ป่วยรวม ≤ 4,000 สามเหลี่ยม; มือแต่ละไฟล์ ≤ 1,500; ขนาดรวม `public/models` ≤ 10 MB; โหนดทุกชื่อใน Interfaces มีอยู่; ไม่มี texture/รูปภาพฝังในไฟล์; ผู้ป่วยมีวัสดุ `Gown`/`Skin`/`Hair`
- [ ] **Step 2:** รัน `npx vitest run tests/unit/models` Expected: FAIL (ยังไม่มีไฟล์)
- [ ] **Step 3:** เขียนสคริปต์ Blender แบบ low-poly flat-shaded ผู้ป่วยหญิงนั่งบนเตียงตรวจ **สวมชุดผู้ป่วยปิดลำตัวทั้งหมด** ไม่มีรายละเอียดทางกายวิภาคใต้ชุด; มือ/แขนเสื้อกาวน์ขาวมุมมองบุคคลที่หนึ่ง 2 แบบ (ชาย/หญิง ต่างกันที่ขนาดมือ ข้อมือเสื้อ และนาฬิกา/เครื่องประดับเล็กน้อย); ห้องตรวจ (เตียง โต๊ะ ม่าน ตู้ดูฟิล์มเปล่าไม่มีภาพทางการแพทย์)
- [ ] **Step 4:** รัน `blender -b -P blender/build_all.py` สร้าง GLB และ `blender -b -P blender/render_previews.py` สร้างภาพตัวอย่างใน `production/qa/evidence/models/`
- [ ] **Step 5:** รันเทสต์ Expected: PASS
- [ ] **Step 6: Commit** (`feat: blender-generated low-poly exam room models`)
- [ ] **Step 7: [เจ้าของ ไม่บล็อก]** ผู้ควบคุมส่งภาพตัวอย่างให้เจ้าของดู ความเห็นเรื่องสไตล์จะแก้ในสคริปต์ภายหลัง

---

### Task 7: ฉาก 3D ห้องตรวจมุมมองบุคคลที่หนึ่ง

**Files:**
- Create: `src/scene/examRoom.ts`, `src/scene/sceneCues.ts`, `tests/unit/scene/sceneCues.test.ts`, `tests/e2e/examRoom.spec.ts`, `playwright.config.ts`

**Interfaces:**
- Consumes: GLB และชื่อโหนดจาก Task 6, `SceneCue`, `DoctorGender`
- Produces:
  - `function cueTarget(cue: SceneCue): string | null` (ชื่อโหนดจุดยึด; `'imaging'`/`'biopsy'` → `'LightBox'`/`'Desk'`; `'none'` → null) ใน `sceneCues.ts`
  - `interface ExamRoom { setDoctorGender(g: DoctorGender): Promise<void>; setPatientLook(look: { gownColor: string; hairColor: string; skinColor: string }): void; playCue(cue: SceneCue): Promise<void>; showMarker(cue: SceneCue): void; clearMarkers(): void; dispose(): void }`
  - `async function createExamRoom(canvas: HTMLCanvasElement): Promise<ExamRoom | null>` คืน `null` เมื่อ WebGL ใช้ไม่ได้หรือโหลด GLB ไม่สำเร็จ (Review Focus 4) พร้อมเขียนเหตุผลใน console

- [ ] **Step 1: เขียนเทสต์** `sceneCues.test.ts`: ทุกค่าใน `SceneCue` มี mapping, `cueTarget('palpate_breast')` คืนชื่อโหนดที่มีอยู่ใน GLB (ใช้ชื่อจาก Task 6), `cueTarget('none') === null`
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียนฉาก: กล้องที่ `Camera_POV`, แสงนุ่มแบบ flat, มือเคลื่อนไปที่จุดยึดเมื่อ `playCue` (≤ 0.8 วินาที), ผู้ป่วยขยับเล็กน้อย (หายใจ/ศีรษะ) ด้วยการแปลงใน three.js, `showMarker` วางวงกลมเล็กบนชุดที่จุดยึด, `devicePixelRatio` สูงสุด 2, render ตามต้องการเมื่อไม่มีอนิเมชัน
- [ ] **Step 4:** รัน unit test Expected: PASS
- [ ] **Step 5: เขียน e2e** `examRoom.spec.ts` (Chromium และ WebKit): หน้าทดสอบฉากโหลดได้ไม่มี error ใน console, ภาพหน้าจอเพศชาย/หญิงเก็บใน `production/qa/evidence/scene-*.png`, เมื่อบล็อกการโหลด `*.glb` ด้วย route → `createExamRoom` คืน null และไม่มี exception ที่ไม่ถูกจับ
- [ ] **Step 6:** รัน `npx playwright test tests/e2e/examRoom.spec.ts` Expected: PASS
- [ ] **Step 7: Commit** (`feat: first-person 3d exam room scene`)

---

### Task 8: หน้าเคส (UI HTML ซ้อนบนฉาก)

**Files:**
- Create: `src/ui/caseScreen.ts`, `src/ui/styles.css`, `public/fonts/NotoSansThai-*.woff2`, `public/fonts/OFL.txt`, `tests/unit/ui/caseScreen.test.ts` (jsdom)

**Interfaces:**
- Consumes: `CaseSession`, `CaseData`, `Tuning`, `ExamRoom | null`
- Produces: `function mountCaseScreen(root: HTMLElement, data: CaseData, tuning: Tuning, room: ExamRoom | null, onFinished: (o: CaseOutcome) => void): () => void` (คืนฟังก์ชันถอดออก)

- [ ] **Step 1: เขียนเทสต์** (jsdom, ใช้ `room = null` และ room ปลอมที่บันทึกการเรียก): ปุ่มห้ากลุ่ม ซักประวัติ/ตรวจร่างกาย/สั่งตรวจ/วินิจฉัย/รักษา; กดกลุ่มแสดงเฉพาะตัวเลือกของขั้นนั้น; เลือกแล้วแสดง `result_th` และชื่อทีม (`รังสีแพทย์`/`พยาธิแพทย์`) เมื่อมี teammate และงบลดลง 1; room ปลอมได้รับ `playCue` ด้วย `scene_cue` ของตัวเลือก; ตัวเลือกที่เลือกแล้วถูกทำเครื่องหมาย; เมื่อจบเรียก `onFinished` หนึ่งครั้ง; `room === null` แสดงข้อความ "ไม่สามารถแสดงภาพ 3 มิติได้ เล่นต่อด้วยข้อความ" และเล่นจนจบได้ (Review Focus 4); แถบเสถียรภาพแสดงค่าจาก `outcome().stability` ระหว่างเล่น
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียน UI ตามภาพโครงร่างหน้าเคส (HUD บน: เสถียรภาพ งบ เลเวล/XP; กลาง: ฉาก 3D; ล่าง: ผลล่าสุด + เมนู) ใช้ Noto Sans Thai จาก `public/fonts` ผ่าน `@font-face` (ดาวน์โหลดจาก repo ทางการของ Google Fonts พร้อม `OFL.txt`) ข้อความทั้งหมดจากไฟล์เคส
- [ ] **Step 4:** รัน Expected: PASS
- [ ] **Step 5: Commit** (`feat: case screen html overlay`)

---

### Task 9: เมนู หน้าสรุป และการเชื่อมทั้งเกม

**Files:**
- Create: `src/ui/menus.ts`, `src/ui/summaryScreen.ts`, `src/main.ts` (แทนของ Task 1), `tests/unit/ui/summaryScreen.test.ts`, `tests/unit/ui/menus.test.ts`, `tests/e2e/flow.spec.ts`, `tests/fixtures/e2e-cases/` (เคสฟิกซ์เจอร์สำหรับ e2e)

**Interfaces:**
- Consumes: ทุกอย่างจาก Task 2–8
- Produces:
  - `function mountGenderSelect(root: HTMLElement, onChosen: (g: DoctorGender) => void): () => void`
  - `function mountCaseList(root: HTMLElement, entries: { id: string; title_th: string; completed: number }[], level: number, xp: number, gender: DoctorGender, onSelect: (id: string) => void, onSettings: () => void): () => void` (ป้ายชื่อ `นพ.`/`พญ.` และรูปโปรไฟล์ตามเพศ)
  - `function mountSummary(root: HTMLElement, data: CaseData, outcome: CaseOutcome, newXp: number, level: number, onNext: () => void, onReplay: () => void): () => void`
  - `async function loadApprovedCases(fetchJson: (url: string) => Promise<unknown>): Promise<CaseData[]>` อ่าน `data/cases/index.json` แล้วโหลดแต่ละเคสผ่าน `loadCase`; เคสที่ไม่ผ่านถูกข้ามและ `console.error` ระบุไฟล์และ error (Review Focus 5)

- [ ] **Step 1: เขียนเทสต์** summary: ทุก `reasons` แสดงพร้อม `หน้า N`; ข้อความล่าช้าแสดงเฉพาะเมื่อ delay_steps > 0; ปุ่ม "เคสถัดไป"/"เล่นเคสนี้ซ้ำ" เรียก callback; menus: ยังไม่เลือกเพศ → แสดงหน้าเลือกเพศก่อน (ใช้ `ProfileStore` ที่ storage ปลอม), ค่าเพศเสีย → แสดงหน้าเลือกเพศ (Review Focus 8), รายการเคสแสดง ✓ เมื่อ completed > 0, ป้ายชื่อ `พญ.` เมื่อเลือก female; `loadApprovedCases` ข้ามเคสเสียและเรียก `console.error`
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียนเมนู สรุป และ `main.ts` วงจร: เลือกเพศ (ครั้งแรก) → รายการเคส → หน้าเคส → สรุป → รายการเคส/เล่นซ้ำ; บันทึก XP ด้วย `ProgressStore.applyOutcome` + `save` เมื่อจบเคสเท่านั้น; ถ้า `save` คืน false แสดงแถบเตือน "บันทึกความก้าวหน้าไม่ได้ในเบราว์เซอร์นี้"
- [ ] **Step 4:** รัน unit test Expected: PASS
- [ ] **Step 5: เขียน e2e** `flow.spec.ts` ด้วยเคสฟิกซ์เจอร์ (เสิร์ฟผ่าน route ไม่ใช่เนื้อหาจริง): เลือกเพศ → เล่นจนจบ → สรุป → XP ในรายการเคสเปลี่ยน → reload แล้ว XP ยังอยู่ → ล้าง localStorage แล้ว reload กลับเป็นเลเวล 1 และถามเพศใหม่; เก็บภาพทุกหน้าใน `production/qa/evidence/flow-*.png`
- [ ] **Step 6:** รัน `npx playwright test tests/e2e/flow.spec.ts` (Chromium + WebKit) Expected: PASS
- [ ] **Step 7: Commit** (`feat: menus, summary and full game flow`)

---

### Task 10: build สุดท้าย ตรวจผลลัพธ์ และบันทึกวิธีโฮสต์

**Files:**
- Create: `tests/e2e/dist.spec.ts`, `docs/deploy.md`

- [ ] **Step 1:** `npm run build && npm run check:dist` Expected: exit 0 (ไม่มี PDF, ไม่มี drafts ใน `dist/`) (Review Focus 7)
- [ ] **Step 2: e2e บน build จริง** (`vite preview`) Chromium + WebKit: หน้าแรกโหลด ไม่มี error ใน console, ภาษาไทยในหน้าเคสแสดงด้วย Noto Sans Thai (ตรวจ `document.fonts.check('16px "Noto Sans Thai"')`), เก็บภาพหน้าเคสที่มีข้อความไทยปนอังกฤษ (Review Focus 6)
- [ ] **Step 3:** วัดขนาด `dist/` และเวลาโหลดหน้าแรกในเครื่อง บันทึกใน `docs/deploy.md`
- [ ] **Step 4: [เจ้าของ]** เลือกโฮสต์ static ที่จำกัดผู้เข้าถึงได้ (เช่น รหัสผ่านชั้นเรียน) ผู้ควบคุมเขียนตัวเลือกใน `docs/deploy.md` ห้าม deploy จนกว่าเจ้าของสั่ง
- [ ] **Step 5: [เจ้าของ]** ตรวจเงื่อนไขการใช้ textbook ทางการศึกษา และยืนยันอุปกรณ์ของนักศึกษา
- [ ] **Step 6: Commit** (`chore: production build checks and deploy notes`)

---

### Task 11–14: เนื้อหาเคส (ด่านตรวจเนื้อหา — ผู้ควบคุมดำเนินการ)

แต่ละเคส: ร่าง (ใน `docs/drafts/cases/<id>.json` + `<id>.notes.md`) → ผ่าน `caseFiles.test.ts` → ผู้ตรวจอิสระเทียบ PDF ทีละ `source_page` (ได้รับเฉพาะ path ไม่ได้รับข้อสรุป) → `npm run review -- <id> --draft` → **[เจ้าของ] ยืนยันเฉลย ป้าย และรายละเอียดสมมติ (blocker)** → `git mv` ไป `public/data/cases/<id>.json` + เพิ่ม id ใน `index.json` + สร้าง `docs/review/<id>.md` ใหม่ → commit `content: <id> case (owner-approved)` → เล่นจริงจนจบ เก็บภาพหน้าเคสและหน้าสรุป

- **Task 11:** `fibroadenoma` (ร่างแล้วจากแผนเดิม Task 6 ตรวจว่ามี `scene_cue` เพิ่มให้ครบ)
- **Task 12:** `abscess_mastitis`
- **Task 13:** `papilloma_nipple_discharge`
- **Task 14:** `dcis`

เคสที่ textbook ไม่ระบุผลของความล่าช้า ใช้ `delay_outcomes: []` และแจ้งในบันทึกถึงเจ้าของ

---

## Self-review (ผู้เขียนแผน)

- **ครอบคลุมสเปค:** three.js/Vite/TS (T1), ตรรกะเดิมทุกข้อ (T2–T5), โมเดล Blender low-poly สุภาพ (T6), ห้องตรวจ 3D บุคคลที่หนึ่ง (T7), UI ไทยซ้อนฉาก (T8), เลือกเพศชาย/หญิง (T4, T7, T9), เมนู/สรุป/วงจรเกม (T9), เว็บแอป/ไม่มี PDF (T1, T10), เนื้อหาผ่านด่านตรวจ (T11–14), ห้ามภาพทางการแพทย์ปลอม (Global + T6 ตู้ดูฟิล์มเปล่า)
- **ช่องว่างที่ตั้งใจ:** เลเวลปลดล็อกตัวช่วย (สเปค §12 ข้อ 3) ยังเลื่อนไว้หลังเจ้าของลองเกม; เสียง/ดนตรีไม่อยู่ในขอบเขต
- **ความสอดคล้องของชนิด:** `SceneCue` นิยามใน T2 ใช้ใน T3, T7, T8; ชื่อโหนด GLB นิยามใน T6 ใช้ใน T7; `DoctorGender` นิยามใน T4 ใช้ใน T7, T9
- **ยังไม่ยืนยัน:** คุณภาพภาพของโมเดลที่สร้างด้วยสคริปต์ (ต้องให้เจ้าของดูภาพตัวอย่าง), ประสิทธิภาพบนอุปกรณ์ของนักศึกษา, การแสดงผลภาษาไทยบน WebKit

---

### Task 8b: ซักประวัติแบบบอลลูนคำพูด + ประวัติบทสนทนา (สเปค §18, เพิ่ม 2026-10-31)

**Files:**
- Modify: `src/ui/caseScreen.ts`, `src/ui/styles.css`, `tests/unit/ui/caseScreen.test.ts`
- Evidence: `production/qa/evidence/case-screen-bubble-chromium-16x10.png`, `production/qa/evidence/case-screen-log-chromium-16x10.png`

**Interfaces:**
- Consumes/Produces: `mountCaseScreen` ลายเซ็นเดิมไม่เปลี่ยน

- [ ] **Step 1: เขียนเทสต์** (jsdom): `historyChoiceShowsDoctorAndPatientBubbles` (เลือกตัวเลือก stage history → มีบอลลูนแพทย์ที่ข้อความ = `label_th` และบอลลูนผู้ป่วยที่ข้อความ = `result_th` + `หน้า N`; บอลลูนมี `role="status"` หรืออยู่ใน `aria-live`); `nonHistoryChoiceKeepsResultLine` (ขั้นอื่นแสดงในแถบผลเหมือนเดิม ไม่มีบอลลูน); `bubbleReplacedByNextQuestion` (มีบอลลูนผู้ป่วยได้ครั้งละหนึ่ง); `conversationLogListsAllEntriesInOrder` (ปุ่ม "ประวัติบทสนทนา" เปิดแผงที่แสดงทุกการเลือกที่ยอมรับแล้วตามลำดับ ทั้ง 5 ขั้น พร้อม label, ผล และ `หน้า N`; ปิดได้; ปุ่มกดซ้ำ/หลังจบไม่เพิ่มรายการ); `bubblesWorkWithoutRoom` (room = null ก็แสดงบอลลูน); `logTextIsTextContentNotHtml`
- [ ] **Step 2:** รัน Expected: FAIL
- [ ] **Step 3:** เขียน: บอลลูนผู้ป่วยวางใกล้ศีรษะผู้ป่วย (ตำแหน่งคงที่ในจอ ราว 22–30% จากบน กลางจอ ไม่บังใบหน้า) บอลลูนแพทย์อยู่เหนือแถบเมนูด้านล่าง; เคารพ `prefers-reduced-motion`; จอแคบ ≤ 420px บอลลูนกว้างไม่เกิน 90% และไม่ล้นแนวนอน
- [ ] **Step 4:** รัน Expected: PASS; `npm test`, `npx tsc --noEmit`
- [ ] **Step 5:** ภาพหลักฐาน Chromium 16:10 ของบอลลูนและแผงประวัติ (ดูด้วยตาว่าภาษาไทยไม่ขาด)
- [ ] **Step 6: Commit** (`feat: speech-bubble history taking and conversation log`)
