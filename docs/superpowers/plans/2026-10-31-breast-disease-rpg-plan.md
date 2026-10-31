# เกม RPG โรคเต้านม — แผนการสร้าง (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** สร้างเกม RPG 2D เล่นผ่านเว็บเบราว์เซอร์ ให้นักศึกษาแพทย์ปี 4 ทบทวน diagnosis และ management ของ 4 โรคเต้านม โดยเนื้อหาทางการแพทย์ทุกข้อตรงกับ Sabiston Ch.68

**Architecture:** แยกสามชั้น (1) ข้อมูลเคสเป็นไฟล์ JSON ต่อเคส พร้อมหน้าอ้างอิงทุกข้อเท็จจริง (2) กติกาเกมเป็นโค้ด GDScript ล้วนที่ไม่แตะ UI และทดสอบอัตโนมัติได้ (3) UI/แผนที่ ที่อ่านจาก (1) และเรียก (2) เนื้อหาเข้าเกมได้ต่อเมื่อผ่านด่านตรวจ (ผู้ตรวจอิสระเทียบ PDF แล้วเจ้าของอนุมัติเฉลย) เกมสร้างเคสเดียวครบก่อน (vertical slice) แล้วจึงเพิ่มอีก 3 เคส

**Tech Stack:** Godot 4.7 (2D, GDScript), gdUnit4 สำหรับทดสอบ, HTML5 web export, ชุด Claude-Code-Game-Studios (rigor: minimal) จัดการ workflow

**Spec:** `/Users/chagkrit/Library/CloudStorage/GoogleDrive-nansurg7@gmail.com/My Drive/03_งานวิจัย & วิชาการ/Disease of the breast RPG/docs/superpowers/specs/2026-10-31-breast-disease-rpg-design.md` (อ่าน §12, §14, §15 ด้วย)

ข้อควรระวังด้านเอนจิน: ความรู้ของโมเดลเกี่ยวกับ Godot หยุดที่ราว 4.3 ก่อนเขียน API ใด ๆ ให้ตรวจ `docs/engine-reference/godot/` (breaking-changes.md, deprecated-apis.md, current-best-practices.md) และเวอร์ชัน gdUnit4 ที่ติดตั้งจริง ลายเซ็นในแผนนี้คือสิ่งที่ตัดสินแล้ว ส่วนการเรียก API ภายในให้ตรวจกับเอกสาร

## Global Constraints

- เอนจิน Godot 4, 2D, ภาษา GDScript (พิน 4.7 ตาม `docs/engine-reference/godot/VERSION.md`), `modes.rigor: minimal`
- ส่งออกเป็น **web app (HTML5 export)** เล่นผ่านเบราว์เซอร์ ไม่ส่งออกเดสก์ท็อป ไม่ใช้เชิงพาณิชย์
- **ไม่แนบ PDF ใด ๆ ในเกมที่ส่งออก** เกมมีเฉพาะเนื้อหาที่เรียบเรียงเป็นข้อมูลเคส
- ข้อเท็จจริงทางการแพทย์ทุกข้อมาจาก Sabiston Ch.68 หน้า 819–865 เท่านั้น ทุกข้อมี `source_page` (จำนวนเต็ม 819..865) ถ้า textbook ไม่ได้ระบุ ห้ามแต่งเอง ข้อนั้นไม่ใส่ในเกมหรือไม่นับคะแนน
- ผลของความล่าช้า (progression/complication) ใช้เฉพาะที่ Ch.68 ระบุ ถ้าไม่ระบุ แสดงเพียง "ล่าช้า" ไม่แต่งภาวะแทรกซ้อน
- เนื้อหา 4 เคสเท่านั้นในเวอร์ชันแรก: fibroadenoma, abscess/mastitis, papilloma ที่มี nipple discharge, DCIS (เลื่อน IGM และมะเร็ง HR+)
- ผู้เล่นเลือกจากเมนูตัวเลือกคงที่ ทุกตัวเลือกติดป้าย `required` / `acceptable` / `not_indicated` ลงโทษเฉพาะ `not_indicated`
- แต่ละเคสมี action budget ตัดสินใจผิด → XP ลด + ผู้ป่วยล่าช้า + แถบเสถียรภาพลด จบเคสแสดงหน้าสรุปพร้อมหน้าอ้างอิง แล้วไปเคสใหม่ เล่นเคสเดิมซ้ำได้
- ภาษา: ข้อความอธิบายและบทสนทนาเป็นไทย ศัพท์การแพทย์เป็นอังกฤษตาม textbook ข้อความที่ยกจาก textbook ให้สั้น ระบุหน้า และใช้การสรุปถ้อยคำของเราเป็นหลัก
- XP/เลเวลบันทึกในเบราว์เซอร์ของผู้เล่นเท่านั้น ไม่ส่งข้อมูลผู้เล่นออกอินเทอร์เน็ต
- ทุกเคสเป็นเคสสมมติ ห้ามมีข้อมูลระบุตัวผู้ป่วยจริง
- ใส่ `.godot/`, `build/`, `*.pdf`, `.superpowers/` ใน `.gitignore` (ระวัง Google Drive sync กับ `.git`/แคช Godot)
- ค่าตัวเลข XP และความเร็วโรคลุกลามอยู่ใน `assets/data/tuning.json` ปรับได้ภายหลัง (ค่าเริ่มต้นเป็นการเลือกของผู้สร้าง)
- ห้าม deploy ขึ้นโฮสต์หรือ push ไป remote ใด ๆ ถ้าเจ้าของยังไม่สั่ง

## Review Focus

อินพุต/เงื่อนไขที่สเปคไม่ได้พูดถึงแต่น่าจะเกิดกับผู้ใช้ เรียงจากน่าจะเกิดที่สุด ทุกข้อมี test ใน task ที่ระบุ

1. ตัวเลือกที่ textbook ไม่ได้พูดถึงต้องไม่ถูกลงโทษและไม่ทำให้ XP ลด (Task 4)
2. งบการกระทำหมดก่อนที่ผู้เล่นจะวินิจฉัยหรือรักษา → เคสจบเป็นผลล่าช้า มีหน้าสรุป ไม่ค้าง (Task 4)
3. ข้อมูลบันทึกใน `localStorage`/IndexedDB ของเบราว์เซอร์ถูกล้าง หรือไฟล์เสีย → เริ่มใหม่ที่เลเวล 1 ไม่ crash (Task 5)
4. ไฟล์เคสขาด `source_page` หรือเลขหน้านอก 819–865 → ตัวโหลดปฏิเสธพร้อมข้อความระบุเคสและฟิลด์ ไม่โหลดเคสนั้นเงียบ ๆ (Task 2)
5. ฟอนต์ไทยไม่แสดง (ช่องสี่เหลี่ยม) หรือสระ/วรรณยุกต์ซ้อนกันผิด ในเบราว์เซอร์ (Task 7, 11)
6. PDF หลุดเข้าไปในไฟล์ที่ส่งออก (Task 11)
7. รีเฟรชหน้าเว็บกลางเคส → เริ่มเคสใหม่ XP ไม่เปลี่ยน (ตัดสินใจ: XP นับเมื่อจบเคสเท่านั้น) (Task 5)

---

## โครงสร้างไฟล์

โฟลเดอร์รากของโปรเจกต์ = `/Users/chagkrit/Library/CloudStorage/GoogleDrive-nansurg7@gmail.com/My Drive/03_งานวิจัย & วิชาการ/Disease of the breast RPG` (เรียกว่า `$ROOT`) โค้ดอยู่ใน `src/` ตามตาราง Godot ใน `.claude/docs/directory-structure.md`

| ไฟล์ | หน้าที่ |
|---|---|
| `src/data/case_option.gd` | `CaseOption` ข้อมูลหนึ่งตัวเลือก |
| `src/data/case_data.gd` | `CaseData` ข้อมูลหนึ่งเคส |
| `src/data/case_loader.gd` | `CaseLoader` อ่าน JSON ตรวจ schema |
| `src/rules/tuning.gd` | `Tuning` ค่าตัวเลขจาก `tuning.json` |
| `src/rules/case_session.gd` | `CaseSession` กติกาหนึ่งเคส (ไม่มี UI) |
| `src/rules/progress_store.gd` | `ProgressStore` บันทึก XP/เลเวล |
| `src/ui/case_screen.gd` + `.tscn` | หน้าเคส (เมนู ซักประวัติ/ตรวจ/สั่งตรวจ/รักษา) |
| `src/ui/summary_screen.gd` + `.tscn` | หน้าสรุปหลังเคส |
| `src/world/hospital_map.gd` + `.tscn` | แผนที่โรงพยาบาล เลือกเคส |
| `src/main.gd` + `main.tscn` | สลับหน้าจอ |
| `tools/review_sheet.gd` | สร้างเอกสารตรวจ Markdown จากเคส |
| `assets/data/cases/<case_id>.json` | เนื้อหาเคส |
| `assets/data/tuning.json` | ค่า XP/เสถียรภาพ |
| `assets/fonts/` | ฟอนต์ไทย (ใบอนุญาตอนุญาตฝังในเว็บ) |
| `docs/review/<case_id>.md` | เอกสารตรวจที่สร้างให้เจ้าของ (สร้างจากข้อมูล ไม่แก้มือ) |
| `tests/unit/<system>/` | ชุดทดสอบ gdUnit4 |

---

### Task 1: ตั้งโปรเจกต์ (scaffold) และยืนยันว่าทดสอบ/ส่งออกเว็บได้

**Files:**
- Create: `$ROOT/` จากเทมเพลต: คัดลอกเนื้อหาของ `/Users/chagkrit/Claude-Code-Game-Studios/` ยกเว้น `.git/`, `handoff.md`, `.superpowers/` ลงใน `$ROOT`; `project.godot`, `.gitignore`, `export_presets.cfg`, `tests/unit/smoke/test_smoke.gd`
- Modify: `project.yaml` (engine godot 4.7, `modes.rigor: minimal`), `CLAUDE.md` (เติมส่วน Technology Stack)

**Interfaces:**
- Produces: คำสั่งทดสอบมาตรฐานของโปรเจกต์ `godot --headless -s -d --remote-debug tcp://127.0.0.1:0 res://addons/gdUnit4/bin/GdUnitCmdTool.gd -a res://tests --ignoreHeadlessMode` (ชื่อไบนารีตามที่ติดตั้งจริง) และสคริปต์ `tools/export_web.sh` ที่สร้าง `build/web/index.html`

- [ ] **Step 1: ติดตั้ง Godot 4.7.x editor + Web export templates** (ตอนนี้ยังไม่มี `godot` ในเครื่อง ตรวจแล้ว 2026-10-31) ขอยืนยันกับเจ้าของก่อนติดตั้งผ่าน Homebrew หรือดาวน์โหลดจาก godotengine.org แล้วบันทึกเวอร์ชันที่ติดตั้งใน `docs/engine-reference/godot/VERSION.md` ช่อง "Installed at pin time"
- [ ] **Step 2: คัดลอกเทมเพลตและ `git init` ใน `$ROOT`** ตรวจก่อนว่า Google Drive ไม่ทำให้ `.git` ช้า (รัน `git status` และจับเวลา) ถ้าผิดปกติ ให้หยุดและถามเจ้าของ
- [ ] **Step 3: เขียน `.gitignore`** ตามรายการใน Global Constraints
- [ ] **Step 4: ติดตั้งปลั๊กอิน gdUnit4** ใต้ `addons/gdUnit4/` (เวอร์ชันที่รองรับ Godot 4.7 ตาม `.claude/docs/run-and-observe.md`) และเขียนการทดสอบ

```gdscript
extends GdUnitTestSuite
func test_smoke_runs() -> void:
    assert_bool(true).is_true()
```

- [ ] **Step 5: รันคำสั่งทดสอบมาตรฐาน** Expected: 1 test passed
- [ ] **Step 6: ตั้ง export preset ชื่อ "Web"** (single-thread) โดยใส่ `exclude_filter` เป็น `*.pdf, docs/*, tests/*, tools/*` และสร้าง `tools/export_web.sh` ที่เรียก `godot --headless --export-release "Web" build/web/index.html`
- [ ] **Step 7: ส่งออกและเสิร์ฟทดสอบในเครื่อง** (`python3 -m http.server -d build/web 8060`) เปิดในเบราว์เซอร์ เห็นหน้าเกมว่าง ไม่มี error ใน console
- [ ] **Step 8: Commit** (`chore: scaffold godot project from game studios template`)

---

### Task 2: โมเดลข้อมูลเคสและตัวโหลดที่บังคับหน้าอ้างอิง

**Files:**
- Create: `src/data/case_option.gd`, `src/data/case_data.gd`, `src/data/case_loader.gd`, `tests/unit/data/test_case_loader.gd`, `tests/fixtures/case_valid.json`, `tests/fixtures/case_missing_page.json`

**Interfaces:**
- Produces:
  - `class CaseOption extends RefCounted`: `id: String`, `stage: StringName` (หนึ่งใน `&"history"`, `&"exam"`, `&"order"`, `&"diagnosis"`, `&"treatment"`), `label_th: String`, `tag: StringName` (`&"required"`, `&"acceptable"`, `&"not_indicated"`), `result_th: String`, `teammate: StringName` (`&""`, `&"radiologist"`, `&"pathologist"`), `source_page: int`
  - `class CaseData extends RefCounted`: `id: String`, `title_th: String`, `vignette_th: String`, `action_budget: int`, `options: Array[CaseOption]`, `correct_diagnosis_id: String`, `correct_treatment_id: String`, `delay_outcomes: Array[Dictionary]` (`{text_th: String, source_page: int}` ตามลำดับความล่าช้า), `summary_points: Array[Dictionary]` (`{text_th: String, source_page: int, quote_en: String}`)
  - `class CaseLoader`: `static func load_file(path: String) -> CaseLoadResult` และ `static func load_dict(d: Dictionary) -> CaseLoadResult`; `CaseLoadResult` มี `ok: bool`, `errors: Array[String]`, `data: CaseData`

- [ ] **Step 1: เขียนการทดสอบ** ที่ล้มเหลวก่อน: `test_valid_case_loads` (ok เป็นจริง, `data.options.size() > 0`), `test_missing_source_page_is_rejected` (ok เป็นเท็จ, `errors` มีข้อความที่มี id เคสและชื่อฟิลด์ `source_page`), `test_page_outside_819_865_is_rejected` (หน้า 818 และ 866 ถูกปฏิเสธ หน้า 819 และ 865 ผ่าน), `test_unknown_tag_is_rejected`, `test_correct_ids_must_reference_options` (`correct_diagnosis_id` ต้องเป็น option ที่ stage เป็น `diagnosis`)
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว** (คำสั่งทดสอบจาก Task 1, เฉพาะ suite นี้)
- [ ] **Step 3: เขียน `CaseOption`, `CaseData`, `CaseLoader`** ตามลายเซ็น ตัวโหลดสะสมข้อผิดพลาดทุกข้อในครั้งเดียว (ไม่หยุดที่ข้อแรก) เพื่อให้เจ้าของแก้ครั้งเดียวได้
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: Commit** (`feat: case data model with mandatory source pages`)

---

### Task 3: ตัวสร้างเอกสารตรวจให้เจ้าของ (review sheet)

**Files:**
- Create: `tools/review_sheet.gd`, `tests/unit/tools/test_review_sheet.gd`
- Output: `docs/review/<case_id>.md`

**Interfaces:**
- Consumes: `CaseLoader.load_file`
- Produces: `static func render(data: CaseData) -> String` (Markdown ภาษาไทย) และคำสั่ง `godot --headless -s tools/review_sheet.gd -- <case_id>` ที่เขียนไฟล์

- [ ] **Step 1: เขียนการทดสอบ** `test_render_lists_every_option_with_tag_and_page` (ทุกตัวเลือกของเคสในฟิกซ์เจอร์ปรากฏพร้อมป้ายและ `หน้า <n>`), `test_render_shows_answer_key_first` (หัวข้อ "เฉลย" มาก่อนตารางตัวเลือก), `test_render_lists_delay_outcomes_and_summary_points_with_pages`
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียน `render`** เอกสารต้องอ่านได้โดยคนไม่เขียนโปรแกรม: เฉลย → vignette → ตารางตัวเลือก (ขั้น, ตัวเลือก, ป้าย, ผลที่ได้, หน้า) → ผลของความล่าช้า → สรุปที่ผู้เล่นจะเห็น
- [ ] **Step 4: รันให้ผ่าน** และ Expected: ไฟล์ `docs/review/<fixture>.md` ถูกสร้างเมื่อรันคำสั่ง
- [ ] **Step 5: Commit** (`feat: owner review sheet generator`)

---

### Task 4: กติกาหนึ่งเคส (`CaseSession`) พร้อมค่า tuning

**Files:**
- Create: `src/rules/tuning.gd`, `src/rules/case_session.gd`, `assets/data/tuning.json`, `tests/unit/rules/test_case_session.gd`

**Interfaces:**
- Consumes: `CaseData`, `CaseOption`
- Produces:
  - `class Tuning`: `static func load_file(path: String) -> Tuning`; ฟิลด์ `xp_correct: int`, `xp_penalty_not_indicated: int`, `xp_penalty_missing_required: int`, `xp_penalty_wrong_diagnosis: int`, `stability_start: int`, `stability_drop_per_delay: int`, `xp_per_level: int` ค่าเริ่มต้นใน `tuning.json`: 100, 20, 30, 40, 100, 25, 300 (การเลือกของผู้สร้าง ปรับได้)
  - `class CaseSession`: `func _init(data: CaseData, tuning: Tuning)`, `func choose(option_id: String) -> ChoiceResult`, `func is_finished() -> bool`, `func outcome() -> CaseOutcome`, `func remaining_budget() -> int`
  - `ChoiceResult`: `result_th: String`, `penalized: bool`, `finished: bool`
  - `CaseOutcome`: `diagnosis_correct: bool`, `treatment_correct: bool`, `delay_steps: int`, `stability: int`, `xp_delta: int`, `delay_text_th: String`, `reasons: Array[Dictionary]` (`{text_th, source_page}`)

กติกา: ทุก `choose` ใช้ 1 หน่วยงบ ตัวเลือก `not_indicated` ถูกหัก `xp_penalty_not_indicated` และนับ 1 ขั้นล่าช้า ตัวเลือก `acceptable` ไม่มีผลต่อ XP ผู้เล่นเลือก `diagnosis` ผิด → หัก `xp_penalty_wrong_diagnosis` และล่าช้า 1 ขั้น เมื่อเลือก `treatment` เคสจบ ถ้ายังมี `required` ที่ stage `history`/`exam`/`order` ที่ยังไม่ได้เลือก → หัก `xp_penalty_missing_required` ต่อข้อ และล่าช้าเพิ่ม ถ้างบหมดก่อนเลือก `treatment` → จบทันทีเป็นผลล่าช้า แถบเสถียรภาพ = `stability_start − delay_steps × stability_drop_per_delay` (ไม่ต่ำกว่า 0) `delay_text_th` = `delay_outcomes[min(delay_steps, size) − 1].text_th` ถ้าเคสมี ถ้าไม่มีหรือ `delay_steps = 0` ให้เป็น "ล่าช้า" เมื่อมีความล่าช้า หรือสตริงว่างเมื่อไม่มี XP ได้ `xp_correct` เมื่อวินิจฉัยและรักษาถูกต้องและไม่มีล่าช้า

- [ ] **Step 1: เขียนการทดสอบ** (ใช้ฟิกซ์เจอร์เคสเล็กที่มี required 2 ข้อ, acceptable 1, not_indicated 1) ชื่อและค่า: `test_perfect_run_gives_xp_correct_and_zero_delay` (xp_delta = 100, delay_steps = 0, stability = 100), `test_not_indicated_option_penalizes_xp_and_delays` (xp_delta ลด 20, delay_steps = 1, stability = 75), `test_acceptable_option_never_penalized` (Review Focus ข้อ 1), `test_option_not_in_textbook_is_never_penalized` (ตัวเลือกที่ติดป้าย acceptable ซึ่งเป็นกรณี textbook ไม่ระบุ ไม่ลดคะแนน), `test_budget_exhausted_before_treatment_ends_case_as_delay` (Review Focus ข้อ 2: `is_finished()` เป็นจริง, `delay_steps >= 1`, `delay_text_th` ไม่ว่าง), `test_missing_required_penalized_at_finish`, `test_wrong_diagnosis_penalized`, `test_stability_never_below_zero`, `test_choose_after_finish_is_ignored`
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียน `Tuning`, `CaseSession`** ตามกติกาข้างบน
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: Commit** (`feat: case session rules and tuning`)

---

### Task 5: บันทึกความก้าวหน้า (XP/เลเวล) ในเบราว์เซอร์

**Files:**
- Create: `src/rules/progress_store.gd`, `tests/unit/rules/test_progress_store.gd`

**Interfaces:**
- Consumes: `CaseOutcome.xp_delta`, `Tuning.xp_per_level`
- Produces: `class Progress`: `xp: int`, `completed: Dictionary` (case_id → จำนวนครั้งที่เล่นจบ), `func level(xp_per_level: int) -> int` (เริ่มที่ 1); `class ProgressStore`: `func _init(path: String = "user://progress.cfg")`, `func load() -> Progress`, `func save(p: Progress) -> void`, `func apply_outcome(p: Progress, case_id: String, xp_delta: int) -> void` (XP ไม่ต่ำกว่า 0)

- [ ] **Step 1: เขียนการทดสอบ** `test_missing_file_gives_fresh_progress` (xp = 0, level = 1), `test_corrupt_file_gives_fresh_progress_without_error` (Review Focus ข้อ 3: เขียนไฟล์ขยะ ไม่ crash ได้ความก้าวหน้าใหม่), `test_apply_outcome_clamps_xp_at_zero`, `test_save_then_load_roundtrip` (xp และ completed คงเดิม), `test_level_rises_at_xp_per_level` (xp 300 → level 2 เมื่อ `xp_per_level` = 300)
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียน `Progress`, `ProgressStore`** ใช้ `ConfigFile` กับ `user://` (บนเว็บคือพื้นที่เก็บของเบราว์เซอร์) XP นับเมื่อจบเคสเท่านั้น (Review Focus ข้อ 7 ไม่มีการบันทึกกลางเคส)
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: ตรวจบนเว็บ** หลัง Task 9 ส่งออกแล้ว: เล่นจบเคสหนึ่ง รีเฟรชหน้า XP ยังอยู่ ล้างข้อมูลเว็บไซต์แล้วเปิดใหม่ เริ่มที่เลเวล 1
- [ ] **Step 6: Commit** (`feat: browser-local progress store`)

---

### Task 6: เนื้อหาเคสที่ 1 — Fibroadenoma (ด่านตรวจเนื้อหา)

**Files:**
- Create: `assets/data/cases/fibroadenoma.json`, `docs/review/fibroadenoma.md` (สร้างจากข้อมูล)
- Read: `$ROOT/3-s2.0-B978044312434100077X.pdf` (ห้ามคัดลอกเข้า `assets/`)

ขั้นนี้เป็นที่มาของความถูกต้องทางการแพทย์ ห้ามข้าม

- [ ] **Step 1: ร่างเคส** จาก Ch.68 (ส่วน Fibroadenomas และส่วนที่เกี่ยวข้อง เช่น history, physical examination, imaging, biopsy) ทุกข้อเท็จจริงใส่ `source_page` ข้อเท็จจริงที่ textbook ไม่ระบุ ให้ไม่ใส่หรือติดป้าย `acceptable` ส่วนที่ไม่ใช่การแพทย์ (ชื่อ อายุ อาชีพ ถ้อยคำสนทนา) ผู้สร้างแต่งเอง รายละเอียดคลินิกที่ต้องเลือก (ข้างซ้าย/ขวา ระยะเวลาอาการ) เลือกให้ตรงภาพทั่วไปใน textbook และทำเครื่องหมายไว้ให้เจ้าของอนุมัติ
- [ ] **Step 2: ผ่านตัวโหลด** ทดสอบ `test_fibroadenoma_case_loads` (`CaseLoader.load_file` คืน `ok` เป็นจริง) ใน `tests/unit/data/test_case_files.gd` ซึ่งวนทดสอบทุกไฟล์ใน `assets/data/cases/`
- [ ] **Step 3: ผู้ตรวจอิสระ (subagent) เทียบ PDF** ให้ path ของ PDF และของไฟล์เคส ไม่บอกข้อสรุปของเรา ให้ตรวจทีละ `source_page` ว่าข้อความในเคสตรงกับหน้านั้น และรายงานข้อที่ไม่ตรงหรือเกินจาก textbook Expected: รายงานไม่มีข้อที่ไม่ตรง ถ้ามี แก้แล้วตรวจใหม่
- [ ] **Step 4: สร้าง `docs/review/fibroadenoma.md`** ด้วย `tools/review_sheet.gd`
- [ ] **Step 5: [เจ้าของ] ตรวจเฉลยและเอกสารตรวจ** ยืนยันการวินิจฉัย การรักษาที่ถูก ป้าย required/not_indicated และรายละเอียดผู้ป่วยสมมติ blocker: ถ้ายังไม่อนุมัติ ห้ามใช้เคสนี้ใน Task 7 เป็นเนื้อหาจริง (ใช้ฟิกซ์เจอร์แทนได้)
- [ ] **Step 6: Commit** (`content: fibroadenoma case (owner-approved)`) เฉพาะหลังเจ้าของอนุมัติ

---

### Task 7: หน้าเคส (UI เมนูซักประวัติ/ตรวจ/สั่งตรวจ/รักษา) และฟอนต์ไทย

**Files:**
- Create: `src/ui/case_screen.gd`, `src/ui/case_screen.tscn`, `assets/fonts/` (ฟอนต์ไทยที่ใบอนุญาตอนุญาตฝังและแจกในเว็บ เช่น Noto Sans Thai ใบอนุญาต OFL ตรวจใบอนุญาตก่อน), `tests/unit/ui/test_case_screen.gd`

**Interfaces:**
- Consumes: `CaseSession`, `CaseData`
- Produces: `class CaseScreen extends Control`: `func start(data: CaseData, tuning: Tuning) -> void`, สัญญาณ `case_finished(outcome: CaseOutcome)`; องค์ประกอบ: บล็อกผู้ป่วยมุมมองบุคคลที่หนึ่ง (placeholder ภาพ), แถบเสถียรภาพ, ตัวนับงบการกระทำ, ปุ่มสี่กลุ่ม (ซักประวัติ/ตรวจ/สั่งตรวจ/รักษา) ขยายเป็นรายการตัวเลือกของขั้นนั้น, ช่องแสดงผลที่ได้ (พร้อมชื่อเพื่อนร่วมทีมเมื่อ `teammate` ไม่ว่าง)

- [ ] **Step 1: เขียนการทดสอบ** `test_options_listed_by_stage` (กดกลุ่ม "ซักประวัติ" แสดงเฉพาะตัวเลือก stage history), `test_choosing_option_shows_result_and_decrements_budget`, `test_finish_emits_case_finished_with_outcome`
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียนหน้าเคส** ใช้ฟอนต์ไทยที่ฝังไว้ทุก Label/Button (ตั้งผ่าน Theme เดียวทั้งโปรเจกต์) ข้อความไทยทุกบรรทัดมาจากไฟล์เคส ไม่ฝังในโค้ด
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: หลักฐานภาพ** เปิดเกมจริง เล่นเคสฟิกซ์เจอร์/เคสที่ 1 จนจบ จับภาพหน้าจอเก็บใน `production/qa/evidence/case-screen-*.png` ตรวจด้วยตาว่าภาษาไทยแสดงถูกต้อง ไม่มีช่องสี่เหลี่ยม สระ/วรรณยุกต์ไม่ซ้อนผิด (Review Focus ข้อ 5) ใช้ศัพท์อังกฤษปนไทยในประโยคเดียวกันเพื่อทดสอบ
- [ ] **Step 6: Commit** (`feat: case screen with thai font`)

---

### Task 8: หน้าสรุปหลังเคสและวงจรไปเคสใหม่

**Files:**
- Create: `src/ui/summary_screen.gd`, `src/ui/summary_screen.tscn`, `tests/unit/ui/test_summary_screen.gd`

**Interfaces:**
- Consumes: `CaseOutcome`, `CaseData.summary_points`
- Produces: `class SummaryScreen extends Control`: `func show_outcome(data: CaseData, outcome: CaseOutcome, new_xp: int, level: int) -> void`, สัญญาณ `next_case_requested`, `replay_requested`

- [ ] **Step 1: เขียนการทดสอบ** `test_summary_lists_each_reason_with_page` (ทุก `reasons` แสดงพร้อม `หน้า <n>`), `test_summary_shows_delay_text_only_when_delayed`, `test_buttons_emit_signals`
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียนหน้าสรุป** แสดง XP ที่เปลี่ยน เลเวล ผลของความล่าช้า (ถ้ามี) จุดสรุปพร้อมหน้าอ้างอิง ปุ่ม "เคสถัดไป" และ "เล่นเคสนี้ซ้ำ"
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: หลักฐานภาพ** จับภาพหน้าสรุปทั้งกรณีทำถูกและกรณีล่าช้า เก็บใน `production/qa/evidence/`
- [ ] **Step 6: Commit** (`feat: case summary screen`)

---

### Task 9: แผนที่โรงพยาบาลและการเชื่อมทั้งเกม

**Files:**
- Create: `src/world/hospital_map.gd`, `src/world/hospital_map.tscn`, `src/main.gd`, `src/main.tscn`, `tests/unit/world/test_main_flow.gd`

**Interfaces:**
- Consumes: `CaseScreen`, `SummaryScreen`, `ProgressStore`, `CaseLoader`
- Produces: `class HospitalMap extends Control`: `func set_cases(entries: Array[Dictionary]) -> void` (`{id, title_th, completed_count}`), สัญญาณ `case_selected(case_id: String)`; ผู้เล่นเดินในแผนที่ 2D (ทิศทางด้วยลูกศร/แตะ) ไปจุด OPD เพื่อรับเคส จุดรังสีและพยาธิเป็นฉากตกแต่งในเวอร์ชันแรก (เพื่อนร่วมทีมให้ผลผ่านเมนูในหน้าเคส) `Main`: โหลดทุกไฟล์ใน `assets/data/cases/` ผ่าน `CaseLoader` เคสที่โหลดไม่ผ่านจะไม่แสดงและเขียน error ลง log ชื่อเคสและฟิลด์ (Review Focus ข้อ 4)

- [ ] **Step 1: เขียนการทดสอบ** `test_invalid_case_file_is_excluded_from_map_and_logged`, `test_full_flow_map_to_case_to_summary_to_map` (จำลองสัญญาณทั้งวงจร, XP ถูกบันทึกเมื่อจบเคสเท่านั้น), `test_replay_requested_restarts_same_case`
- [ ] **Step 2: รันให้ยืนยันว่าล้มเหลว**
- [ ] **Step 3: เขียนแผนที่และ `Main`** แผนที่ใช้ภาพ placeholder (กล่องสีพร้อมป้ายชื่อ) ภาพจริงทำภายหลัง
- [ ] **Step 4: รันให้ผ่าน**
- [ ] **Step 5: หลักฐานภาพ** จับภาพแผนที่และการเดินไป OPD เก็บใน `production/qa/evidence/`
- [ ] **Step 6: Commit** (`feat: hospital map and game flow`)

---

### Task 10: ส่งออกเว็บ ตรวจ PDF ไม่หลุด และโฮสต์ (รอเจ้าของสั่ง)

**Files:**
- Modify: `tools/export_web.sh`
- Create: `tests/unit/export/test_no_pdf_in_build.sh` (สคริปต์ตรวจ), `docs/deploy.md`

- [ ] **Step 1: ส่งออกด้วย `tools/export_web.sh`** Expected: `build/web/index.html`, `.wasm`, `.pck` ถูกสร้าง
- [ ] **Step 2: ตรวจว่าไม่มี PDF หรือเนื้อหา textbook ดิบในผลลัพธ์** รัน `find build/web -iname '*.pdf'` Expected: ไม่มีผลลัพธ์ และ `strings build/web/*.pck | grep -c "Sabiston"` ใช้ตรวจว่า `.pck` ไม่มีชื่อไฟล์ PDF (ข้อความอ้างอิงแหล่งในหน้าสรุปอนุญาตได้) (Review Focus ข้อ 6)
- [ ] **Step 3: ทดสอบในเบราว์เซอร์สองตัว** (เช่น Chrome และ Safari) เล่นจบหนึ่งเคส ตรวจฟอนต์ไทย การบันทึก XP หลังรีเฟรช
- [ ] **Step 4: [เจ้าของ] เลือกวิธีโฮสต์และจำกัดผู้เข้าถึง** ผู้สร้างเสนอเว็บโฮสต์แบบ static ที่ใส่รหัสผ่านชั้นเรียนได้ (ตรวจว่าแพลนที่เลือกรองรับรหัสผ่านจริงก่อนตัดสิน) เขียนเป็น `docs/deploy.md` ห้าม deploy จนกว่าเจ้าของสั่ง
- [ ] **Step 5: [เจ้าของ] ตรวจเงื่อนไขการใช้ textbook ทางการศึกษา** ก่อนแจกนักศึกษา (หน้า PDF ระบุ personal use only ผู้สร้างยืนยันแทนไม่ได้)
- [ ] **Step 6: Commit** (`chore: web export and deploy notes`)

---

### Task 11–13: เคสที่ 2–4 (ทีละเคส ผ่านด่านตรวจเนื้อหาเหมือน Task 6)

แต่ละเคสทำเป็น task แยกหลัง Task 6–10 ผ่านและเจ้าของอนุมัติ vertical slice แล้ว ขั้นตอนต่อเคสเหมือน Task 6 ทุกขั้น (ร่าง → ผ่านตัวโหลด → ผู้ตรวจอิสระเทียบ PDF → สร้าง review sheet → เจ้าของยืนยันเฉลย → commit) ไฟล์: `assets/data/cases/<case_id>.json`, `docs/review/<case_id>.md`

- **Task 11:** `abscess_mastitis` (หัวข้อ Breast Infections and Abscess)
- **Task 12:** `papilloma_nipple_discharge` (หัวข้อ Papillomas and Papillomatosis และ history/physical ที่เกี่ยวกับ nipple discharge)
- **Task 13:** `dcis` (หัวข้อ Treatment of Ductal Carcinoma In Situ)

ต่อเคส: ทดสอบ `test_<case_id>_case_loads` ผ่าน (ในไฟล์ `test_case_files.gd` ที่วนทุกไฟล์) และรันเกมจริงเล่นจบเคสนั้น จับภาพหน้าเคสและหน้าสรุปเก็บใน `production/qa/evidence/` สำหรับเคสที่ textbook ให้ข้อมูลผลของความล่าช้าน้อย (โดยเฉพาะ fibroadenoma และ papilloma) ให้ใช้ "ล่าช้า" และ XP ลด โดยไม่แต่งภาวะแทรกซ้อน และแจ้งเจ้าของใน review sheet ว่าเคสนั้นไม่มี `delay_outcomes`

---

## Self-review (ผู้เขียนแผน)

- **ครอบคลุมสเปค:** เมนูคงที่+ป้าย (Task 2, 4, 7), งบการกระทำ/เสถียรภาพ/ความล่าช้า (Task 4), XP/เลเวลบันทึกในเครื่อง+เล่นซ้ำ (Task 5, 8), ภาษาไทย+ฟอนต์ (Task 7), review sheet (Task 3), vertical slice ก่อน (Task 6–9), เฉลยรายเคสยืนยันโดยเจ้าของ (Task 6, 11–13), ไม่ฝัง PDF (Task 1 exclude_filter, Task 10), web app (Task 1, 10), หน้าอ้างอิงบังคับ (Task 2), แผนที่ JRPG+ทีม (Task 7, 9) ไม่พบข้อกำหนดที่ไม่มี task
- **ช่องว่างที่ตั้งใจ:** ภาพ/เสียง/ดนตรีจริง (placeholder ก่อน สเปคปล่อยให้ผู้สร้าง); ระบบเลเวลปลดล็อกตัวช่วย ("ปรึกษาทีมได้เพิ่ม") ตามสเปค §12 ข้อ 3 ยังไม่มี task เฉพาะ ใส่เป็นงานเพิ่มหลัง Task 9 เมื่อเจ้าของพอใจ vertical slice (ไม่ขัดกับเกณฑ์สำเร็จ §11)
- **ความสอดคล้องของชนิด:** `CaseOutcome.xp_delta`, `reasons`, `delay_text_th` ใช้ชื่อเดียวกันใน Task 4, 5, 8; `CaseOption.stage/tag` ใช้ชื่อค่าเดียวกันใน Task 2, 4, 7
- **ความเสี่ยงที่ยังไม่ยืนยัน:** Godot 4.7 และ gdUnit4 ยังไม่ได้ติดตั้ง/ทดสอบ; ฟอนต์ไทยบนเว็บและการเก็บ `user://` บนเบราว์เซอร์ยังไม่ได้ลองจริง; การทำงานของ `.git` บน Google Drive ยังไม่ได้ลองจริง
