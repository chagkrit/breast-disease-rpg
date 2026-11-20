# handoff.md — เกม RPG โรคเต้านม (three.js + Blender)

> **Session ใหม่: อ่านไฟล์นี้ก่อนทำอะไร** แล้วสรุปสถานะ/ขั้นถัดไปให้เจ้าของสั้น ๆ ก่อนเริ่มงาน เช็กวันที่ไฟล์ (`ls -la`) และ `git log` ก่อนเชื่อว่าไฟล์ใดเป็นเวอร์ชันปัจจุบัน
> ประวัติละเอียดรายรอบ (รอบที่ 1–36) อยู่ในไฟล์เก่า `/Users/chagkrit/Claude-Code-Game-Studios/handoff.md` (ไฟล์นี้คือฉบับหลักตั้งแต่ 2026-10-31 รอบที่ 37)

`$ROOT` = `/Users/chagkrit/Library/CloudStorage/GoogleDrive-nansurg7@gmail.com/My Drive/03_งานวิจัย & วิชาการ/Disease of the breast RPG`

---

## ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดต 2026-10-31 รอบที่ 37)

**สถานะ:** สร้างเกมตามแผน three.js ไปแล้ว Task 1–8b (ผ่านผู้ตรวจทุก task) — **ไม่มีเอเจนต์ที่กำลังรันอยู่** งานถัดไปยังไม่ได้เริ่ม

**Claude แนะนำ (เรียงลำดับ):**
1. **Task 9** เมนู + หน้าเลือกเพศ + รายการเคส + หน้าสรุป + `main.ts` เชื่อมทั้งเกม (subagent-driven ตามที่เจ้าของเลือก) — สิ่งที่ต้องทำเพิ่มใน Task 9 (จาก ledger):
   - เรียก `safeStorage()` ครั้งเดียวใน `main.ts` แล้วใช้ร่วมระหว่าง `ProgressStore` กับ `ProfileStore`
   - `main.ts` เป็นเจ้าของ `createExamRoom` / `dispose` (หน้าเคสไม่สร้าง/ไม่ลบฉาก); ถ้าเลิกหน้าก่อนฉากโหลดเสร็จ ต้อง dispose ฉากที่โหลดเสร็จทีหลัง
   - ส่ง `hud: {xp, level, title}` เป็นอาร์กิวเมนต์ที่ 6 ของ `mountCaseScreen`
   - `public/data/cases/index.json` = array ของชื่อเคส เช่น `["fibroadenoma"]` และแก้เทสต์ `caseFiles.test.ts` ให้รับเฉพาะรูปแบบนี้
   - ตรวจ font URL `/fonts/NotoSansThai-Variable.ttf` ใน production build (vite `base: './'`) และเสิร์ฟ `dist/` ใต้ sub-path
   - **ตรวจด้วยเคสจริงบนจอมือถือ 390×844 ว่าเมนูด้านล่างไม่ดันทับ HUD/ปุ่มประวัติ และบอลลูนไม่บังปุ่มทั้งทางสายตาและการคลิก** (เจ้าของเจอปัญหานี้ในลิงก์ทดลองเล่น)
2. **Task 10** build สุดท้าย + e2e บน build จริง (Chromium+WebKit) + ตรวจ IndexedDB/localStorage หลังรีเฟรช + ไม่มี PDF ใน dist + แปลงฟอนต์เป็น woff2 + เขียน `docs/deploy.md` (ตัวเลือกโฮสต์) — **ห้าม deploy จนเจ้าของสั่ง**
3. **Task 11 fibroadenoma (ด่านเนื้อหา):** ใส่การตัดสินของเจ้าของ + การแก้ของผู้ตรวจ (ดูหัวข้อ "เนื้อหาเคส") → `npm run review -- fibroadenoma --draft` → ให้เจ้าของอ่าน `docs/review/fibroadenoma.md` อนุมัติครั้งสุดท้าย → `git mv` ไป `public/data/cases/` + ใส่ใน `index.json` → ตัดสินว่าจะเพิ่มฟิลด์ข้างที่เป็นโรค (`affected_side`) ใน schema หรือไม่
4. **Task 12–14** เคส abscess/mastitis, papilloma + nipple discharge, DCIS (ร่างจาก PDF → ผู้ตรวจอิสระเทียบ PDF → เจ้าของยืนยันเฉลย)
5. ปิดท้าย: final whole-branch review (โมเดลเก่งสุด) → superpowers:finishing-a-development-branch (ถามเจ้าของก่อน merge/push)

**แนะนำให้เลื่อน/ห้ามทำ:** ห้าม push/deploy จนเจ้าของสั่ง; ห้ามใส่เคสที่ยังไม่อนุมัติใน `public/data/cases/`; ห้ามแสดงภาพทางการแพทย์ที่แต่งขึ้น (mammogram/US/พยาธิ ปลอม); ระบบเลเวลปลดล็อกตัวช่วย (สเปค §12 ข้อ 3) เลื่อนไปหลังเจ้าของลองเกม; เสียง/ดนตรีนอกขอบเขต

**ใครต้องทำ:**
- Claude: Task 9 → 10 → 11 (ส่วนแก้เนื้อหา) → 12–14 (ร่าง)
- เจ้าของ: (ก) ลองเล่นลิงก์และให้ความเห็น (ข) อนุมัติเอกสารตรวจ fibroadenoma ฉบับแก้ (ค) ยืนยันเฉลยเคส 12–14 (ง) ตรวจเงื่อนไขลิขสิทธิ์การใช้ textbook ทางการศึกษาก่อนแจกนักศึกษา (หน้า PDF ระบุ "For personal use only") (จ) ยืนยันอุปกรณ์ที่นักศึกษาใช้ (ฉ) เลือกโฮสต์ + สั่ง deploy

**คำถามค้างรอเจ้าของ:**
1. ลองเล่นลิงก์ทดลองเล่น (เวอร์ชัน 3) แล้วเป็นอย่างไร — ทั้งเนื้อหา (ป้ายตัวเลือก ผลตรวจ) และการเล่น (ยาก/ง่าย งบการกระทำพอไหม บอลลูน)
2. (ยังไม่ได้ถาม — ถามตอน Task 10) โฮสต์และการจำกัดผู้เข้าถึง; อุปกรณ์ของนักศึกษา

**ลิงก์ทดลองเล่น (สำหรับเจ้าของ):** https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5 (เวอร์ชัน 3, private; ใช้ร่าง fibroadenoma + mammography=acceptable; ยังไม่ใส่การแก้ของผู้ตรวจ; ต้องต่ออินเทอร์เน็ตเพื่อโหลด three.js 0.170.0 จาก CDN) — ต้นทางเก็บถาวรที่ `$ROOT/prototypes/playtest/` (`template-artifact.html` + `build_artifact.py`; สร้างใหม่: `python3 prototypes/playtest/build_artifact.py "$ROOT" prototypes/playtest` แล้วเผยแพร่ไฟล์ `fibroadenoma-playtest-artifact.html` ที่ URL เดิมโดยส่ง `url` ใน Artifact tool) — ทดสอบด้วย `node prototypes/playtest/shot3.cjs "$ROOT" prototypes/playtest` (ต้องสร้าง `check-artifact.html` ห่อ doctype ก่อน ดูวิธีในสคริปต์ build)

---

## ภาพรวมโปรเจกต์ (ยืนยันแล้ว)

- **เกม:** RPG ห้องตรวจ OPD 3D มุมมองบุคคลที่หนึ่ง สำหรับนักศึกษาแพทย์ปี 4 ทบทวน diagnosis/management โรคเต้านม; เล่นผ่านเว็บ; ไม่ใช้เชิงพาณิชย์; นักศึกษาในชั้นเรียนของเจ้าของเป็นผู้เล่น
- **เนื้อหา:** Sabiston Textbook of Surgery 22nd ed. (2026) Ch.68 "Diseases of the breast" หน้า 819–865 = `$ROOT/3-s2.0-B978044312434100077X.pdf` (gitignored, ห้ามเข้า build); PDF index N = หน้าพิมพ์ N+818
- **เวอร์ชันแรก 4 เคส:** fibroadenoma, abscess/mastitis, papilloma + nipple discharge, DCIS (เลื่อน: IGM, มะเร็ง HR+, HER2+, TNBC, Paget, inflammatory, ชาย, ตั้งครรภ์, fibrocystic, fat necrosis)
- **เอกสารออกแบบ (อนุมัติแล้ว):** `$ROOT/docs/superpowers/specs/2026-10-31-breast-disease-rpg-design.md` — สำคัญ: §8 กฎความถูกต้อง, §12 กติกา, §14–§15 web app/ไม่แนบ PDF, **§16 three.js + Blender (แทน Godot)**, **§17 เลือกเพศแพทย์**, **§18 บอลลูนคำพูดซักประวัติ**
- **แผนปัจจุบัน:** `$ROOT/docs/superpowers/plans/2026-10-31-breast-disease-rpg-threejs-plan.md` (Task 1–14 + 8b) — แผนเก่า Godot `...-breast-disease-rpg-plan.md` เลิกใช้
- **วิธีทำงาน:** superpowers:subagent-driven-development (implementer subagent ต่อ task → ผู้ตรวจ spec+quality → fix loop ≤ 5 รอบ → scoped re-review) — เจ้าของเลือกแล้ว
- **Repo:** git ใน `$ROOT` (Google Drive; git ทำงานปกติ), branch ปัจจุบัน **`build/threejs-v1`** HEAD **e39f53d**; tag **`godot-final`** = a32791b (โค้ด Godot เก่า); ไม่มี remote, ไม่เคย push
- **Ledger SDD (บันทึกการตัดสิน/ข้อเล็กที่เลื่อน — อ่านก่อนทำ Task ถัดไป):** `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/progress.md` (gitignored แต่อยู่บน Drive) + brief/report/diff ของแต่ละ task ในโฟลเดอร์เดียวกัน; ledger แผน Godot เก่า: `.superpowers/sdd/2026-10-31-breast-disease-rpg-plan/progress.md` (กติกา R12–R18)

## สแต็กและคำสั่ง (ยืนยันแล้ว)

- Node v26 (`/opt/homebrew/bin/node`), พินตรงตัว: three 0.186.1, @types/three 0.186.0, vite 8.3.4, typescript 7.0.2, vitest 4.1.12, jsdom 30.1.3, @playwright/test 1.64.1, tsx 4.23.15, @gltf-transform/core 4.5.1, @types/node 26.6.5
- Blender 5.2.2 LTS (`blender` ใน PATH), Godot 4.7.2 ติดตั้งไว้ (ไม่ใช้แล้ว), Playwright Chromium headless shell + WebKit ติดตั้งแล้ว
- คำสั่ง: `npm test` (unit, ล่าสุด 160 ข้อผ่าน), `npx tsc --noEmit`, `npm run build && npm run check:dist` (กัน PDF/drafts ใน dist), `npm run e2e` (Playwright Chromium+WebKit), `npm run review -- <id> [--draft]` (สร้างเอกสารตรวจภาษาไทย), `blender -b -P blender/build_all.py` (สร้าง GLB), `blender -b -P blender/render_previews.py`
- hook ของชุด Claude-Code-Game-Studios เตือนทุก session ว่า `engine.name: three.js` ไม่อยู่ใน Godot/Unity/Unreal — ยอมรับได้ ไม่ต้องแก้

## สิ่งที่ทำเสร็จแล้ว (แผน three.js) — ผ่านผู้ตรวจทุกข้อ

| Task | commits | ผล |
|---|---|---|
| 1 เปลี่ยนเป็น Vite/TS/three.js | a32791b..8ebe893 | ลบ Godot, `tools/check-dist.mjs`, tuning ที่ `public/data/tuning.json` |
| 2 ตัวโหลดเคส TS | 8ebe893..2399e65 | บังคับ `source_page` 819–865, สะสม error, `scene_cue`, ห้ามเฉลยติด not_indicated |
| 3 กติกาเคส TS | 2399e65..c93639b | ลงโทษเฉพาะ `not_indicated`; XP 100/−20/−30/−40/−40; เสถียรภาพ 100 −25/ขั้นล่าช้า; 300 XP/เลเวล |
| 4 บันทึก XP + เพศแพทย์ | c93639b..73c5559 | localStorage; ใช้ไม่ได้ → เล่นต่อได้ไม่บันทึก; นพ./พญ. |
| 5 เอกสารตรวจ TS | 73c5559..2c9e9a9 | เฉลย fibroadenoma ตรงกับไฟล์เคส |
| 6 โมเดล Blender | 2c9e9a9..0053640 | `public/models/{room,patient,hands_male,hands_female}.glb` (864/3,454/1,068/1,020 tris, ~0.18 MB); ภาพ `production/qa/evidence/models/` |
| 7 ฉาก 3D | 0053640..e7ea536 | `src/scene/examRoom.ts`; 22 ภาพหลักฐาน `production/qa/evidence/scene-*.png`; ท่าคลำเห็นนิ้วแตะจุด |
| 8 หน้าเคส UI | e7ea536..39de68d | `src/ui/caseScreen.ts`; ฟอนต์ Noto Sans Thai (OFL) |
| 8b บอลลูนคำพูด + ประวัติบทสนทนา | 0a0079a..e39f53d | บอลลูนไม่รับคลิก; ทดสอบ elementFromPoint; แผงประวัติไม่ทับเมนู |

**ยังไม่ยืนยัน:** การเล่นทั้งเกมจริงตั้งแต่เปิดจนจบ (ยังไม่มี `main.ts` เชื่อม — Task 9); การเปิดลิงก์ Artifact บนมือถือจริง; ฟอนต์ใน production build; IndexedDB/localStorage ในเบราว์เซอร์จริงหลังรีเฟรช; ใบอนุญาตลิขสิทธิ์ textbook

## เนื้อหาเคส

**fibroadenoma (ร่าง ยังไม่อนุมัติขั้นสุดท้าย):** `$ROOT/docs/drafts/cases/fibroadenoma.json` + `fibroadenoma.notes.md` (บันทึกถึงเจ้าของ) + เอกสารตรวจ `$ROOT/docs/review/fibroadenoma.md`; 18 ตัวเลือก, งบ 10, delay_outcomes ว่าง (บทไม่ระบุ), เฉลย dx_fibroadenoma + tx_reassure; ผู้ตรวจอิสระ (opus) เทียบ PDF: 24/25 SUPPORTED, 1 TAG_QUESTIONABLE — รายงาน `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-plan/fibroadenoma-verification.md`
- **เจ้าของตัดสินแล้ว (2026-10-31):** od_mammo → **acceptable**; od_cnb คง **required**; tx_excision คง **not_indicated** ในเคสนี้
- **ต้องแก้ใน Task 11 (Claude ทำได้เอง):** เพิ่มข้อบ่งชี้ผ่าตัด "histologically difficult to distinguish" (หน้า 835) ใน result ของ tx_excision และสรุปข้อ 5; คำไทย "พิจารณา" → ให้ตรง "warranted"; hx_mass_course source_page 823→835; ผล od_cnb หน้า 829→835; ใส่ `scene_cue` ให้ทุกตัวเลือก
- **แล้วต้องให้เจ้าของอ่านเอกสารตรวจฉบับใหม่อนุมัติ (blocker)** ก่อนย้ายเข้า `public/data/cases/`

**กติกาการเขียนเคส:** เฉลย dx/tx = `required`; ทางเลือกที่ textbook รับรอง = `acceptable`; ผิด = `not_indicated` (ต้องมีหน้าในบทรองรับ); ทุกข้อเท็จจริงมี `source_page`; ไม่มีใน textbook ห้ามแต่ง; รายละเอียดที่ไม่ใช่การแพทย์ Claude แต่งได้; รายละเอียดคลินิกที่ต้องเลือก ให้ตรงภาพทั่วไปใน textbook แล้วเจ้าของอนุมัติ; ข้อความยกจาก textbook ≤ 20 คำ; เคสสมมติเท่านั้น ไม่มีข้อมูลผู้ป่วยจริง

## ข้อควรระวัง/ข้อห้าม (ที่เจ้าของสั่งหรือ Claude แจ้งไว้)

- ห้าม push/deploy/แชร์จนเจ้าของสั่ง; commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01PFJ12YEnEM6DyjEARKbxhf` (ปัจจุบันตั้งแต่รอบ 67; ถ้า session ใหม่ได้ trailer ใหม่จากระบบ ให้ใช้ของ session ใหม่)
- ลิขสิทธิ์: PDF ระบุ "For personal use only. No other uses without permission." — Claude ยืนยันแทนเจ้าของไม่ได้ว่าการแจกนักศึกษาทำได้
- ผู้ป่วยในเกมสวมชุดผู้ป่วยตลอด ไม่มีรายละเอียดหน้าอก; ตู้ดูฟิล์มว่าง; ห้ามภาพทางการแพทย์ปลอม
- โฟลเดอร์อยู่บน Google Drive: `.godot/`, `node_modules/`, `dist/`, `build/`, `*.pdf`, `.superpowers/` อยู่ใน .gitignore
- สคริปต์ Blender สร้างใหม่แล้วไฟล์ไม่เหมือนเดิมทุกไบต์ — สร้างใหม่เฉพาะเมื่อแก้โมเดล
- ที่ยังหยาบ (เลื่อนไว้): ท่าชี้ฟิล์ม/เจาะชิ้นเนื้อแขนเสื้อยาว, จอแนวตั้งมือเล็ก, ผู้ป่วยทั้งตัวขยับตอนพยักหน้า, วนเรนเดอร์ 30 fps, ฟอนต์ TTF 218 KB (ควรเป็น woff2)

## งานชั่วคราว/เอเจนต์
- ไม่มีเอเจนต์ที่กำลังรัน
- ไฟล์ใน `/private/tmp/claude-501/.../scratchpad/` (เดโมเก่า, ไฟล์ทดลองเล่น) อาจหายเมื่อปิด session — ต้นทางทดลองเล่นคัดลอกไว้ที่ `$ROOT/prototypes/playtest/` แล้ว

---

## รอบที่ 38 (2026-10-31) — เริ่ม Task 9 (กำลังรัน)

- **สถานะ:** session ใหม่อ่าน handoff แล้วสั่ง implementer subagent (บทบาท: ผู้เขียน Task 9) ทำ Task 9 เมนู+หน้าสรุป+`main.ts` ตามรายการในหัวข้อ "ข้อเสนอแนะล่าสุด" ข้อ 1; BASE commit = 5c47344 (branch build/threejs-v1)
- **ผลลัพธ์จะอยู่ที่:** รายงาน `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-9-report.md` + commits บน branch (ดู `git log`); brief: `task-9-brief.md` ในโฟลเดอร์เดียวกัน; ภาพหลักฐาน `$ROOT/production/qa/evidence/flow-*.png`
- **ขั้นถัดไป (Claude):** รอเอเจนต์จบ → ผู้ตรวจ spec+quality → fix loop → บันทึกผลใน handoff → Task 10 (ห้าม deploy จนเจ้าของสั่ง)
- **คำถามค้างเจ้าของ:** เหมือนเดิม (ลองเล่นลิงก์ทดลองเวอร์ชัน 3)
- ถ้า session ตัดก่อนเอเจนต์จบ: ตรวจ `git log`/`git status` ว่ามี commit Task 9 หรือไม่ ถ้าไม่มีให้ dispatch ใหม่จาก brief

## รอบที่ 38 (ต่อ) — เจ้าของสั่งเพิ่มตัวหลอก (2026-10-31)

- **เจ้าของสั่ง:** "ขอเพิ่มตัวหลอกในการซักประวัติ ตรวจร่างกาย และ imaging ถ้าเลือกผิดจะลด XP"
- **ตรวจแล้ว (ยืนยัน):** engine ลด XP ตัวเลือก `not_indicated` ทุกขั้นอยู่แล้ว (−20 ต่อข้อ ที่ `src/rules/caseSession.ts:128`, ค่าที่ `public/data/tuning.json`) → ไม่ต้องแก้กติกา เป็นงาน **เนื้อหาเคส** ล้วน ๆ
- **สถานะร่าง fibroadenoma ปัจจุบัน:** ตัวหลอก not_indicated มีเฉพาะ od_mammo(เจ้าของตัดสินให้เป็น acceptable แล้ว), od_excisional_dx, dx_cyst/phyllodes/carcinoma, tx_excision — **ซักประวัติและตรวจร่างกายยังไม่มีตัวหลอกเลย, imaging เหลือน้อย**
- **แผน (Claude):** (1) Task 9 ให้ fixture e2e มีตัวหลอกทุกขั้น + ทดสอบว่า XP ลด (ส่งข้อความให้เอเจนต์แล้ว) (2) Task 11: ให้ subagent อ่าน PDF เสนอตัวหลอกที่ textbook รองรับจริง (ต้องมี `source_page` 819–865 ตามกฎ §8; ห้ามแต่งเอง เช่น การตรวจ/ซักประวัติที่ textbook ระบุว่าไม่จำเป็น/ไม่ช่วย) แล้วผู้ตรวจอิสระเทียบ PDF → ใส่ในเอกสารตรวจ `docs/review/fibroadenoma.md` ให้เจ้าของอนุมัติ
- **ข้อควรระวัง:** ตัวหลอกที่ textbook ไม่ได้ห้ามชัดเจน ให้เป็น `acceptable` (ไม่ลด XP) ไม่ใช่ not_indicated — ไม่ลงโทษผู้เล่นเกินหลักฐาน; งบการกระทำ (10) อาจต้องปรับเมื่อตัวเลือกเพิ่ม (รอเจ้าของ/ทดลองเล่น)
- **คำถามค้างเจ้าของ (เพิ่ม):** ถ้า textbook ไม่มีข้อห้ามชัดเจนพอจะทำตัวหลอกในขั้นซักประวัติ/ตรวจร่างกาย (ซึ่งมักเป็น "ถามไม่ตรงประเด็น") ให้ลด XP ตัวหลอกที่เป็นเหตุผลเชิงทักษะ (เช่น ซักข้อไม่เกี่ยวข้อง) แม้ textbook ไม่ได้ระบุตรง ๆ หรือไม่ (ต้องผ่อนกฎ §8)

## รอบที่ 38 (ต่อ) — เจ้าของตอบเรื่องกฎตัวหลอก (2026-10-31)

- **เจ้าของตอบ:** "คงกฎเดิม" → ตัวหลอกที่ลด XP (`not_indicated`) ต้องมีหน้าใน textbook (819–865) รองรับชัดเจนว่าไม่ควรทำ/ไม่ช่วย; ตัวเลือกที่ textbook ไม่ได้ห้ามชัด = `acceptable` (ไม่ลด XP) — คำถามค้างข้อนี้ **ปิดแล้ว**
- **ผลต่อ Task 11:** subagent ค้น PDF หาตัวหลอกประวัติ/ตรวจร่างกาย/imaging ที่มีหน้ารองรับเท่านั้น; ถ้าหาไม่ได้ในขั้นใด ให้รายงานเจ้าของว่าขั้นนั้นไม่มีตัวหลอกที่ลด XP ได้ (อย่าแต่ง)
- Task 9 ยังรันอยู่ (ดูหัวข้อรอบที่ 38 ด้านบน)

---

## รอบที่ 39 (2026-10-31) — Task 9 เสร็จ (รอผู้ตรวจ)

- **ผลงาน:** เมนู+หน้าสรุป+วงจรเกม: `src/ui/menus.ts`, `src/ui/summaryScreen.ts`, `src/game.ts` (วงจรเกม ฉีด dependency เพื่อเทสต์ได้), `src/main.ts` (เรียก `safeStorage()` ครั้งเดียว, สร้าง/ทำลายห้อง 3D), `public/data/cases/index.json` = `[]` (ยังไม่มีเคสที่อนุมัติ → หน้า "ยังไม่มีเคส"); เคสฟิกซ์เจอร์ e2e (สมมติ) `tests/fixtures/e2e-cases/`; ภาพหลักฐาน `production/qa/evidence/flow-*.png`
- **ยืนยันแล้ว:** unit 192 ผ่าน, tsc ผ่าน, build+check:dist ผ่าน, e2e flow Chromium+WebKit ผ่าน; ฟอนต์โหลดได้ใน production build ใต้ sub-path (CSS ถูกเขียนเป็น `../fonts/...`); มือถือ 390×844 เมนูล่างไม่ทับ HUD/ปุ่มประวัติ บอลลูนไม่บังปุ่ม
- **หมายเหตุกติกา:** ตัวเลือก not_indicated 1 ข้อ = XP −20 แต่เสีย +100 ของ "ตอบถูก" ด้วย (ล่าช้า) — ผลต่างจากรอบที่สะอาดจึง 120 ไม่ใช่ 20; e2e ยืนยัน delta −20/−40/−60
- **ขั้นถัดไป (Claude):** ผู้ตรวจ spec+quality → Task 10 → Task 11 (เนื้อหาเคสจริง + ตัวหลอก not_indicated ในซักประวัติ/ตรวจ/สั่งภาพ); ห้าม push/deploy จนเจ้าของสั่ง
- **คำถามค้างเจ้าของ:** เหมือนเดิม

## รอบที่ 39 (2026-10-31) — Task 9 เสร็จ (ผ่านผู้ตรวจ)

**ผล (ยืนยันแล้ว):** commit **302ad8d** `feat: menus, summary and full game flow` (branch build/threejs-v1, ไม่ push) — ผู้ตรวจอิสระ (opus): spec ✅, quality Approved, ไม่มี Critical/Important
- รายงานผู้เขียน: npm test **192/192**, tsc ผ่าน, build + check:dist ผ่าน, `tests/e2e/flow.spec.ts` 5 ผ่าน + 1 ข้าม (เทสต์จอ 390×844 รันเฉพาะ Chromium) บน Chromium+WebKit (ผู้ตรวจไม่ได้รันซ้ำ)
- ไฟล์ใหม่: `src/ui/menus.ts`, `src/ui/summaryScreen.ts`, `src/game.ts` (วงจรเกมแบบฉีด dependency — เพิ่มจากแผนเพื่อให้ทดสอบได้), `src/main.ts`, `tests/unit/ui/{menus,summaryScreen}.test.ts`, `tests/e2e/flow.spec.ts`, `tests/fixtures/e2e-cases/` (เคสสมมติ มีตัวหลอก not_indicated ทุกขั้น ประวัติ/ตรวจ/imaging), ภาพ `production/qa/evidence/flow-*.png`
- `public/data/cases/index.json` = `[]` → เกมจริงแสดง "ยังไม่มีเคส" จนกว่า Task 11 อนุมัติ fibroadenoma
- ฟอนต์ใน production build ใต้ sub-path โหลดได้ (Vite แปลงเป็น `../fonts/...`) — **ตรวจมือเท่านั้น** ยังไม่มีเทสต์อัตโนมัติ
- จอ 390×844 เคส 18 ตัวเลือก: เมนูไม่ทับ HUD/ปุ่มประวัติ บอลลูนไม่บังปุ่ม (เพิ่มเพดานความสูงตัวเลือก 38vh + scroll กันไว้)
- **ข้อเท็จจริงกติกา (แจ้งเจ้าของแล้ว):** เลือกตัวหลอก not_indicated 1 ข้อ = −20 และนับเป็นความล่าช้า ทำให้เสียโบนัส +100 ของการตอบถูกด้วย → ต่างจากเล่นไม่ผิดเลย 120 XP (ตรงกับสเปค "ตัดสินใจผิด = ล่าช้า") — ถ้าเจ้าของอยากให้ตัวหลอกในขั้นประวัติ/ตรวจลดแค่ 20 ต้องแก้กติกา (ยังไม่ได้ถาม/ยังไม่ทำ)

**ข้อเล็กที่เลื่อนไป Task 10 (อยู่ใน ledger):** M1 เทสต์ "ยังไม่มีเคส" อ่าน index.json จริง จะพังเมื่อใส่เคส → ต้องแก้ก่อน Task 11; M2 assertion XP หลวม; M3 sleep 800ms ก่อนถ่ายภาพ; M4 เทสต์มือถือควรรัน WebKit ด้วย; M5 หน้าว่างระหว่างโหลด; M6 หน้าตั้งค่าไม่มีปุ่มกลับ; M7 แถบเตือนบันทึกไม่ได้ทับ HUD; + เทสต์อัตโนมัติฟอนต์ใต้ sub-path

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 39 — แทนหัวข้อด้านบนสุดของไฟล์ ข้อ 1 Task 9 = เสร็จแล้ว)
1. **Task 10** (Claude, ต่อเนื่องได้เลย): build สุดท้าย + e2e บน build จริง Chromium+WebKit + แก้ M1–M7 + เทสต์ฟอนต์ใต้ sub-path + localStorage หลังรีเฟรช + ไม่มี PDF ใน dist + ฟอนต์ woff2 + `docs/deploy.md` — **ห้าม deploy จนเจ้าของสั่ง**
2. **Task 11 fibroadenoma:** การแก้ของผู้ตรวจ (หัวข้อ "เนื้อหาเคส") + **ตัวหลอกประวัติ/ตรวจร่างกาย/imaging ที่มีหน้า textbook รองรับเท่านั้น (เจ้าของสั่ง "คงกฎเดิม")** → ผู้ตรวจอิสระเทียบ PDF → เอกสารตรวจให้เจ้าของอนุมัติ (blocker เจ้าของ)
3. Task 12–14 → final review → finishing branch (ถามก่อน merge/push)
- **สถานะ:** เจ้าของสั่ง "ทำต่อ Task 9 จนจบ" = เสร็จแล้ว; ยังไม่ได้สั่ง Task 10
- **คำถามค้างเจ้าของ:** (ก) เริ่ม Task 10 เลยไหม (ข) กติกาตัวหลอก: คงแบบปัจจุบัน (ผิด 1 ข้อ = เสียโบนัส 100 + −20) หรือให้ตัวหลอกขั้นประวัติ/ตรวจ/imaging ลดแค่ 20 โดยไม่นับล่าช้า (ค) ลองเล่นลิงก์ทดลองเวอร์ชัน 3
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 39 (ต่อ) — เจ้าของตอบ 2 ข้อ (2026-10-31)
- กติกาตัวหลอก: **"คงแบบเดิม"** (ผิด 1 ข้อ = −20 + นับล่าช้า เสียโบนัส 100) — ไม่แก้ rules; คำถาม (ข) ปิดแล้ว
- **"ทำ Task 10 ต่อ"** → Claude เริ่ม Task 10 (BASE 302ad8d) — คำถาม (ก) ปิดแล้ว; ยังค้าง (ค) ลองเล่นลิงก์ทดลอง
- **Task 10 กำลังรัน (เอเจนต์ผู้เขียน Task 10):** BASE 302ad8d; brief `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-10-brief.md`; รายงานจะอยู่ `task-10-report.md` ในโฟลเดอร์เดียวกัน; ขอบเขต = build/check:dist, e2e บน build จริง (Chromium+WebKit), เทสต์ฟอนต์อัตโนมัติใต้ sub-path, แปลงฟอนต์เป็น woff2, แก้ M1–M7, วัดขนาด/เวลาโหลด, เขียน `docs/deploy.md` (ภาษาไทย, แค่ตัวเลือกโฮสต์ + checklist เจ้าของ) — **ห้าม deploy**; ถ้า session ตัด: ดู `git log` หลัง 302ad8d ถ้าไม่มี commit `chore: production build checks and deploy notes` ให้ dispatch ใหม่จาก brief

## รอบที่ 40 (2026-10-31) — Task 10 ผู้เขียนเสร็จ, กำลังตรวจ
- commits **6f649d9** (แก้ข้อเล็ก M1–M7 จาก Task 9 + เทสต์) + **b21d5b2** `chore: production build checks and deploy notes` (สองตัวนี้ต้องคู่กัน — 6f649d9 อ้างไฟล์ woff2 ที่มาใน b21d5b2); ไม่ push/deploy
- รายงานผู้เขียน (ยังไม่ยืนยันโดยผู้ตรวจ): npm test 194 ผ่าน; tsc ผ่าน; build+check:dist ผ่าน; `npm run e2e` 42 ผ่าน/16 ข้าม (ข้ามเดิมของ caseScreen บน WebKit)/0 ล้ม ครอบ chromium, webkit, dist-chromium, dist-webkit; `npm run e2e` ตอนนี้ build dist ใหม่ทุกครั้ง
- ฟอนต์ → woff2 (218,652 → 108,340 B) ด้วย fontTools 4.63.0 + brotli 1.2.1 ใน venv ชั่วคราว (ไม่เป็น dependency); TTF ลบแล้ว, OFL เก็บไว้; `tests/e2e/dist.spec.ts` ตรวจฟอนต์ 200 + fonts.check ที่ root และใต้ `/sub/`
- dist = 948,796 B; โหลดหน้าแรก localhost ~33–60 ms (warm), 143–280 ms (cold) — วัดในเครื่องเท่านั้น
- `docs/deploy.md` (ตัวเลือกโฮสต์ภาษาไทย): **ราคา/แผนเขียนจากความจำ ยังไม่ยืนยัน** — ต้องตรวจเว็บผู้ให้บริการก่อนเจ้าของตัดสินใจ
- ผู้ตรวจ Task 10 (sonnet) กำลังรัน; ผลจะเข้า ledger `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/progress.md`

## รอบที่ 41 (2026-10-31) — Task 10 เสร็จ (ผ่านผู้ตรวจ)

**ผล (ยืนยันแล้ว):** ผู้ตรวจอิสระ (sonnet) spec ✅ Approved ไม่มี Critical/Important; Claude รันซ้ำเอง: `npm test` **194/194** ผ่าน, `npx tsc --noEmit` ผ่าน (e2e ยังเป็นตัวเลขของผู้เขียน 42 ผ่าน/16 ข้าม — Claude ไม่ได้รันซ้ำ)
- commits 302ad8d..**b21d5b2** (6f649d9 แก้ M1–M7, b21d5b2 build checks + `docs/deploy.md`) — HEAD = b21d5b2, ไม่ push
- M1–M7 ของ Task 9 แก้ครบ (หน้าโหลด "กำลังเตรียมเกม…", ปุ่ม "กลับ" ในหน้าตั้งค่า, แถบเตือนย้ายไปล่างไม่ทับ HUD, เทสต์มือถือรัน WebKit ด้วย ฯลฯ)
- ฟอนต์ woff2 ใต้ sub-path `/sub/` โหลดได้ — มีเทสต์อัตโนมัติแล้ว (`tests/e2e/dist.spec.ts`)
- **ไฟล์สำหรับเจ้าของอ่าน:** `$ROOT/docs/deploy.md` (ตัวเลือกโฮสต์ A–F ที่จำกัดผู้เข้าถึงได้ + checklist เจ้าของ; ราคาเขียนจากความจำ ระบุ "ต้องยืนยัน")
- **ข้อเล็กที่ต้องทำใน Task 11 ก่อนใส่เคสจริง:** เทสต์สุดท้ายใน `tests/e2e/dist.spec.ts` คาดหวัง "ยังไม่มีเคส" จาก index.json จริง → ต้อง route `[]` (ไม่งั้นพังเมื่อใส่ fibroadenoma)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 41 — แทนของรอบ 37/39; Task 9 และ 10 = เสร็จแล้ว)
1. **Task 11 fibroadenoma (แนะนำทำต่อ):** Claude ทำได้เอง: (ก) แก้ dist.spec ตามข้อเล็กข้างบน (ข) การแก้ของผู้ตรวจ (หัวข้อ "เนื้อหาเคส") (ค) **ค้น PDF หาตัวหลอกประวัติ/ตรวจร่างกาย/imaging ที่มีหน้า textbook รองรับเท่านั้น** (เจ้าของ: "คงกฎเดิม"; ผิด 1 ข้อ = −20 + เสียโบนัส 100 — เจ้าของ "คงแบบเดิม") (ง) ผู้ตรวจอิสระเทียบ PDF (จ) `npm run review -- fibroadenoma --draft` → **blocker เจ้าของ: อ่าน `docs/review/fibroadenoma.md` และอนุมัติ** → ย้ายเข้า `public/data/cases/` + index.json; อาจต้องปรับงบการกระทำ 10 ถ้าตัวเลือกเพิ่ม
2. Task 12–14 เคส abscess/mastitis, papilloma, DCIS (ร่างจาก PDF → ผู้ตรวจ → เจ้าของยืนยันเฉลย)
3. final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง; ใส่เคสที่ยังไม่อนุมัติใน public/; แต่งตัวหลอกที่ไม่มีหน้ารองรับ
- **เจ้าของต้องทำ:** อ่าน `docs/deploy.md` เลือกโฮสต์; ตรวจสิทธิ์ใช้ textbook; ยืนยันอุปกรณ์นักศึกษา; ลองเล่นลิงก์ทดลอง v3; อนุมัติเอกสารตรวจ fibroadenoma (หลัง Task 11 เตรียมเสร็จ)
- **คำถามค้างเจ้าของ:** เริ่ม Task 11 เลยไหม; ผลลองเล่นลิงก์ v3
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 42 (2026-10-31) — เจ้าของสั่ง "เริ่ม Task 11"; Task 11a กำลังรัน
- **เอเจนต์ผู้แก้เนื้อหา (opus) กำลังรัน:** แก้ร่าง fibroadenoma ตามการตัดสินของเจ้าของ (od_mammo → acceptable ฯลฯ) + การแก้ของผู้ตรวจ + scene_cue ทุกตัวเลือก + ค้น PDF หาตัวหลอกขั้นประวัติ/ตรวจ/imaging ที่มีหน้ารองรับ (ไม่มีหลักฐาน → acceptable หรือไม่ใส่) + แก้ dist.spec ข้อเล็กจาก Task 10 + `npm run review -- fibroadenoma --draft`
- brief: `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-11a-content-brief.md`; รายงานจะอยู่ `task-11a-report.md` โฟลเดอร์เดียวกัน; ไฟล์ที่แก้: `docs/drafts/cases/fibroadenoma.json`, `fibroadenoma.notes.md`, `docs/review/fibroadenoma.md`
- **ขั้นถัดไป (Claude):** ผู้ตรวจอิสระ (opus) เทียบ PDF ทีละ source_page (ให้แค่ path ไม่ให้ข้อสรุป) → แก้ตามผล → ส่งเอกสารตรวจให้เจ้าของอนุมัติ (**blocker เจ้าของ**) → ย้ายเข้า public/data/cases + index.json
- ถ้า session ตัด: ดู `git log` หลัง 5e644c8 หา commit `content: fibroadenoma draft rev 2` ถ้าไม่มีให้ dispatch ใหม่จาก brief

## รอบที่ 43 (2026-10-31) — Task 11a ร่าง fibroadenoma rev 2 เสร็จ (ยังไม่ผ่านผู้ตรวจ PDF)
- commits **6fb16f0** (ร่าง rev 2) + **21272ec** (dist.spec route `[]`); npm test 194 ผ่าน, tsc ผ่าน; `docs/review/fibroadenoma.md` สร้างใหม่แล้ว; เคสยังอยู่ใน `docs/drafts/cases/`
- ตัวเลือก 21 ข้อ ทุกข้อมี scene_cue; od_mammo = acceptable; งบ 10 (จำเป็น 6 → เหลือ 4)
- **ตัวหลอก not_indicated:** ประวัติ **0** (หาไม่เจอหน้าที่ห้ามชัด — เพิ่ม hx_metastatic เป็น acceptable p.823); ตรวจร่างกาย **1** (ex_sitting_only คลำท่านั่งอย่างเดียว p.825); imaging/สั่งตรวจ **2** (od_excisional_dx เดิม + od_staging_ct_bone CT+bone scan p.843 — **อนุมานจากประโยคเรื่อง staging มะเร็ง**)
- ตัดทิ้งเพราะไม่มีหลักฐานชัด: tenderness, MRI, PET, FNA, CXR, blood test (เหตุผลใน `docs/drafts/cases/fibroadenoma.notes.md`)
- **กำลังรัน:** ผู้ตรวจอิสระ (opus) เทียบ PDF ทุก source_page → รายงาน `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/fibroadenoma-verification-rev2.md` (อ่านอย่างเดียว ไม่แก้ไฟล์)
- **คำถามที่จะถามเจ้าของหลังผลตรวจ:** (1) CT+bone scan คง not_indicated / ลดเป็น acceptable / ตัด (2) ขั้นประวัติไม่มีตัวหลอกลด XP ได้ไหม (3) งบ 10 หรือ 11–12; (ข้อ "−20 + เสียโบนัส" เจ้าของตอบแล้ว = คงแบบเดิม)
- **เจ้าของสั่ง (รอบ 43 ต่อ):** "อายุ 22 ปีทำ mammogram ถือว่าทำเกินจำเป็นตัด XP" → **od_mammo เปลี่ยนเป็น `not_indicated`** (แทนการตัดสินเดิม "acceptable") — Claude ส่งข้อความให้ผู้ตรวจ PDF หาหน้า/คำพูดที่รองรับ (เช่น US เป็นตัวแรกในหญิงอายุน้อย) แล้วจะแก้ไฟล์ในรอบแก้หลังผลตรวจ; ถ้า textbook ไม่มีหน้ารองรับตรง จะบันทึกใน notes ว่าเป็นการตัดสินทางคลินิกของเจ้าของ + หน้าที่ใกล้ที่สุด

## รอบที่ 44 (2026-10-31) — ผลผู้ตรวจ PDF ร่าง rev 2
- รายงาน: `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/fibroadenoma-verification-rev2.md` — 22 ตัวเลือก: SUPPORTED 21, WRONG_PAGE 1 (od_cnb 835→829); vignette/เฉลย/summary/delay_outcomes ถูกต้อง; คำพูดยก ≤20 คำทั้ง 6 ข้อตรงต้นฉบับ; **od_staging_ct_bone (not_indicated) และ ex_sitting_only ผ่าน** ไม่มี TAG_QUESTIONABLE
- **od_mammo → not_indicated:** textbook ไม่มีหน้าใดบอกว่าห้าม/ไม่ควรทำ mammogram ในหญิงอายุ <30 → เหตุผลเรื่องอายุ = **การตัดสินทางคลินิกของเจ้าของ** (บันทึกใน notes); หลักฐานใกล้สุด p835 (mammo ช่วยแยก cyst/fibroadenoma ได้น้อย, US แยกได้) + p826 (ความไวลดในเต้านมหนาแน่น)
- **กำลังทำ:** เอเจนต์ผู้แก้เนื้อหาแก้ od_cnb หน้า, od_mammo tag+ข้อความ, dx_carcinoma "ขอบเขตไม่ชัดเท่า" → commit `content: fibroadenoma rev 2 fixes ...` + สร้าง `docs/review/fibroadenoma.md` ใหม่
- **คำถามค้างเจ้าของ (ถามผ่านปุ่ม):** (1) ex_inspection ควรเป็น required ไหม (p824 การตรวจเริ่มด้วย inspection) (2) ขั้นประวัติไม่มีตัวหลอกลด XP — รับได้ไหม (3) งบการกระทำ 10 หรือ 11–12 (4) delay_outcomes ว่าง (โรคไม่ร้าย, บทไม่ระบุ) รับได้ไหม

## รอบที่ 45 (2026-10-31) — เจ้าของตัดสินเนื้อหา fibroadenoma เพิ่ม
- fix round 1 เสร็จ: commit **58d100d** (od_cnb p829, od_mammo → not_indicated ข้อความอ้าง p835/p826 ไม่อ้างกฎอายุกับ textbook, dx_carcinoma "ขอบเขตไม่ชัดเท่า"); npm test 194 ผ่าน
- **เจ้าของตอบ (ปุ่ม):** ex_inspection → **required**; งบ **คง 10**; ขั้นประวัติไม่มีตัวหลอก + delay_outcomes ว่าง → **รับได้** (แต่ถูกแทนด้วยข้อถัดไปเรื่องประวัติ)
- **เจ้าของสั่ง (ข้อความ):** "อาการแพร่กระจายเป็นตัวเลือกที่ยอมรับไม่ได้ อายุน้อยสงสัยมะเร็งน้อยมาก" → hx_metastatic → **not_indicated**; "excisional biopsy ใน fibroadenoma ไม่แนะนำ ถ้าผล CNB อ่าน fibroadenoma แล้ว triple assessment concordance สามารถ follow up ได้ ยกเว้นก้อนโตขึ้น หรือมีอาการ หรือผู้ป่วยต้องการเอาออก" → ปรับข้อความ tx_reassure/tx_excision/od_excisional_dx/summary ให้ตรง
- od_staging_ct_bone คง not_indicated (ผู้ตรวจ PDF ยืนยันว่ารองรับ; เจ้าของไม่คัดค้าน)
- **กำลังทำ:** fix round 2 โดยเอเจนต์ผู้แก้เนื้อหา → commit `content: fibroadenoma rev 2 owner rulings ...`; จากนั้น Claude ให้ผู้ตรวจ PDF ตรวจเฉพาะส่วนที่แก้ → ส่ง `docs/review/fibroadenoma.md` ให้เจ้าของอนุมัติขั้นสุดท้าย
- ตัวหลอก not_indicated หลังแก้ (คาด): ประวัติ 1 / ตรวจ 1 / สั่งตรวจ 3; required 7 จากงบ 10
- **เจ้าของยืนยัน (รอบ 45 ต่อ):** "ขั้นซักประวัติไม่มีตัวหลอกที่ลด XP — รับได้" (แต่ hx_metastatic เป็น not_indicated ตามที่สั่งไว้แล้ว — ไม่ขัดกัน); "ลด XP ถ้าสั่งตรวจ CT Bone scan" → od_staging_ct_bone = not_indicated **ยืนยันโดยเจ้าของ** — คำถาม CT/bone scan ปิดแล้ว

## รอบที่ 46 (2026-10-31) — fix round 2 เสร็จ (commit 5662643)
- hx_metastatic not_indicated (p823; อายุน้อย = การตัดสินเจ้าของ), ex_inspection required (p824), งบ 10 ทดลองเล่นทาง rules แล้ว: เดินทางถูก 7 ขั้นจบถูก +100 เหลืองบ 3
- ข้อความการรักษา: follow-up เมื่อชิ้นเนื้อเข้ากันกับผลตรวจ/ภาพ; ผ่าตัดเมื่อ textbook ระบุ: มีอาการ / ผู้ป่วยต้องการ ("could be considered" p835), >3 cm หรือโตเร็ว หรือแยกทางพยาธิยาก ("warranted" p835), ชิ้นเนื้อไม่ตรงรอยโรค ("necessary" p829); summary ข้อ 5 ใหม่ (p829)
- **การตัดสินของเจ้าของเท่านั้น (บันทึกใน notes):** "โตขึ้น" ทั่วไป (textbook บอก fibroadenoma อาจโตได้ในหลายเดือน ใช้ "โตเร็ว" แทนในส่วนที่อ้าง textbook), ระยะ follow-up, คำว่า "triple assessment" (ไม่มีในบท → ใช้ "สอดคล้องกับผลตรวจร่างกายและภาพ")
- ตัวหลอก not_indicated: ประวัติ 1 / ตรวจ 1 / สั่งตรวจ 3 / วินิจฉัย 3 / รักษา 1
- **กำลังรัน:** ผู้ตรวจ PDF ตรวจซ้ำเฉพาะส่วนที่แก้ → ต่อท้าย `fibroadenoma-verification-rev2.md`
- ถัดไป: ถ้าผ่าน → ส่ง `$ROOT/docs/review/fibroadenoma.md` ให้เจ้าของอนุมัติ (blocker) → ย้ายเข้า public/data/cases + index.json + เล่นจริงเก็บภาพ

## รอบที่ 47 (2026-10-31) — fibroadenoma rev 2 พร้อมให้เจ้าของอนุมัติ
- ผู้ตรวจ PDF ตรวจซ้ำ (ส่วนต่อท้าย "Re-verification (5662643)" ใน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/fibroadenoma-verification-rev2.md`): ส่วนที่แก้ 10 ข้อรองรับครบ; fix round 3 commit **e392586** (notes hx_metastatic, "เมื่อ", quote summary 5 = 13 คำ p829); Claude รัน npm test ซ้ำผ่าน
- **ไฟล์ให้เจ้าของอ่าน/อนุมัติ:** `$ROOT/docs/review/fibroadenoma.md` (เอกสารตรวจภาษาไทย สร้างจาก `npm run review -- fibroadenoma --draft`) + `$ROOT/docs/drafts/cases/fibroadenoma.notes.md` (§0.1/§0.2 = การตัดสินของเจ้าของที่ไม่ได้มาจาก textbook)
- **blocker เจ้าของ:** อนุมัติเฉลย/ป้าย/รายละเอียดสมมติ → แล้ว Claude: `git mv` ไป `public/data/cases/fibroadenoma.json` + index.json `["fibroadenoma"]` + review ฉบับไม่ใช่ draft + commit `content: fibroadenoma case (owner-approved)` + เล่นจริงเก็บภาพ + e2e
- ไม่มีเอเจนต์ที่กำลังรัน
- (รอบ 47 ต่อ) commit **d15fa7e** อัปเดต notes §6 งบ/§0/§3.8/§8 ให้ตรงสถานะปัจจุบัน; notes §8 ข้อ 3 (ตัวหลอกเทคนิค = −20 + เสียโบนัส) ยังเขียนว่าเปิดอยู่ แต่เจ้าของตอบแล้ว "คงแบบเดิม" (รอบ 39) — แก้ตอนย้ายเข้า public
- ส่งไฟล์ `docs/review/fibroadenoma.md` + `docs/drafts/cases/fibroadenoma.notes.md` ให้เจ้าของแล้ว — **รอเจ้าของอนุมัติ**

## รอบที่ 48 (2026-11-01) — เจ้าของ **อนุมัติ** เคส fibroadenoma
- เจ้าของตอบ (ปุ่ม): "อนุมัติ" เอกสารตรวจ `docs/review/fibroadenoma.md` ฉบับ rev 2 (HEAD ตอนอนุมัติ = d15fa7e + handoff commits)
- **กำลังทำ (เอเจนต์ผู้ย้ายเคส):** `git mv` → `public/data/cases/fibroadenoma.json`, index.json `["fibroadenoma"]`, review ฉบับไม่ใช่ draft, notes §8 ข้อ 3 = ตอบแล้ว "คงแบบเดิม", e2e เคสจริงจนจบ + ภาพ `production/qa/evidence/fibroadenoma-*.png`, commit `content: fibroadenoma case (owner-approved)` — ไม่ deploy
- Ruling: ไม่เพิ่มฟิลด์ `affected_side` ใน schema ตอนนี้ (เคสนี้ก้อนเต้านมขวา ตรงกับค่าเริ่มต้น 'R') — ตัดสินใหม่ตอนเคสถัดไปที่เป็นข้างซ้าย
- เจ้าของย้ำ (2026-11-01): "คงกฎเดิม" — ตัวหลอกทุกขั้นรวมข้อผิดเทคนิค (ex_sitting_only) = −20 + นับล่าช้า/เสียโบนัส 100; ไม่แก้ rules (ตรงกับที่บอกเอเจนต์ให้ปิดคำถาม notes §8 ข้อ 3 แล้ว)

## รอบที่ 49 (2026-11-01) — ลิงก์ทดลองเล่นเวอร์ชัน 4 (เจ้าของขอ "ขอ html ทดสอบ")
- เผยแพร่ที่ URL เดิม https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5 (**เวอร์ชัน 4**, private) = เคส fibroadenoma rev 2 ที่อนุมัติแล้ว (ข้อมูลจาก commit d15fa7e) มีตัวหลอกหัก XP ทุกขั้น; ใช้ `scene_cue` ของเคส; ยังต้องต่ออินเทอร์เน็ต (three.js 0.170.0 CDN)
- ต้นทาง: `/private/tmp/claude-501/-Users-chagkrit/79d6ec13-e08a-47af-9a5e-2beeab48a231/scratchpad/playtest/` (ชั่วคราว) — **ค้าง (Claude):** คัดลอก `template-artifact.html` (banner ใหม่ + CUE_MAP จาก scene_cue) กลับไป `$ROOT/prototypes/playtest/` และแก้ `build_artifact.py` ให้อ่าน `public/data/cases/fibroadenoma.json` และลบบรรทัดบังคับ od_mammo=acceptable (ทำหลังเอเจนต์ย้ายเคส commit เสร็จ)
- เป็นเกมต้นแบบแยก (กติกาเดียวกัน) ไม่ใช่ build จริงของ Vite — build จริงยังรันได้เฉพาะ `npm run dev`/`vite preview` ในเครื่อง
- **เจ้าของสั่ง (2026-11-01):** "ตัด (หน้า) ออกทั้งหมด ยกเว้นตอนสุดท้ายหลังจบเคสที่เป็นสรุป" → ลิงก์ทดลอง **เวอร์ชัน 5**: เอาหน้าอ้างอิงออกจากบอลลูนผู้ป่วย ผลตรวจ และประวัติบทสนทนา; หน้าสรุปยังแสดงหน้า (เหตุผลที่เสียคะแนน + ประเด็นสำคัญ) — template ใน scratchpad แก้ตามแล้ว
- **ค้าง (Claude):** ทำแบบเดียวกันใน **เกมจริง** (`src/ui/caseScreen.ts` บอลลูน/ผลตรวจ/แผงประวัติ + เทสต์ที่ assert "หน้า N") — dispatch หลังเอเจนต์ย้ายเคสเสร็จ แล้วผู้ตรวจ; หน้าสรุป (`src/ui/summaryScreen.ts`) คงหน้าไว้; ต้องแก้สเปค §18/แผนให้ตรง (บันทึก ruling)
- **เจ้าของสั่ง (2026-11-01):** "ก่อนเล่นเกมแต่ละด่าน มีคำชี้แจงในการเล่น ... ทุกครั้ง" → ลิงก์ทดลอง **เวอร์ชัน 6**: การ์ด "คำชี้แจงก่อนเริ่มเคส" ขึ้นทุกครั้งหลังเลือกเพศและทุกครั้งที่กด "เล่นเคสนี้ซ้ำ" (ปุ่ม "เข้าใจแล้ว เริ่มเคส") — เนื้อหา (ตัวเลขดึงจากกติกาจริง): โควตา N ครั้งตั้งแต่ซักประวัติถึงรักษา ทุกการเลือกใช้ 1, หมดก่อนรักษา = ล่าช้า; ตัวเลือกที่ไม่ควรทำ −20 + ล่าช้า; ตัวเลือกไม่ผิดแต่ไม่จำเป็น ไม่เสีย XP แต่เปลืองโควตา; ข้ามขั้นจำเป็น −30/ข้อ, วินิจฉัยผิด −40, รักษาผิด −40; เลือกรักษาแล้วจบเคส, ทำครบถูกไม่ล่าช้า +100; หน้าอ้างอิงอยู่ในหน้าสรุป — ทดสอบ headless 390×844: แสดงถูก ไม่มี JS error, บอลลูนไม่มี "หน้า"
- **หมายเหตุความถูกต้อง:** เจ้าของเขียนว่า "เลือกคำถามมากไปจะเสียค่า XP" — ตามกติกาจริง เฉพาะตัวเลือก not_indicated ที่เสีย XP ส่วน acceptable เปลืองโควตาอย่างเดียว การ์ดเขียนตามกติกาจริง (แจ้งเจ้าของแล้ว)
- template ใน scratchpad อัปเดตตามเวอร์ชัน 6 แล้ว (`.../scratchpad/playtest/template-artifact.html`)
- **ค้าง (Claude) เพิ่ม:** ทำการ์ดคำชี้แจงก่อนทุกเคสใน **เกมจริง** (ก่อน mountCaseScreen ทุกครั้ง รวมเล่นซ้ำ) พร้อมงานตัด "(หน้า N)" — dispatch หลังเอเจนต์ย้ายเคสเสร็จ

## รอบที่ 50 (2026-11-01) — fibroadenoma อยู่ในเกมจริงแล้ว (Task 11 เสร็จ)
- commit **db002f1** `content: fibroadenoma case (owner-approved)`: `public/data/cases/fibroadenoma.json` (เนื้อหาไม่เปลี่ยน), `index.json` = `["fibroadenoma"]`, `docs/review/fibroadenoma.md` ฉบับจริง, notes อยู่ `docs/drafts/cases/fibroadenoma.notes.md` (§8 ข้อ 3 ปิดแล้ว)
- ผล (รายงานผู้ทำ): npm test 195, tsc ผ่าน, build+check:dist ผ่าน (dist มีเคส ไม่มี PDF/drafts), e2e 46 ผ่าน/16 ข้าม (flow.spec Chromium กดไม่ทันครั้งเดียวในรอบแรก ผ่านเมื่อรันซ้ำ = flake ต้องเฝ้าดู); `tests/e2e/realCase.spec.ts` ใหม่ (ทางถูก +100, od_mammo −20); 390×844 ไม่ทับ; ภาพ `production/qa/evidence/fibroadenoma-01..10-*.png`
- prototypes/playtest อัปเดต: `build_artifact.py` อ่านจาก `public/data/cases/` และไม่บังคับ od_mammo แล้ว; `template-artifact.html` = เวอร์ชัน 6 (คำชี้แจง + ไม่มีเลขหน้านอกหน้าสรุป)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 50 — แทนรอบ 41)
1. **Task 11c (Claude, กำลังเริ่ม):** เกมจริง — ตัด "(หน้า N)" ออกจากบอลลูน/ผลตรวจ/แผงประวัติ (คงในหน้าสรุป) + การ์ดคำชี้แจงก่อนทุกเคสและทุกครั้งที่เล่นซ้ำ (เนื้อหาเหมือนลิงก์ทดลองเวอร์ชัน 6) + แก้เทสต์ + ผู้ตรวจ; บันทึก ruling แก้สเปค §18
2. Task 12–14 เคส abscess/mastitis, papilloma + nipple discharge, DCIS (ร่างจาก PDF → ผู้ตรวจ PDF → เจ้าของยืนยัน)
3. final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง; ตัวหลอก not_indicated ต้องมีหน้ารองรับ (หรือเจ้าของตัดสินและบันทึกใน notes)
- **เจ้าของ:** ลองเล่นลิงก์ v6; ถ้าต้องการให้ "ถามเกิน" เสีย XP ด้วยต้องสั่งแก้กติกา (ตอนนี้ acceptable ไม่เสีย XP); อ่าน `docs/deploy.md` เลือกโฮสต์; ตรวจสิทธิ์ textbook; อุปกรณ์นักศึกษา
- **เจ้าของสั่ง (2026-11-01):** "เพิ่มการแปลผล Breast imaging ตาม BIRADS เช่น fibroadenoma เป็น IVa (เพื่อจำเป็นต้องมี biopsy จาก BIRADS IV) รวมถึงโรคอื่นที่จะทำเพิ่ม" → (1) Claude สั่งเอเจนต์อ่านอย่างเดียวค้น Ch.68 เรื่อง BI-RADS (ตาราง/การจัดการ/การจัดหมวดรอยโรค) → ผลที่ `/private/tmp/claude-501/-Users-chagkrit/79d6ec13-e08a-47af-9a5e-2beeab48a231/scratchpad/birads-ch68.md` (ชั่วคราว; สร้างใหม่ได้โดยสั่งค้นซ้ำ) (2) หลัง Task 11c เสร็จ: แก้ผล od_us ของ fibroadenoma ให้มี "BI-RADS 4A" + เหตุผลว่าหมวด 4 ต้อง biopsy (อ้างหน้าตาราง BI-RADS ในบท; การจัดเป็น 4A ของเคสนี้ = การตัดสินของเจ้าของ ถ้าบทไม่ระบุ — บันทึกใน notes) → ผู้ตรวจ PDF → **เจ้าของอนุมัติซ้ำ** (เพราะแก้เนื้อหาหลังอนุมัติ) (3) Task 12–14 ทุกเคสที่มี imaging ต้องใส่ BI-RADS
- ข้อควรระวัง: ในหลายแนวทาง ก้อนลักษณะ fibroadenoma ทั่วไปบน US อาจจัดเป็น BI-RADS 3 — ใช้ 4A ตามคำสั่งเจ้าของ แต่จะระบุใน notes ว่าเป็นการตัดสินทางคลินิกของเจ้าของ ไม่อ้างกับ textbook ถ้าบทไม่ได้ระบุ
- **ผลค้น BI-RADS ใน Ch.68 (ยืนยันจาก PDF โดยเอเจนต์, เก็บที่ `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/birads-ch68.md`):** ตาราง 68.2 หน้า **828** (ACR 5th ed.): 0 ไม่ครบ ต้องตรวจเพิ่ม; 1–2 ปกติ/benign; 3 probably benign <2% follow 6 เดือน; **4 suspicious → biopsy** (4a 2–10%, 4b 10–50%, 4c 50–95%); 5 >95% biopsy; 6 มะเร็งพิสูจน์แล้ว; หน้า 826: ใช้กับ mammography, US, MRI. **บทไม่ได้จัดหมวด BI-RADS ให้ fibroadenoma หรือโรคอื่นใดเลย** → การจัด 4A ของเคสนี้ (และหมวดของเคส 12–14) = การตัดสินของเจ้าของ บันทึกใน notes; อ้างหน้า 828 เฉพาะความหมาย/การจัดการของหมวด
- แผนแก้ fibroadenoma (หลัง Task 11c): ผล od_us เพิ่ม "BI-RADS 4A — หมวด 4 ต้องเจาะชิ้นเนื้อ"; เพิ่ม summary point BI-RADS 4 → biopsy (p828); ผู้ตรวจ PDF → เจ้าของอนุมัติซ้ำ

## รอบที่ 51 (2026-11-01) — Task 11c (เกมจริง: การ์ดคำชี้แจง + เลขหน้าเฉพาะหน้าสรุป) ผู้ทำเสร็จ
- commit **93622ac** `feat: rules screen before every case; page refs only on summary (owner 2026-11-01)`: `src/ui/rulesScreen.ts` ใหม่ ขึ้นก่อนทุกเคส (จากรายการเคส + เล่นซ้ำ) ตัวเลขดึงจาก tuning/action_budget; ห้อง 3D สร้างหลังกด "เข้าใจแล้ว เริ่มเคส"; เลขหน้าเอาออกจากบอลลูน/ผลตรวจ/แผงประวัติ คงในหน้าสรุป; สเปค §19 ใหม่; ภาพ `production/qa/evidence/rules-{1280,390}-{chromium,webkit}.png`
- ผู้ทำเพิ่มปุ่ม "กลับ" ในหน้าคำชี้แจง (ไม่ได้สั่ง) — ให้ผู้ตรวจพิจารณา; หลังซักประวัติ บรรทัดผลว่าง (คำตอบอยู่ในบอลลูน)
- npm test 209 ผ่าน (รายงานผู้ทำ); **กำลังรัน:** `npm run e2e` เต็มชุดโดย Claude (log `/private/tmp/claude-501/-Users-chagkrit/79d6ec13-e08a-47af-9a5e-2beeab48a231/scratchpad/e2e-93622ac.log`) + ผู้ตรวจ (sonnet) อ่าน diff `.superpowers/sdd/.../review-f685ace..93622ac.diff`
- ถัดไป: หลังผ่าน → แก้ BI-RADS ใน fibroadenoma (รอบที่ 50 ต่อ)
- **Task 11c เสร็จ (ยืนยัน):** ผู้ตรวจ Approved ไม่มี Critical/Important (ปุ่ม "กลับ" คงไว้ — ไม่รั่ว); Claude รัน `npm run e2e` เต็มชุดบน 93622ac: **46 ผ่าน / 16 ข้าม / 0 ล้ม**; ข้อเล็ก: แถบผลว่างหลังซักประวัติ → แก้ในรอบ BI-RADS
- **กำลังเริ่ม:** เอเจนต์ผู้แก้เนื้อหา: BI-RADS 4A ในผล od_us ของ fibroadenoma + summary point BI-RADS 4 → biopsy (p828) + notes (4A = การตัดสินเจ้าของ) + แก้แถบผลว่าง → ผู้ตรวจ PDF → เจ้าของอนุมัติซ้ำ

## รอบที่ 52 (2026-11-01) — BI-RADS ใน fibroadenoma (รออนุมัติซ้ำ)
- commits **54e2572** `content: fibroadenoma BI-RADS 4A (owner 2026-11-01, pending re-approval)` + **fa3af95** `fix: hide empty result bar after history questions`; npm test 210, tsc/build/check:dist ผ่าน, e2e realCase+caseScreen 21 ผ่าน/17 ข้าม
- od_us: "…ขนาดประมาณ 2 ซม. — BI-RADS 4A (สงสัยเล็กน้อย) แนะนำให้เจาะชิ้นเนื้อ" (p835); od_cnb: "ผลชิ้นเนื้อจากก้อน BI-RADS 4A เข้าได้กับ fibroadenoma ไม่พบมะเร็ง" (p829); summary ข้อ 4 ใหม่ (รวม 8 ข้อ) p828 ตาราง 68.2; notes §9 = 4A เป็นการตัดสินเจ้าของ + กฎเคส 12–14 ต้องมี BI-RADS ทุกผล imaging
- **กำลังรัน:** ผู้ตรวจ PDF ตรวจซ้ำ #2 → ต่อท้าย `fibroadenoma-verification-rev2.md`; จากนั้น **เจ้าของอนุมัติซ้ำ** `docs/review/fibroadenoma.md` (blocker) — ระหว่างนี้เคสในเกมจริงมี BI-RADS แล้ว (แก้ใน public ตรง ๆ; ถ้าเจ้าของไม่อนุมัติให้ revert 54e2572)
- ผู้ตรวจ PDF #2: ไม่มีข้อต้องแก้; แนะนำ quote สั้นลง + ให้หน้าสรุปบอกว่า 4A เป็นการจัดของรังสีแพทย์ในเคสนี้
- **เจ้าของตอบ (ปุ่ม, 2026-11-01): "อนุมัติ"** ฉบับ BI-RADS 4A + เลือก **"เพิ่มคำอธิบาย"** ในหน้าสรุป → เอเจนต์กำลังแก้ summary ข้อ 4 (4A = การประเมินของรังสีแพทย์ในเคสนี้, BI-RADS เป็นการประเมินรอยโรคแต่ละก้อน ไม่ใช่หมวดตายตัวของโรค) + quote ใหม่ "Suspicious abnormality; 4a (2%—10% malignant) … Perform biopsy" → commit `content: fibroadenoma BI-RADS summary clarification (owner-approved 2026-11-01)`

## รอบที่ 53 (2026-11-01) — fibroadenoma BI-RADS เสร็จ (เจ้าของอนุมัติแล้ว) + ลิงก์ทดลอง v7
- commit **a0c191f** summary ข้อ 4 (p828): "ผิดปกติที่น่าสงสัย", ในเคสนี้รังสีแพทย์จัด 4A จึงต้องเจาะชิ้นเนื้อ, BI-RADS = การประเมินรอยโรคแต่ละก้อน ไม่ใช่หมวดตายตัวของโรค; quote "Suspicious abnormality; 4a (2%—10% malignant) … Perform biopsy"; notes §9/§9.1; npm test 210, realCase e2e 4/4
- ลิงก์ทดลองเล่น **เวอร์ชัน 7** (BI-RADS 4A) ที่ URL เดิม — **ตอนนี้เจ้าของแชร์เป็น "Anyone with the link"** (อัปเดตเห็นทันที) — ระวัง: เผยแพร่เฉพาะเนื้อหาที่เจ้าของอนุมัติแล้ว
- HEAD ก่อน commit นี้ = a0c191f; Task 11 (+11c, 11d) เสร็จทั้งหมด

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 53 — แทนรอบ 50)
1. **Task 12 abscess/mastitis** (Claude): ร่างจาก PDF ตามกฎ: ตัวหลอก not_indicated ทุกขั้นเท่าที่มีหน้ารองรับ (หรือเจ้าของตัดสิน), **ผล imaging ทุกข้อมี BI-RADS (หมวด = การตัดสินเจ้าของ; ความหมายอ้าง p828)**, scene_cue ทุกตัวเลือก, ไม่มีเลขหน้าในหน้าเล่น (UI จัดการแล้ว) → ผู้ตรวจ PDF → เจ้าของยืนยันเฉลย/หมวด BI-RADS
2. Task 13 papilloma + nipple discharge, Task 14 DCIS (แบบเดียวกัน)
3. final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง; แต่งข้อมูลการแพทย์ที่ไม่มีหน้ารองรับโดยไม่บันทึกว่าเป็นการตัดสินเจ้าของ
- **เจ้าของ:** ลองเล่น v7; อ่าน `docs/deploy.md`; สิทธิ์ใช้ textbook (PDF "For personal use only" — ลิงก์ทดลองแชร์สาธารณะแล้ว ควรตรวจ); อุปกรณ์นักศึกษา
- **คำถามค้างเจ้าของ:** เริ่ม Task 12 เลยไหม
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 54 (2026-11-01) — เจ้าของสั่ง "เริ่ม Task 12"; ร่างเคส abscess/mastitis กำลังรัน
- เอเจนต์ผู้ร่างเนื้อหา (opus) อ่าน PDF ร่าง `docs/drafts/cases/abscess_mastitis.json` + `abscess_mastitis.notes.md` + เอกสารตรวจ draft; brief: `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-12-content-brief.md`; รายงานจะอยู่ `task-12-report.md` โฟลเดอร์เดียวกัน; BASE 35583c1
- กฎที่ใส่ใน brief: ตัวหลอก not_indicated ทุกขั้นเท่าที่มีหน้ารองรับ; **ทุกผล imaging มี BI-RADS (หมวด = เจ้าของตัดสิน, ความหมาย p828)**; scene_cue ทุกข้อ; เต้านมขวา; delay_outcomes เฉพาะที่บทระบุ; งบ = จำเป็น + 3–4
- ถัดไป: ผู้ตรวจ PDF อิสระ → ถามเจ้าของ (เฉลย/BI-RADS/ตัวหลอก) → อนุมัติ → ย้ายเข้า public + e2e
- ถ้า session ตัด: ดู `git log` หลัง 35583c1 หา commit `content: abscess_mastitis draft` ถ้าไม่มีให้ dispatch ใหม่จาก brief
- **เจ้าของสั่ง (2026-11-01, แนบภาพลิงก์ทดลอง):** "ปรับ tab เลือกคำถามมาไว้ฝั่งขวา เพื่อจะได้เห็นผู้ป่วยทั้งตัว" → ลิงก์ทดลอง **เวอร์ชัน 8**: จอกว้าง ≥900px เมนู (บอลลูน ผล แท็บ ตัวเลือก) เป็นแผงขวา กว้าง min(440px, 38vw) ตัวเลือกเรียงแนวตั้ง; กล้องเลื่อน view offset ให้ผู้ป่วยอยู่กลางพื้นที่ซ้าย เห็นทั้งตัว; จอมือถือ (<900px) คงแบบเดิม (ล่าง) — ตรวจ headless 1440×900 + 390×844 ไม่มี error; ภาพ `$ROOT/prototypes/playtest/v8-menu-right-1440.png`; template ใน `prototypes/playtest/` อัปเดตแล้ว
- **ค้าง (Claude):** ทำแผงขวาแบบเดียวกันใน **เกมจริง** (`src/ui/caseScreen.ts`/`styles.css` + กล้อง/hand placement ใน `src/scene/examRoom.ts` ให้ผู้ป่วยอยู่กลางพื้นที่ซ้าย) + e2e 1280×800/16:10/4:3 + 390×844 ไม่เปลี่ยน — dispatch หลังร่าง Task 12 เสร็จ (กันชนกัน) หรือคู่ขนานได้เพราะไฟล์ไม่ทับกัน

## รอบที่ 55 (2026-11-01) — ร่าง abscess/mastitis เสร็จ (commit 80fac81) + กำลังตรวจ/ทำแผงขวาเกมจริง
- ร่าง: `docs/drafts/cases/abscess_mastitis.json` (24 ตัวเลือก, lactational mastitis + abscess เต้านมขวา, หน้าหลัก 835, งบ 12: ทางถูกเหลือ 3) + `abscess_mastitis.notes.md` (§9 คำถามเจ้าของ Q1–Q10) + `docs/review/abscess_mastitis.md`; npm test 210, tsc ผ่าน
- ตัวเลือก (required/acceptable/not_indicated): ประวัติ 2/3/0 (ไม่มีตัวหลอก — inflammatory cancer เป็น differential จึงซักอาการแพร่กระจายได้), ตรวจ 3/1/1, สั่งตรวจ 2/1/2, วินิจฉัย 1/0/4, รักษา 1/0/3
- BI-RADS เสนอ: US = **BI-RADS 3** (follow up ระยะสั้น; การเจาะดูดทำเพื่อรักษา abscess p835) ทางเลือก 2 หรือ 4A (ถ้า 4A ต้องเพิ่ม CNB) — เจ้าของตัดสิน
- **กำลังรัน (2 เอเจนต์):** (1) ผู้ตรวจ PDF อิสระ (opus, อ่านอย่างเดียว) → `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/abscess-verification.md` (2) ผู้ทำแผงตัวเลือกขวาในเกมจริง (sonnet) → commit `feat: right-side option panel on wide screens`, รายงาน `task-11e-report.md`
- **คำถามเจ้าของ (จะถามพร้อมผลตรวจ PDF):** BI-RADS 3/2/4A; ชื่อยา/"ให้นมต่อ" เกินบท; ผลเพาะเชื้อ S. aureus (บทไม่ได้บอกให้ส่ง); ตัวหลอก prolactin/galactocele/IGM; vital signs required; peau d'orange ในผลตรวจ; mammography; delay_outcomes ว่าง

## รอบที่ 56 (2026-11-01) — ผลตรวจ PDF เคส abscess + เจ้าของตัดสิน 8 ข้อ + แผงขวาเกมจริง
- **ผู้ตรวจ PDF (abscess):** 37 แถว: SUPPORTED 31, TAG_QUESTIONABLE 3, UNSUPPORTED 1 (dx_igm เหตุผล "ให้นม+ไข้ตัด IGM" ไม่มีในบท), OWNER_RULING_UNFLAGGED 2 — รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/abscess-verification.md`
- **เจ้าของตอบ (ปุ่ม):** คงผลเพาะเชื้อ S. aureus; US = **BI-RADS 2**; vital signs = **required**; การรักษาเพิ่ม **"ให้นมต่อได้"**; prolactin/galactocele/IGM = ตัวหลอกหัก XP ได้ทั้งสาม; **ไม่ใส่** peau d'orange; **เพิ่ม mammography เป็นตัวหลอกหัก XP**; ผลของความล่าช้า = **"ใส่ผลที่คุณกำหนด"** แต่ยังไม่ได้ให้ข้อความ → **ถามเจ้าของ**
- **กำลังรัน:** (1) เอเจนต์ผู้ร่างแก้ abscess rev 2 → commit `content: abscess_mastitis rev 2 (verifier fixes + owner rulings)` (2) ผู้ตรวจโค้ดแผงขวา (commit **cf4daf5** `feat: right-side option panel on wide screens`; npm test 213; ผู้ทำรายงานว่าเท้า/เข่าหลุดล่างจอ เห็นหัวถึงตัก) (3) Claude รัน e2e เต็มชุดบน cf4daf5 → log `/private/tmp/claude-501/-Users-chagkrit/79d6ec13-e08a-47af-9a5e-2beeab48a231/scratchpad/e2e-cf4daf5.log`
- Claude ถอดรายงาน SDD ที่ผู้ทำ force-add ออกจาก git (commit "chore: untrack SDD report")
- **เจ้าของตอบ:** ผลของความล่าช้า abscess = "หนองลุกลามเป็นฝีหลายช่อง ต้องผ่าตัดระบาย" (การตัดสินเจ้าของ ไม่ได้อ้าง textbook) — ส่งให้เอเจนต์ผู้ร่างใส่ใน rev 2 แล้ว; คำถามนี้ปิด
- **เจ้าของสั่ง (2026-11-01):** ชื่อเคส fibroadenoma "ก้อนที่เต้านมขวาของนักศึกษาสาว" → **"ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี"** — ทำหลัง e2e ชุดปัจจุบันจบ (แก้ public/data/cases/fibroadenoma.json title_th + review + เทสต์ที่อ้างชื่อ + ลิงก์ทดลอง)

## รอบที่ 57 (2026-11-01) — abscess rev 2 + แก้แผงขวา/ชื่อเคส
- **abscess rev 2:** commit **f07ed67** — แก้ 4 ข้อของผู้ตรวจ PDF + การตัดสินเจ้าของ 10 ข้อ + delay_outcomes (ข้อความเจ้าของ, source_page 835 เพราะ schema บังคับ; notes ระบุว่าไม่ใช่ข้อความ textbook); od_us = BI-RADS 2 (summary ข้อ 7 อ้าง p828 "Benign finding (0% chance of malignancy) … Annual screening"); od_mammo ใหม่ not_indicated (เจ้าของ); 25 ตัวเลือก (required 9, acceptable 5); not_indicated: ประวัติ 0/ตรวจ 1/สั่งตรวจ 3/วินิจฉัย 3+1/รักษา 3 (รวมวินิจฉัย 4); งบ 12 (ทางถูกเหลือ 3); tsc ผ่าน, npm test มี timeout 1 ครั้ง (เครื่องโหลดหนักจากหลายเอเจนต์ — ผ่านเมื่อรันซ้ำ)
- **ค้างก่อนส่งเจ้าของอนุมัติ abscess:** ผู้ตรวจ PDF ตรวจซ้ำเฉพาะส่วนแก้ (ยังไม่ได้สั่ง) — คำถาม Q2 ตัวหลอกขั้นประวัติ: เจ้าของรับได้แล้วว่าไม่มี (รอบ 45) → ปิด
- **e2e เต็มชุดบน cf4daf5 ยกเลิก** (ช้ามากเพราะหลายเอเจนต์รันพร้อมกัน); เห็น 2 เทสต์ caseScreen chromium ล้ม (log panel @กว้าง, bubble evidence 1024×768) — ส่งให้ผู้ทำตรวจ
- **กำลังรัน:** fix round 1 แผงขวา (ผู้ทำเดิม): ขยายกล้องให้เห็น**ทั้งตัวถึงเท้า**ในโหมดจอกว้าง (ruling ตามคำเจ้าของ), เทสต์จุดเข่า/เท้า, ภาพหลักฐานเก่า, 2 เทสต์ที่ล้ม, ข้อเล็ก + **เปลี่ยนชื่อเคส fibroadenoma** เป็น "ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี" (commit แยก) แล้วรัน e2e เต็มชุด
- abscess: ผู้ตรวจ PDF ตรวจซ้ำ f07ed67: 10/11 SUPPORTED, แก้ 1 (od_mammo คำว่า US "คือ" → "ช่วยบอก...ได้" ตาม p835 "can assist") → commit **22a9e2e** + notes §3 ปรับให้ตรง §0; data tests 31 ผ่าน, tsc ผ่าน; Q2 (ตัวหลอกขั้นประวัติ) ถือว่าปิดตามที่เจ้าของรับได้แล้ว (รอบ 45)
- **ส่ง `docs/review/abscess_mastitis.md` + `docs/drafts/cases/abscess_mastitis.notes.md` ให้เจ้าของอนุมัติ (blocker)**
- **เจ้าของตอบ (ปุ่ม, 2026-11-01): "อนุมัติ"** เคส abscess_mastitis (HEAD 22a9e2e) → ย้ายเข้า public + index.json `["fibroadenoma","abscess_mastitis"]` + e2e — **รอให้เอเจนต์แก้แผงขวา/ชื่อเคสจบก่อน** (ใช้ realCase.spec/e2e ร่วมกัน)

## รอบที่ 58 (2026-11-01) — แผงขวาเห็นทั้งตัว + ชื่อเคสใหม่ เสร็จ; กำลังย้าย abscess เข้าเกม
- commits **abc977a** (จอกว้างจัดกล้องให้เห็นผู้ป่วย **ศีรษะถึงเท้า** ในพื้นที่ซ้าย; CSS var `--cs-panel-w` จาก `src/scene/viewInset.ts`; e2e ตรวจจุดศีรษะ/ตัก/เข่า/เท้า + resize 1280→800→1280; ภาพหลักฐานจอกว้างสร้างใหม่) + **f957097** ชื่อ fibroadenoma = "ก้อนที่เต้านมขวาของผู้ป่วยหญิง 22 ปี"
- รายงานผู้ทำ: npm test 213, tsc/build/check:dist ผ่าน, **e2e เต็มชุด 57 ผ่าน/17 ข้าม/0 ล้ม** (2 เทสต์ที่ล้มก่อนหน้า = ผลจากเครื่องโหลดหนัก ไม่พบซ้ำ)
- **กำลังรัน:** (1) ผู้ตรวจซ้ำ (sonnet) เฉพาะ abc977a+f957097 (2) ผู้ย้ายเคส abscess → `public/data/cases/abscess_mastitis.json`, index.json 2 เคส, e2e เคสจริง, รายงาน `task-12b-report.md`
- ลิงก์ทดลอง (artifact) ยังเป็น v8 (fibroadenoma เคสเดียว ชื่อเดิม) — อัปเดตหลังย้าย abscess เสร็จ (ต้องทำ template ให้เลือกได้หลายเคส)
- ผู้ตรวจซ้ำแผงขวา: แก้ครบ 6 ข้อ ไม่มีปัญหาใหม่ → **Task 11e เสร็จ**

## รอบที่ 59 (2026-11-01) — Task 12 เสร็จ: abscess_mastitis อยู่ในเกมจริง + ลิงก์ทดลอง v9 สองเคส
- commits **186e308** `content: abscess_mastitis case (owner-approved)` + **fa58102** (e2e `tests/e2e/realCaseAbscess.spec.ts` + unit); index.json = `["fibroadenoma","abscess_mastitis"]`; npm test **214**, **e2e เต็มชุด 61 ผ่าน/17 ข้าม/0 ล้ม** (รายงานผู้ทำ); ภาพ `production/qa/evidence/abscess-*.png` (22 ภาพ)
- e2e ครอบ: รายการ 2 เคส, คำชี้แจงงบ 12, ทางถูก +100, od_mammo −20 พร้อมเหตุผลและหน้า 835 ในหน้าสรุป, หมดงบ → ข้อความล่าช้าของเจ้าของ, ไม่มี "หน้า N" ระหว่างเล่น, 390×844 ไม่ทับ
- **ลิงก์ทดลองเล่น v9** (URL เดิม, แชร์แบบ "Anyone with the link"): หน้าแรกเลือกเคสได้ 2 เคส + ปุ่ม "เลือกเคสอื่น" ในหน้าสรุป + ผลของความล่าช้าดึงจาก delay_outcomes ของเคส (ทดสอบ headless: abscess ล่าช้าแสดงข้อความเจ้าของ, ไม่มี JS error); `prototypes/playtest/build_artifact.py` อ่านทุกเคสจาก index.json; ภาพ `prototypes/playtest/v9-case-pick-1440.png`
- หมายเหตุ: ชื่อเคส abscess ปัจจุบัน = "เต้านมขวาปวด บวม แดง" (ผู้ร่างตั้ง; เจ้าของอนุมัติทั้งเคสแล้ว)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 59 — แทนรอบ 53)
1. **Task 13 papilloma + nipple discharge** (Claude): ร่างจาก PDF ตามกฎเดียวกับ abscess (ตัวหลอกมีหน้ารองรับ, BI-RADS ทุกผล imaging = เจ้าของตัดสิน, scene_cue, เต้านมขวา, delay_outcomes เฉพาะที่บทระบุหรือเจ้าของกำหนด) → ผู้ตรวจ PDF → ถามเจ้าของ → อนุมัติ → ย้ายเข้าเกม — **รันเอเจนต์ที่ใช้ e2e ทีละตัว** (เครื่องช้าจนเทสต์ล้มเมื่อรันพร้อมกัน)
2. Task 14 DCIS
3. final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **เจ้าของ:** ลองเล่น v9 ทั้ง 2 เคส; `docs/deploy.md`; สิทธิ์ textbook (ลิงก์แชร์สาธารณะแล้ว); อุปกรณ์นักศึกษา
- **คำถามค้างเจ้าของ:** เริ่ม Task 13 เลยไหม
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 60 (2026-11-01) — มือถือ: เมนูล่างบังผู้ป่วย (เจ้าของเปิดบน iPhone)
- **เจ้าของ:** "คำถามอยู่ด้านล่าง บังผู้ป่วยตอนเปิดผ่านไอโฟน"
- **ลิงก์ทดลอง v10:** จอ <900px: (1) เมนูล่างสูงไม่เกิน 46vh เลื่อนภายใน (ตัวเลือก ≤22vh) (2) กล้องจัดผู้ป่วยไว้ในพื้นที่ว่างเหนือเมนู (view offset แนวตั้ง + ขยาย FOV ตามความสูงเมนู, ResizeObserver) — เห็นทั้งตัวเล็กลง (3) ปุ่ม "▼ ซ่อนเมนู ดูผู้ป่วย" / "▲ แสดงเมนูคำถาม" พับเมนู เห็นผู้ป่วยเต็มจอ; ทดสอบ WebKit 390×844 isMobile: ไม่มี error; ภาพ `prototypes/playtest/v10-phone-open.png`, `v10-phone-collapsed.png`
- **ค้าง (Claude):** ทำแบบเดียวกันในเกมจริง (`src/ui/caseScreen.ts`, `styles.css`, `src/scene/examRoom.ts` setViewInset แนวล่าง) + e2e 390×844 Chromium+WebKit — ถัดไป ก่อน Task 13
- **เกมจริงมือถือ:** commit **bac2b41** (npm test 223, e2e 67/17 ข้าม/0 ล้ม); ผู้ตรวจ: พับเมนูแล้วบอลลูน/ผลหายด้วย (ผู้เล่นพลาดคำตอบได้) + iOS `vh` ใหญ่เกิน + ไม่มี safe-area → **ruling: พับเมนูซ่อนเฉพาะแท็บและตัวเลือก บอลลูน/ผลยังแสดง** + dvh + safe-area + ปุ่มพับติดบน (sticky) สูง ≥40px — กำลังแก้ (fix round 1)
- **ลิงก์ทดลอง v11:** ทำแบบเดียวกันแล้ว (พับแล้วยังเห็นคำตอบผู้ป่วย; dvh; ปุ่มใหญ่ขึ้น sticky); template ใน prototypes อัปเดต

## รอบที่ 61 (2026-11-01) — มือถือในเกมจริงเสร็จ (Task 11f)
- commits **bac2b41** + **197bac8**: จอ <900px กล้องจัดผู้ป่วยเหนือเมนู, ปุ่มพับเมนู (ซ่อนเฉพาะแท็บ+ตัวเลือก บอลลูน/ผลยังแสดง), dvh, safe-area + `viewport-fit=cover`, ปุ่ม sticky ≥40px; npm test **225**, e2e เต็มชุด **67 ผ่าน/17 ข้าม/0 ล้ม**; ผู้ตรวจซ้ำ: แก้ครบ ไม่มีปัญหาใหม่; ข้อเล็กค้าง: ลำดับ CSS ทำให้เพดานตัวเลือกยังใช้ vh (ไม่ใช่ dvh)
- **ยังไม่ยืนยัน:** การแสดงผลบน iPhone จริง (ทดสอบด้วย WebKit จำลองเท่านั้น)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 61 — แทนรอบ 59)
1. **เจ้าของ:** ลองลิงก์ v11 บน iPhone จริง ทั้ง 2 เคส (เปิดเมนู/พับเมนู) แล้วบอกผล
2. **Task 13 papilloma + nipple discharge** (Claude, รอเจ้าของสั่ง): ร่างจาก PDF → ผู้ตรวจ PDF → ถามเจ้าของ (เฉลย/BI-RADS/ตัวหลอก) → อนุมัติ → ย้ายเข้าเกม; รันเอเจนต์ที่ใช้ e2e ทีละตัว
3. Task 14 DCIS → final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **คำถามค้างเจ้าของ:** เริ่ม Task 13 เลยไหม; ผลลอง iPhone; ชื่อเคส abscess "เต้านมขวาปวด บวม แดง" โอเคไหม
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 62 (2026-11-01) — รังสีแพทย์ตรวจเคส abscess: ตัดข้อความ BI-RADS + "อัลตราซาวนด์นำทาง" ออกจากผลรังสีแพทย์ / iPhone ยังโดนเมนูบัง (ยังไม่ยืนยันสาเหตุ)
- **เจ้าของสั่ง:** (1) iPhone ผู้ป่วยโดนเมนูบัง (2) ส่งรังสีแพทย์ตรวจแล้ว: ตัดส่วน "ใช้อัลตราซาวนด์นำทางการเจาะดูดหนองได้" ออกจากผลของรังสีแพทย์ → ให้เป็นตัวเลือกแยก "ใช้อัลตราซาวนด์นำทางการเจาะดูดหนอง" (3) ตัดข้อความ BI-RADS 2 ออกทั้งหมด
- **ทำแล้ว (ยืนยันแล้ว)** ไฟล์ `public/data/cases/abscess_mastitis.json` (ยังไม่ commit): ตัดจาก `od_us` ทั้งประโยค "ใช้อัลตราซาวนด์นำทาง… BI-RADS 2 … ไม่ได้ทำเพราะหมวด BI-RADS"; ตัดประโยคเดียวกันเรื่องนำทางจาก `od_mammo`; ลบรายการความรู้ BI-RADS (หน้า 828) ทั้งรายการ; `grep BI-RADS` = 0; JSON parse ได้; `npm test` 225 ผ่าน; e2e `realCaseAbscess` 4 ผ่าน (chromium+webkit)
- ตัวเลือกเจาะดูด `od_aspiration` ("เจาะดูดหนองด้วยเข็ม นำทางด้วยอัลตราซาวนด์") **มีอยู่แล้วเป็นตัวเลือกแยก** (required, หน้า 835) — ยังไม่ได้เปลี่ยนชื่อ ถามเจ้าของว่าต้องการถ้อยคำอย่างไร
- **ยังไม่ทำ/ต้องถามเจ้าของ:** รายการความรู้ข้อ "อัลตราซาวนด์ช่วยบอกลักษณะฝีและใช้นำทางการเจาะดูดหนอง" (หน้า 835, คำพูดจากตำรา) ยังอยู่ในไฟล์ — ตัดด้วยไหม; ยังไม่ได้ build ลิงก์ทดลองใหม่ (ลิงก์ v11 ยังเป็นเนื้อหาเดิมที่มี BI-RADS 2)
- **ข้อสังเกต:** กฎเดิมของเจ้าของ "ทุกผล imaging ต้องมี BI-RADS" ถูกยกเว้นเฉพาะเคส abscess ตามคำสั่งรอบนี้ — fibroadenoma ยังคง BI-RADS ไว้ (ไม่ได้แตะ)
- **iPhone โดนเมนูบัง:** ทดสอบจำลอง Chromium 390×844, 375×667, 844×390, 932×430 ไม่เห็นเมนูบังหัว/ตัวผู้ป่วยตอนเมนูเปิด (ที่ 844×390 แนวนอนเมนูบังขาผู้ป่วย; ที่ 375×667 บอลลูนทับผมเล็กน้อย) — **ยังไม่ทราบสาเหตุที่เจ้าของเจอ** (อาจเปิดลิงก์เก่า v9/v10, หรือแท็บที่ตัวเลือกยาว, หรืออุปกรณ์จริงต่างจากตัวจำลอง) ต้องขอภาพหน้าจอ/ลิงก์/ท่าจอ

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 62 — แทนรอบ 61)
1. **เจ้าของ:** ส่งภาพหน้าจอ iPhone ที่ผู้ป่วยโดนบัง + บอกว่าเปิดลิงก์เวอร์ชันไหน/แนวตั้งหรือนอน/ขั้นไหน (Claude แก้ต่อไม่ได้ถ้าไม่ทราบ)
2. **เจ้าของตอบ:** ตัดรายการความรู้ "อัลตราซาวนด์ช่วย…นำทางเจาะดูด" ด้วยไหม; ต้องการชื่อตัวเลือก `od_aspiration` แบบไหน
3. **Claude:** หลังเจ้าของตอบ → commit เนื้อหา abscess + build ลิงก์ทดลอง v12 (ต้องรอเจ้าของสั่งให้ปล่อยลิงก์) → Task 13 papilloma
- **ห้าม:** deploy/push จนเจ้าของสั่ง; ยังไม่ได้ commit การแก้รอบนี้
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 63 (2026-11-01) — เจ้าของตอบ + ส่งภาพ iPhone: แก้ปุ่มประวัติทับหัวผู้ป่วย + เพิ่มกติกา "ทำผิดลำดับหัก XP"
- **เจ้าของตอบ:** `od_aspiration` ใช้ชื่อเดิม (ไม่เปลี่ยน); ภาพ iPhone (เปิดในแอป claude.ai, จอแคบ ~308px) แสดงปุ่ม "ประวัติบทสนทนา" ทับหัวผู้ป่วย; **ขอเพิ่มลำดับขั้นที่ถูกต้อง เช่น เลือกเจาะดูดก่อนทำ US → หัก XP**
- **แก้ iPhone (ยืนยันในตัวจำลอง Chromium 308×560 — ภาพ `production/qa/evidence/phone-logbtn-308x560.png`; ยังไม่ยืนยันบนเครื่องจริง):** `src/ui/styles.css` จอ <900px ย้ายปุ่มประวัติไปมุมซ้ายล่างเหนือเมนู (ระดับเดียวกับปุ่มพับเมนู); `src/ui/caseScreen.ts` `syncInset` ตั้ง `--cs-bottom-h` ตลอด. เทสต์ `realCase.spec.ts`/`realCaseAbscess.spec.ts` เพิ่มรอ 2 เฟรมก่อนตรวจเลย์เอาต์ (ตัวสังเกตความสูงเมนูใช้ 1–2 เฟรม)
- **กติกาลำดับขั้น (ใหม่):** ฟิลด์ตัวเลือกใหม่ `requires_before: [option ids]` (ไม่บังคับ) — เลือกก่อนขั้นที่ต้องมาก่อน = เสีย `xp_penalty_out_of_order` (ค่าเริ่ม **20 XP** ใน `src/rules/tuning.ts` + `public/data/tuning.json`) + นับเป็นความล่าช้า + ข้อความ "ลำดับขั้นตอนไม่ถูกต้อง: ต้องทำ … ก่อน แล้วจึงทำ …" นำหน้าผล + เหตุผล "ทำผิดลำดับ: …" ในหน้าสรุป; ตัวเลือก not_indicated ยังหักตามเดิม (ไม่หักซ้ำ). loader ตรวจ id ที่อ้างต้องมีจริง/ไม่อ้างตัวเอง. ใช้จริงที่เดียว: `od_aspiration` requires_before `["od_us"]` (ไฟล์ `public/data/cases/abscess_mastitis.json`). การ์ดกติกาเพิ่มข้อความใน rule ข้อ 28 (ยังมี 6 ข้อ)
- **เทสต์:** `npm test` 227 ผ่าน (เพิ่ม session + loader + tuning); e2e เฉพาะ realCase + realCaseAbscess 8 ผ่าน (รอบ 4 ของ abscess ครอบกรณีเจาะก่อน US = −20 + เหตุผล); **e2e เต็มชุดกำลังรัน** ผลที่ `/private/tmp/claude-501/-Users-chagkrit/20fb9e46-93c6-4972-8606-cb2e8e33ca1d/scratchpad/e2e-full.log` (ชั่วคราว — สร้างใหม่ด้วย `npx playwright test`)
- **ยังไม่ commit** การแก้รอบ 62–63 ทั้งหมด; **ยังไม่ build ลิงก์ทดลอง v12** (ลิงก์ v11 ยังมี BI-RADS 2 + ปุ่มประวัติทับหัว)
- **ข้อสันนิษฐาน/ต้องถามเจ้าของ:** ค่าปรับ 20 XP (เท่าไม่เหมาะสม) ตกลงไหม; ขั้นอื่นที่ต้องมีลำดับ (เช่น ตรวจร่างกายก่อนสั่งตรวจ, วินิจฉัยก่อนรักษา) จะเพิ่มด้วยไหม — fibroadenoma (CNB หลัง US?) ยังไม่ได้ใส่; รายการความรู้ "อัลตราซาวนด์ช่วย…นำทาง" (หน้า 835) ยังอยู่ — ตัดไหม

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 63 — แทนรอบ 62)
1. **Claude:** ตรวจผล e2e เต็มชุด → ถ้าผ่าน commit (รอเจ้าของสั่ง commit) → build ลิงก์ v12 (รอเจ้าของสั่งปล่อย)
2. **เจ้าของ:** ลอง v12 บน iPhone จริง (ปุ่มประวัติ + ผลรังสีแพทย์ไม่มี BI-RADS + เจาะก่อน US หัก XP); ตอบ 3 คำถามข้างบน
3. Task 13 papilloma → Task 14 DCIS → final review → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง

## รอบที่ 64 (2026-11-01) — ปรับมือแพทย์ไม่ให้เหมือนยื่นแขนสองข้าง (ผีจีน) + ผล e2e เต็มชุดรอบ 63
- **เจ้าของสั่ง:** "ปรับมือแพทย์ ไม่ให้เหมือนยื่นมือสองข้างแบบผีจีน"
- **แก้ (ยืนยันด้วยภาพจำลอง Chromium; ยังไม่ยืนยันบนเครื่องจริง):** `src/scene/examRoom.ts` FRAMING.handLandscape `{x:0.46→0.62, y:-0.56→-0.86}`, handPortrait `{x:0.36→0.5, y:-0.56→-0.86}` — มือตอนพักอยู่ชิดมุมล่างซ้าย/ขวา แขนเสื้อหนาไม่ยื่นเข้ากลางจอ; การเอื้อมมือตอนตรวจ/คลำใช้ตำแหน่งพักเป็นจุดเริ่มเดิม (เทสต์ผ่าน) ภาพ: `production/qa/evidence/doctor-hands-rest-390x844.png`, `doctor-hands-rest-1280x800.png`; ไฟล์เดิมสำรองที่ scratchpad (ชั่วคราว) — ย้อนกลับได้โดยคืนค่าเดิมข้างบน
- **ผลทดสอบ:** `npm test` 227 ผ่าน; e2e เต็มชุดก่อนแก้มือ 64 ผ่าน/17 ข้าม/3 ล้ม → แก้ `flow.spec.ts` (รอ 2 เฟรม) และอีก 2 ข้อเป็น timeout ตอนเครื่องโหลดหนัก — รันเดี่ยว flow+abscess 6 ผ่าน; หลังแก้มือ examRoom+layoutPhone+layoutRight+caseScreen (chromium) 30 ผ่าน. **ยังไม่ได้รันเต็มชุดซ้ำหลังแก้มือ** (รันทีละกลุ่มเพราะเครื่องช้า)
- **ยังไม่ commit** รอบ 62–64; **ยังไม่ build ลิงก์ v12**
- **คำถามค้าง:** มือแบบใหม่ (โผล่แค่มุมล่าง) ตรงใจไหม หรืออยากเห็นแขนเสื้อสั้น/ท่ามือพักแบบอื่น; ค่าปรับผิดลำดับ 20 XP; ขั้นอื่นที่ต้องมีลำดับ; ตัดรายการความรู้ US นำทาง (หน้า 835) ไหม

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 64 — แทนรอบ 63)
1. **เจ้าของ:** ดูภาพมือใหม่ + ตอบคำถามค้าง → สั่ง commit และปล่อยลิงก์ v12 → ลองบน iPhone จริง
2. **Claude (หลังสั่ง):** รัน e2e เต็มชุดซ้ำ → commit → build v12
3. Task 13 papilloma → Task 14 DCIS → final review → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง

## รอบที่ 65 (2026-11-01) — เจ้าของตอบ: มือ OK; ขอกล้องหมุน 360°; ลำดับขั้นทุกขั้น
- **เจ้าของตอบ:** มือแบบใหม่ "ok แล้ว"; ค่าปรับผิดลำดับ 20 XP **โอเค**; ใส่ลำดับขั้นอื่นด้วย → เลือก **"ทำข้อจำเป็นขั้นก่อนครบก่อน"** (ซักประวัติ→ตรวจร่างกาย→สั่งตรวจ→วินิจฉัย→รักษา; เลือกขั้นถัดไปขณะข้อ required ของขั้นก่อนยังไม่ครบ = −20 XP ไม่เกินครั้งเดียวต่อขั้น; รักษาก่อนเลือกวินิจฉัย = −20); รายการความรู้ US นำทาง (หน้า 835) **เก็บไว้**; กล้อง 360° → เลือก **"หมุนรอบตัวผู้ป่วย"** (ลากหมุนรอบผู้ป่วย + ซูมจำกัด, ซ่อนมือหมอระหว่างหมุน, ปุ่มกลับมุมเดิม, กดตรวจ/คลำแล้วกล้องกลับมุมแพทย์อัตโนมัติ)
- **กำลังทำ (Claude):** กติกาลำดับขั้นใน `src/rules/caseSession.ts` + กล้องหมุนใน `src/scene/examRoom.ts`/`src/ui/caseScreen.ts`
- **เสร็จในเกมจริง (ยังไม่ commit):**
  - กติกาลำดับขั้น `src/rules/caseSession.ts` (`missingStagePrerequisite`): เลือกตัวเลือกในขั้นใดขณะที่ข้อ required ของขั้นก่อนหน้า (history/exam/order) ยังไม่ครบ = −20 + ล่าช้า 1 (ครั้งเดียวต่อขั้น); รักษาก่อนเลือกการวินิจฉัยใด ๆ = −20; not_indicated ไม่หักซ้ำ; เหตุผลลำดับขึ้นก่อนเหตุผล "ข้ามข้อจำเป็น". ตัวเลือก fibroadenoma `od_cnb` ใส่ `requires_before: ["od_us"]` (CNB นำทางด้วย US ต้องทำหลัง US — Claude เพิ่มเองตามหลักเดียวกัน, แจ้งเจ้าของแล้ว). การ์ดกติกาเป็น **7 ข้อ** (ข้อใหม่ = ลำดับขั้น). unit tests ที่เดิมเลือกข้ามลำดับถูกปรับลำดับ/ค่าคาดหวัง (เช่น ข้าม ex_1 แล้ววินิจฉัย+รักษา = −70)
  - กล้องหมุน: `src/scene/orbit.ts` (คณิตศาสตร์ล้วน + unit test `tests/unit/scene/orbit.test.ts`), `src/scene/examRoom.ts` (ลาก/ล้อเมาส์/บีบนิ้ว, จำกัดในกล่องห้อง, ซ่อนมือขณะหมุน, playCue กลับมุมแพทย์, `onOrbitChange`/`resetOrbit`), `src/ui/caseScreen.ts` (คำใบ้ "ลากภาพเพื่อหมุนดูรอบตัวผู้ป่วย" → ปุ่ม "⟲ กลับมุมแพทย์"; ปิดเคสแล้วรีเซ็ตกล้อง), `styles.css`; **แก้ `index.html`** `#ui > *:not(.cs-root)` (เดิม overlay ของหน้าเคสรับ pointer ทั้งจอ ทำให้ลากภาพไม่ได้) + `case-screen-test.html`
  - ผล: unit **232 ผ่าน**; e2e ใหม่ `tests/e2e/orbit.spec.ts` 4 ผ่าน (chromium+webkit, 1280×800 + 390×844); ภาพ `production/qa/evidence/orbit-behind-*.png`, `orbit-back-*.png`
- **ค้าง:** e2e เต็มชุด; port ทั้งหมด (ลำดับขั้น, ปุ่มประวัติ, มือ, กล้องหมุน, ตัด BI-RADS) ไปที่ลิงก์ทดลอง `prototypes/playtest/template-artifact.html` (เป็นโค้ดแยกจากเกมจริง) → build v12 (รอเจ้าของสั่งปล่อย)

## รอบที่ 66 (2026-11-01) — ลิงก์ทดลอง v12 เผยแพร่แล้ว + e2e เต็มชุดผ่าน
- **e2e เต็มชุด (หลังกล้องหมุน+ลำดับขั้น): 71 ผ่าน / 17 ข้าม / 0 ล้ม** (ยืนยันแล้ว); unit 232 ผ่าน
- **ลิงก์ทดลอง v12** ที่ URL เดิม https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5 (แชร์ "Anyone with the link"): port จากเกมจริงลง `prototypes/playtest/template-artifact.html` (โค้ดแยก; สำรอง v11 ชั่วคราวที่ scratchpad `template-artifact.v11.html`) — (1) กล้องหมุนรอบผู้ป่วย 360° ลาก/บีบนิ้ว/ล้อเมาส์ + คำใบ้ + ปุ่ม "⟲ กลับมุมแพทย์" + ซ่อนมือขณะหมุน + กดตัวเลือกแล้วกลับมุมแพทย์ (2) ลำดับขั้น + requires_before (−20, ข้อความ "ลำดับขั้นตอนไม่ถูกต้อง", เหตุผลในหน้าสรุป, การ์ดกติกา 7 ข้อ) (3) มือพักต่ำและชิดมุม (4) ปุ่มประวัติบนมือถืออยู่ซ้ายล่างเหนือเมนู (5) เนื้อหาเคสล่าสุด (ไม่มี BI-RADS 2 ในเคส abscess)
- ตรวจ headless (`/private/tmp/.../scratchpad/v12check.cjs`, ชั่วคราว): Chromium 390×844/308×560/1280×800 + WebKit 390×844/1280×800 — คำใบ้, ปุ่มหมุน/รีเซ็ต, ข้อความผิดลำดับ, ไม่มี BI-RADS 2, ไม่มี JS error (WebKit file:// แสดงไทยเพี้ยนเพราะไม่มี meta charset — บน claude.ai ระบบใส่ให้); **ยังไม่ยืนยันบน iPhone จริง**
- **ยังไม่ commit** การแก้รอบ 62–66 (รอเจ้าของสั่ง)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 66 — แทนรอบ 64)
1. **เจ้าของ:** ลอง v12 บน iPhone (ลากหมุนรอบผู้ป่วย, ปุ่มกลับมุมแพทย์, เจาะดูดก่อน US / สั่งตรวจก่อนตรวจร่างกาย → −20) แล้วบอกผล; สั่ง commit
2. **Claude (หลังสั่ง):** commit รอบ 62–66 (Conventional Commits) → Task 13 papilloma (ใส่ requires_before ตามหัตถการตั้งแต่ร่าง)
3. Task 14 DCIS → final review (opus) → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **คำถามค้าง:** ผลลอง v12; อนุญาต commit ไหม
- ไม่มีเอเจนต์/งานเบื้องหลังที่กำลังรัน

## รอบที่ 67 (2026-11-01) — commit รอบ 62–66 แล้ว + เริ่ม Task 13 papilloma (ร่างกำลังรัน)
- **เจ้าของตอบ (ปุ่ม):** "Commit แล้วเริ่ม Task 13"
- **commit แล้ว (ยืนยัน):** **52e66db** `feat: stage-order penalty and requires_before; drop BI-RADS text from abscess radiology` · **2d6c5cc** `feat: orbit camera around patient, lower doctor hands, phone history button` · **4b1d26a** `chore: playtest v12 template, QA evidence, handoff rounds 62-66` — working tree สะอาด ยกเว้น `prototypes/playtest/fibroadenoma-playtest-artifact.html` (ไฟล์ build ที่สร้างใหม่ได้ ไม่เคย commit — ปล่อย untracked)
- **กำลังรัน:** เอเจนต์ผู้ร่างเนื้อหา (opus) ร่างเคส `papilloma_nipple_discharge` จาก PDF; brief `$ROOT/.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-13-content-brief.md`; ผลที่ `docs/drafts/cases/papilloma_nipple_discharge.json` + `.notes.md` + `docs/review/papilloma_nipple_discharge.md`; รายงาน `task-13-report.md` (โฟลเดอร์ SDD เดียวกัน); BASE 4b1d26a; เอเจนต์ไม่รัน e2e
- **กฎใหม่ใน brief (เพิ่มจาก Task 12):** กติกาลำดับขั้น (required ขั้นต้นใส่เฉพาะที่บทระบุชัด เพราะเป็นตัวกั้นขั้นถัดไป), `requires_before` สำหรับหัตถการ (= การตัดสินเจ้าของ), ผล imaging = ข้อตรวจพบ + BI-RADS เท่านั้น ไม่มีประโยคหัตถการ/นำทาง (ขยายจาก ruling รังสีแพทย์รอบ 62), BI-RADS ทุกผล imaging (abscess = ข้อยกเว้นเฉพาะเคส), scene_cue จากชุดเดิมเท่านั้น, ป้ายตัวเลือกสั้น, จำลองคะแนนด้วย caseSession
- **ถ้า session ตัด:** ดู `git log` หลัง 4b1d26a หา commit `content: papilloma_nipple_discharge draft` ถ้าไม่มีให้ dispatch ใหม่จาก brief

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 67 — แทนรอบ 66)
1. **Claude:** รอผู้ร่างจบ → ผู้ตรวจ PDF อิสระ (opus, ให้แค่ path ไม่ให้ข้อสรุป) → รวบรวมคำถามเจ้าของ (เฉลย, BI-RADS, ตัวหลอก, requires_before, delay_outcomes) ถามด้วยปุ่ม
2. **เจ้าของ:** ตอบคำถามเคส papilloma → อนุมัติ `docs/review/papilloma_nipple_discharge.md` (blocker) → Claude ย้ายเข้า public + index.json + e2e (ทีละเอเจนต์) + ลิงก์ทดลอง v13 (ปล่อยเมื่อเจ้าของสั่ง)
3. **เจ้าของ (ยังค้าง):** ลอง v12 บน iPhone จริง (กล้องหมุน, ปุ่มกลับมุมแพทย์, −20 ผิดลำดับ)
4. Task 14 DCIS → final whole-branch review (opus) → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง; ใส่เคสที่ยังไม่อนุมัติใน `public/data/cases/`

## รอบที่ 68 (2026-11-01) — ร่าง papilloma เสร็จ (commit 187ed5a + 6f6c056); ผู้ตรวจ PDF กำลังรัน
- **ร่าง (รายงานของผู้ร่าง ยังไม่ผ่านผู้ตรวจ PDF):** `docs/drafts/cases/papilloma_nipple_discharge.json` + `.notes.md` + `docs/review/papilloma_nipple_discharge.md`; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-13-report.md`; npm test 232 ผ่าน, tsc ผ่าน (ไม่ได้รัน e2e)
- เคส: หญิง 45 ปี (อายุไม่มีในบท) น้ำเลือดจากหัวนมขวาท่อเดียว ไม่มีก้อน → US พบรอยโรค ~0.8 ซม. ใกล้หัวนม (BI-RADS 4A เสนอ) → CNB นำทาง US = intraductal papilloma ไม่มี atypia → วินิจฉัย papilloma → ผ่าตัดท่อน้ำนมที่เกี่ยวข้องผ่านแผลรอบลานนม (p836); 23 ตัวเลือก, งบ 11 (required 8 + เหลือ 3); required: ประวัติ 1/ตรวจ 3/สั่งตรวจ 2/วินิจฉัย 1/รักษา 1; ตัวหลอก: 0/1/2/4/2; requires_before: od_cnb ← od_us; mammography = acceptable BI-RADS 1
- จำลอง: ทางถูก +100; สั่ง US ก่อนตรวจร่างกายครบ −20; CNB ก่อน US −20 (ทั้งสองกรณีเสีย +100 เพราะ delay 1)
- **คำถามเจ้าของจากผู้ร่าง Q1–Q11** (อยู่ใน notes/report): ข้อมูลผู้ป่วย; BI-RADS US 4A / mammo 1; คำว่า "แนะนำให้เจาะชิ้นเนื้อ" หลัง 4A; mammo acceptable หรือ required (p826); เส้นทาง CNB→ผ่าตัด หรือ imaging ปกติ→ผ่าตัดท่อเพื่อวินิจฉัย (p836); ขั้นประวัติไม่มีตัวหลอก; delay_outcomes ว่าง; ductography (p821); scene_cue ตรวจท่อ = inspect หรือ palpate_breast; ตัวหลอก tx_warm_soaks_abx; งบ 11
- **กำลังรัน:** ผู้ตรวจ PDF อิสระ (opus, อ่านอย่างเดียว ให้แค่ path) → `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/papilloma-verification.md`

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 68 — แทนรอบ 67)
1. **Claude:** รอผู้ตรวจ PDF → แก้ข้อ must-fix (ผ่านผู้ร่าง) → ถามเจ้าของด้วยปุ่ม (รวม Q1–Q11 + ข้อของผู้ตรวจ ไม่เกิน 4 ข้อต่อรอบ)
2. **เจ้าของ:** ตอบคำถาม → อนุมัติ `docs/review/papilloma_nipple_discharge.md` (blocker) → Claude ย้ายเข้า public + index.json + e2e + ลิงก์ v13 (ปล่อยเมื่อสั่ง)
3. **เจ้าของ (ค้าง):** ลอง v12 บน iPhone จริง
4. Task 14 DCIS → final review (opus) → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง; ใส่เคสที่ยังไม่อนุมัติใน `public/data/cases/`

## รอบที่ 69 (2026-11-01) — ผลผู้ตรวจ PDF เคส papilloma: ไม่มีข้อต้องแก้; กำลังถามเจ้าของ
- **ผู้ตรวจ PDF (opus, อิสระ):** 37 แถว: SUPPORTED 36, TAG_QUESTIONABLE 1, UNSUPPORTED 0, OWNER_RULING_UNFLAGGED 0, QUOTE_MISMATCH 0 — **must-fix: ไม่มี**; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/papilloma-verification.md`
- ผู้ตรวจเห็นต่าง: **od_mammo ควรเป็น required** (p826 "diagnostic mammography is indicated"; p836 การให้ความมั่นใจขึ้นกับ mammogram ไม่พบสิ่งน่าสงสัย; ผู้ป่วย 45 ปี) — ถ้าเจ้าของเห็นด้วย งบ → 12; od_us ควรอ้าง p829/p826 แทน p836 (Claude แก้เองได้)
- ข้อแก้ถ้อยคำไม่บังคับ: tx_warm_soaks_abx "ผู้ป่วยรายนี้ไม่มีอาการเหล่านี้" อิงข้อ acceptable ที่ผู้เล่นอาจข้าม; od_staging_ct_bone "ไม่มีข้อใดเลย" (ถ้อยคำเดียวกับที่เจ้าของอนุมัติใน fibroadenoma)
- ข้อสังเกตออกแบบ: ผล CNB ไม่เปลี่ยนการรักษา (น้ำเลือด → ผ่าตัดอยู่แล้ว) แต่ CNB มีเหตุผลจาก p829 + BI-RADS 4
- **ถัดไป:** ถามเจ้าของด้วยปุ่ม (Q1–Q11) → ผู้ร่างแก้ rev 2 → (ถ้าเปลี่ยนมาก) ผู้ตรวจตรวจซ้ำเฉพาะส่วนแก้ → เจ้าของอนุมัติ `docs/review/papilloma_nipple_discharge.md`
- ไม่มีเอเจนต์ที่กำลังรัน

## รอบที่ 70 (2026-11-02) — เจ้าของตัดสินเคส papilloma (ปุ่ม 2 รอบ) → ผู้ร่างแก้ rev 2
- **เจ้าของตอบ:** (1) od_mammo = **required** (งบ → 12) (2) BI-RADS: เจ้าของพิมพ์ "BIRADS IV และทำ biopsy ด้วย FNA" → ถามต่อ: **US = BI-RADS 4 (ไม่แบ่ง 4A), mammogram = BI-RADS 1** (3) **ไม่ใส่** "แนะนำให้เจาะชิ้นเนื้อ" ในผล US (4) เส้นทาง **ตามร่าง** (ข้อมูลผู้ป่วย 45 ปี ฯลฯ ตกลง) แต่ "ซักประวัติขอมีตัวหลอก อาการของ physiologic nipple discharge" → ถามต่อ (Claude แจ้งว่าตำรา p836 ให้ซักลักษณะน้ำ การถามจึงไม่ผิด): เลือก **ตัวหลอกขั้นวินิจฉัย "physiologic nipple discharge"** not_indicated (p824, p836) (5) **FNA แทน CNB** — Claude แจ้งแล้วว่าตำรา p828 ระบุ FNA "historically", cytology แยก noninvasive/invasive ไม่ได้, p829 CNB preferred → เจ้าของยืนยัน FNA = **การตัดสินเจ้าของที่ต่างจากตำรา** ต้องบันทึกใน notes §0 (6) delay_outcomes = **ไม่ใส่** (ว่าง)
- **Claude ตัดสินค่าเริ่ม (แจ้งเจ้าของแล้ว แก้ได้):** od_fna = required + requires_before od_us; od_cnb → **acceptable** (ตำรา preferred จึงไม่หัก XP); ผล FNA เป็นข้อความที่ต้องแต่ง (เจ้าของตรวจในเอกสารตรวจ); ductography ไม่เพิ่ม (ผลต้องแต่ง); scene_cue ตรวจท่อ = inspect ตามร่าง; tx_warm_soaks_abx คงไว้ (ผู้ตรวจ SUPPORTED) + ปรับถ้อยคำตามข้อเสนอผู้ตรวจ; od_us อ้าง p829/p826 แทน p836
- **กำลังรัน:** ผู้ร่างเดิมแก้ rev 2 → commit `content: papilloma_nipple_discharge rev 2 (owner rulings)`; จากนั้นผู้ตรวจ PDF ตรวจซ้ำเฉพาะส่วนแก้ → เจ้าของอนุมัติเอกสารตรวจ

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 70 — แทนรอบ 68)
1. **Claude:** รอผู้ร่างส่ง rev 2 → ผู้ตรวจ PDF ตรวจซ้ำเฉพาะส่วนแก้ (โดยเฉพาะ FNA/CNB, mammo required, dx_physiologic_discharge) → ส่งเอกสารตรวจให้เจ้าของ
2. **เจ้าของ:** อ่านและอนุมัติ `docs/review/papilloma_nipple_discharge.md` + notes (blocker) — ตรวจข้อความผล FNA ที่ต้องแต่ง และค่าเริ่มที่ Claude ตั้ง (CNB = ทางเลือกไม่หัก XP, ไม่มี ductography)
3. หลังอนุมัติ: ย้ายเข้า public + index.json + e2e (ทีละเอเจนต์) + ลิงก์ v13 (ปล่อยเมื่อสั่ง)
4. **เจ้าของ (ค้าง):** ลอง v12 บน iPhone จริง
5. Task 14 DCIS → final review (opus) → finishing (ถามก่อน merge/push)
- **ข้อควรระวัง:** FNA แทน CNB = การตัดสินเจ้าของที่ต่างจากตำรา (p828–829) — ต้องแสดงชัดใน notes/เอกสารตรวจ; ห้าม deploy/push จนเจ้าของสั่ง

## รอบที่ 71 (2026-11-02) — papilloma rev 2 (commit c78bd54) + ผู้ตรวจ PDF ตรวจซ้ำกำลังรัน + คำถามใหม่ Q12/Q13
- **rev 2 (รายงานผู้ร่าง):** 25 ตัวเลือก; required: ประวัติ 1/ตรวจ 3/สั่งตรวจ 3 (mammo, US, FNA)/วินิจฉัย 1/รักษา 1 = 9; งบ 12; ตัวหลอก 0/1/2/5/2; od_fna required p828 requires_before od_us ผล "พยาธิแพทย์: ผลตรวจเซลล์ (cytology) เข้าได้กับ papilloma ไม่พบเซลล์มะเร็ง" (แต่ง = การตัดสินเจ้าของ notes §0.3); od_cnb acceptable p829 (requires_before od_us คงไว้) ผล "intraductal papilloma ไม่พบ atypia ไม่พบมะเร็ง"; US = BI-RADS 4 (p826), mammo = BI-RADS 1; summary 12 ข้อ (เพิ่ม 2 ข้อเป็นกลาง: FNA cytology limitation p828, CNB preferred p829); npm test 232, tsc ผ่าน
- จำลอง: ทางถูก +100 (เหลืองบ 3); mammo/US ก่อนตรวจร่างกาย −20; FNA ก่อน US −20; เพิ่ม CNB หลัง US ไม่เสีย XP
- **Q12 (สำคัญ):** ผู้เล่นที่เลือก CNB (ตามตำรา) **แทน** FNA ได้ **−70** (ผิดลำดับขั้นวินิจฉัย −20 + ขั้นรักษา −20 + ขาดข้อจำเป็น FNA −30) — ถ้าจะให้ "CNB หรือ FNA อย่างใดอย่างหนึ่ง" ต้องแก้ `src/` (กติกาข้อจำเป็นแบบเลือกอย่างใดอย่างหนึ่ง) → ถามเจ้าของ
- **Q13:** ชื่อ dx_physiologic_discharge "ภาวะน้ำนมไหลตามสรีระ" ซ้อนกับ galactorrhea "ภาวะน้ำนมไหล" → เสนอ "ภาวะน้ำออกจากหัวนมตามสรีระ"
- **กำลังรัน:** ผู้ตรวจ PDF ตรวจซ้ำ rev 2 (diff 6f6c056..c78bd54) → ต่อท้าย `papilloma-verification.md` หัวข้อ "Rev 2 re-check"
- **เจ้าของตอบ (ปุ่ม, 2026-11-02):** Q12 = **"ตัดตัวเลือก CNB ออก"** (เหลือ FNA ทางเดียว; summary 2 ข้อตำราเรื่อง CNB preferred/FNA limitation คงไว้เป็นข้อเท็จจริงจากตำรา); Q13 = **เปลี่ยนชื่อ** เป็น "ภาวะน้ำออกจากหัวนมตามสรีระ (physiologic nipple discharge)"
- **กำลังรัน:** ผู้ร่างทำ rev 3 → commit `content: papilloma_nipple_discharge rev 3 (remove CNB, rename physiologic dx)`; ผู้ตรวจ PDF ตรวจซ้ำ rev 2 (+ ยืนยัน rev 3 ถ้ามาทัน)

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 71 — แทนรอบ 70)
1. **Claude:** รอ rev 3 + ผลตรวจซ้ำ → ถ้าไม่มี must-fix ส่งเอกสารตรวจ `docs/review/papilloma_nipple_discharge.md` + notes ให้เจ้าของอนุมัติ
2. **เจ้าของ:** อนุมัติเคส (blocker) → Claude ย้ายเข้า public + index.json + e2e + ลิงก์ v13 (ปล่อยเมื่อสั่ง)
3. **เจ้าของ (ค้าง):** ลอง v12 บน iPhone จริง
4. Task 14 DCIS (ระวัง: ถ้าเคสมีวิธีเจาะชิ้นเนื้อหลายแบบที่ตำรารับรอง พิจารณากติกา "อย่างใดอย่างหนึ่ง" — ตอนนี้ engine ยังไม่รองรับ) → final review → finishing (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **ผลตรวจซ้ำ rev 2 (ยืนยันแล้ว):** 14/14 SUPPORTED (4 ข้อเป็นการตัดสินเจ้าของ บันทึกใน notes §0 ครบ), must-fix ไม่มี; quote ใหม่ตรงตำรา (summary 7 p828 20 คำ, summary 8 p829 18 คำ)
- ข้อแนะนำผู้ตรวจที่ส่งให้ผู้ร่างรวมใน rev 3: (a) เพิ่มข้อสรุป "ในเคสนี้ใช้ FNA ตามแนวทางของผู้สอน" (ข้อความเจ้าของ ไม่ใช่ตำรา) (b) summary 7 คืนเงื่อนไข "if malignant cells are identified" (p828) (c) notes §2/§4 ยังเขียน od_us = 4A/p836 → แก้เป็น 4/p826
- **rev 3 commit a8fa77f** (รายงานผู้ร่าง): ลบ od_cnb + requires_before ของมัน; ชื่อใหม่ dx_physiologic_discharge; 24 ตัวเลือก; required 9 (1/3/3/1/1); งบ 12; จำลอง: ทางถูก +100, mammo/US ก่อนตรวจร่างกาย −20, FNA ก่อน US −20, required+4 acceptable = งบหมด; npm test 232, tsc ผ่าน
- **ยังไม่รวม addendum** (a) ข้อสรุป "ใช้ FNA ตามแนวทางของผู้สอน" (c) notes §4 ยังเขียน od_us = 4A — Claude ตรวจแล้ว (grep) — ส่งให้ผู้ร่างแล้ว รอ commit ถัดไป จากนั้นผู้ตรวจยืนยันว่าไม่มีส่วนไหนอ้างถึง CNB ค้าง
- **rev 3 + addendum = commit e331de0** (amend ทับ a8fa77f — a8fa77f ไม่อยู่ใน branch แล้ว): summary ข้อ 9 ใหม่ "ในเคสนี้ใช้ FNA ตามแนวทางของผู้สอน ซึ่งต่างจากวิธีที่ตำราแนะนำ (CNB)…" (ส่วน "ตามแนวทางของผู้สอน" = ข้อความเจ้าของ, notes §0 rev 3 ข้อ 4); summary 7 คืนเงื่อนไข "เมื่อพบเซลล์มะเร็ง"; notes §2/§4 แก้เป็น BI-RADS 4/p826 + FNA; 24 ตัวเลือก, required 9, งบ 12, summary 13 ข้อ; npm test 232, tsc ผ่าน
- **กำลังรัน:** ผู้ตรวจ PDF ยืนยัน rev 3 (diff c78bd54..e331de0) → ต่อท้าย papilloma-verification.md "Rev 3 check" → ถ้าผ่าน ส่งเอกสารตรวจให้เจ้าของอนุมัติ
- **ผู้ตรวจยืนยัน rev 3 (e331de0): 5/5 ผ่าน ไม่มี must-fix** — od_cnb หายหมด (เหลือ CNB เฉพาะ summary 7–9 เป็นข้อเท็จจริงตำรา), ชื่อใหม่ถูกต้อง, summary 9 flagged เป็นข้อความเจ้าของ, quote 7/9 ตรง p828; budget 12, required 9 / acceptable 5 / not_indicated 10, summary 13 ข้อ
- **ส่งเอกสารตรวจให้เจ้าของอนุมัติ (blocker):** `$ROOT/docs/review/papilloma_nipple_discharge.md` (+ notes `docs/drafts/cases/papilloma_nipple_discharge.notes.md`)
- **เจ้าของตอบ (ปุ่ม, 2026-11-02): "อนุมัติ ย้ายเข้าเกม"** เคส papilloma_nipple_discharge (HEAD e331de0) — รวมอัปเดตลิงก์ทดลอง v13 (3 เคส)
- **กำลังรัน:** เอเจนต์ผู้ย้ายเคส (sonnet) → git mv ไป `public/data/cases/`, index.json 3 เคส, เอกสารตรวจฉบับสุดท้าย, e2e `tests/e2e/realCasePapilloma.spec.ts` + unit, รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-13b-report.md`; จากนั้น Claude build ลิงก์ v13
- ถ้า session ตัด: ดู `git log` หลัง e331de0 หา `content: papilloma_nipple_discharge case (owner-approved)` ถ้าไม่มีให้ทำตามแบบ task-12b (commits 186e308 + fa58102)
- ผู้ร่างส่ง commit **d4ff23d** (rev 3b, แก้ notes อย่างเดียว JSON ไม่เปลี่ยน — เนื้อหาที่เจ้าของอนุมัติเท่าเดิม) หลังเจ้าของอนุมัติ; แจ้งผู้ย้ายเคสให้ต่อจาก d4ff23d แล้ว; ผู้ร่าง/ผู้ตรวจ PDF งานเสร็จ ไม่มีงานค้าง

## รอบที่ 72 (2026-11-02) — Task 13 เสร็จ: papilloma อยู่ในเกมจริง + ลิงก์ทดลอง v13 (3 เคส)
- **commits:** **c96dac4** `content: papilloma_nipple_discharge case (owner-approved)` (git mv → `public/data/cases/papilloma_nipple_discharge.json`, index.json = `["fibroadenoma","abscess_mastitis","papilloma_nipple_discharge"]`, notes "เจ้าของอนุมัติ 2026-11-02"; เอกสารตรวจฉบับสุดท้ายไม่เปลี่ยน) + **a718ddb** `test: e2e + unit for papilloma_nipple_discharge case` (`tests/e2e/realCasePapilloma.spec.ts`, 22 ภาพ `production/qa/evidence/papilloma-*.png`, caseFiles.test; เพิ่ม `waitForLoadState('networkidle')` ก่อน reload ใน realCase/realCaseAbscess/realCasePapilloma กัน WebKit flaky "access control checks")
- **ผล (รายงานผู้ย้ายเคส):** unit **233 ผ่าน**; tsc, build, check:dist ผ่าน; **e2e เต็มชุด 75 ผ่าน / 17 ข้าม / 0 ล้ม**; ภาพ Thai ไม่ขาด, วงคลำอยู่เต้านมขวา; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-13b-report.md`
- **ลิงก์ทดลอง v13** ที่ URL เดิม https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5 (แชร์ "Anyone with the link"): 3 เคส, banner "3 เคส (2026-11-02)"; Claude ตรวจ headless (scratchpad `v13check.cjs`, ชั่วคราว): Chromium+WebKit 390×844/1280×800 — รายการ 3 เคส, ทางถูก XP +100 ล่าช้า 0 (ดูภาพ), FNA ก่อน US แสดง "ลำดับขั้นตอนไม่ถูกต้อง", ไม่มี JS error; **ยังไม่ยืนยันบน iPhone จริง**
- ข้อสังเกตจากผู้ย้าย: หน้าสรุปเลื่อนได้ที่ 1440×900 (ข้อสรุป 13 ข้อ ยาว) — ไม่ใช่ข้อผิดพลาด
- ผู้ร่าง/ผู้ตรวจ PDF/ผู้ย้ายเคส: งานเสร็จ ไม่มีเอเจนต์ที่กำลังรัน

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 72 — แทนรอบ 71)
1. **เจ้าของ:** ลองลิงก์ v13 (เคสใหม่ "น้ำออกจากหัวนมขวา") + ลอง v12/v13 บน iPhone จริง แล้วบอกผล
2. **Claude (รอเจ้าของสั่ง):** Task 14 DCIS — ร่างจาก PDF ตามกฎเดียวกับ papilloma (brief `task-13-content-brief.md` เป็นแม่แบบ) + บทเรียนจาก papilloma: ถามเจ้าของเรื่องวิธีเจาะชิ้นเนื้อ (CNB/FNA/อื่น) ตั้งแต่ร่างแรก เพราะ engine ยังไม่มีกติกา "อย่างใดอย่างหนึ่ง" (ทางเลือกที่ตำรารับรองแต่ไม่ใช่เฉลยจะทำให้ผู้เล่นเสีย −70); mammography ในผู้ป่วยที่มีอาการ ≥ วัยที่ตำรากำหนดให้พิจารณาเป็น required
3. final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **คำถามค้างเจ้าของ:** เริ่ม Task 14 DCIS เลยไหม; ผลลอง v13/iPhone

## รอบที่ 73 (2026-11-02) — เจ้าของสั่ง Task 14 DCIS + เพิ่ม ref Sabiston ในหน้าสรุป; 2 เอเจนต์กำลังรัน
- **เจ้าของสั่ง:** "Task 14 + ขอเพิ่ม หลังสิ้นสุดเล่นเกมตอนอธิบาย ให้แนบ ref ด้วยว่ามาจาก sabiston textbook of surgery"; ถามต่อเรื่องวิธีเจาะชิ้นเนื้อ DCIS → **"ตามตำรา"** (ใช้วิธีที่บท 68 ระบุ, required ได้วิธีเดียวเพราะ engine ไม่มี "อย่างใดอย่างหนึ่ง")
- **อ้างอิงที่ใช้ (ยืนยันจาก metadata ของ PDF: Subject/Author/doi):** `Weiser R, Klimberg VS, Hunt KK. Chapter 68: Diseases of the breast. In: Sabiston Textbook of Surgery: The Biological Basis of Modern Surgical Practice. 22nd ed. Elsevier; 2026:819–865. doi:10.1016/B978-0-443-12434-1.00077-X` — **ไม่ใส่ชื่อบรรณาธิการ/เมือง (ยังไม่ได้ยืนยัน)**; ผู้แต่งบท Roi Weiser, V. Suzanne Klimberg, Kelly K. Hunt (หน้าแรกบท)
- **กำลังรัน (2 เอเจนต์ ไฟล์ไม่ทับกัน):** (1) ผู้ร่าง DCIS (opus) brief `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-14-content-brief.md` (อิง task-13 brief + บทเรียน papilloma) → `docs/drafts/cases/dcis.json` + `.notes.md` + `docs/review/dcis.md`, รายงาน `task-14-report.md`, ไม่รัน e2e (2) ผู้ทำ ref ในหน้าสรุป (sonnet) brief `task-14b-summary-ref-brief.md` → เกมจริง `src/ui/` + unit + e2e + ภาพ `production/qa/evidence/summary-reference-*.png` + template ลิงก์ทดลอง (rebuild ไม่ publish), commit `feat: textbook reference on case summary (owner request 2026-11-02)`, รายงาน `task-14b-report.md`
- ถ้า session ตัด: ดู `git log` หลัง 3409af5 หา 2 commit ข้างบน ถ้าไม่มีให้ dispatch ใหม่จาก brief
- **ref ในหน้าสรุปเสร็จ (commit 599d6d2):** `src/data/textbookRef.ts` (ข้อความอ้างอิงที่เดียว), `src/ui/summaryScreen.ts` (หัวข้อ "อ้างอิง" หลังประเด็นสำคัญ, textContent, `data-role="textbook-ref"`), `styles.css` `.mn-ref` ตัดบรรทัดบนมือถือ, unit + e2e `realCase.spec.ts` (เดสก์ท็อป + 390×844 ไม่มี scroll แนวนอน), template ลิงก์ทดลอง; ผล: unit **234 ผ่าน**, tsc/build/check:dist ผ่าน, **e2e เต็มชุด 75 ผ่าน/17 ข้าม/0 ล้ม** (fibroadenoma correct-path timeout 1 ครั้งตอน build รันพร้อม ผ่านเมื่อรันซ้ำ); ภาพ `production/qa/evidence/summary-reference-{chromium,webkit,390x844-chromium,390x844-webkit}.png` (Claude ดูภาพ 390×844 แล้ว: ตัดบรรทัดถูก ไม่ล้น); ระหว่างเล่นไม่แสดง (เทสต์ noPageRefs เดิมตรวจว่าไม่มีคำ "Sabiston")
- **ลิงก์ทดลอง v14** ที่ URL เดิม = v13 + ref ในหน้าสรุป (3 เคส ไม่มี DCIS)
- **ยังรัน:** ผู้ร่าง DCIS

## รอบที่ 74 (2026-11-02) — ร่าง DCIS เสร็จ (commit 0c929d7); ผู้ตรวจ PDF กำลังรัน
- **ร่าง (รายงานผู้ร่าง ยังไม่ผ่านผู้ตรวจ):** `docs/drafts/cases/dcis.json` + `.notes.md` (§9 คำถาม 12 ข้อ) + `docs/review/dcis.md`; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-14-report.md`; npm test 234, tsc ผ่าน
- เคส: หญิง 52 ปี วัยหมดประจำเดือน ไม่มีอาการ mammogram คัดกรองพบหินปูน pleomorphic เป็นกลุ่ม (บางส่วน linear/branching) ~1.5 ซม. เต้านมขวาด้านบนนอก คลำไม่พบก้อน (p853, 823, 827) → diagnostic mammography (BI-RADS 4 เสนอ; คัดกรอง = BI-RADS 0 ในเรื่องราว) → **stereotactic CNB + clip** (p829, requires_before diagnostic mammo) → high-grade comedo DCIS ER+ (แต่ง, อิง 838/855) → รักษา **BCS หลัง localization + whole-breast RT** (854, 846); mastectomy+SLNB = acceptable (854); BCS อย่างเดียว/เคมีบำบัด/เฝ้าดู = not_indicated; FNA = not_indicated (p828)
- required: ประวัติ 1/ตรวจ 2/สั่งตรวจ 2/วินิจฉัย 1/รักษา 1 = 7; งบ 10; ตัวหลอก 0/1/3/3/3; summary 10 ข้อ
- จำลอง: ทางถูก +100; mammo วินิจฉัยก่อนตรวจร่างกาย −20; CNB ก่อน mammo −20; mastectomy+SLNB +100; ตัวหลอกรักษา −40; FNA แทน CNB −90
- คำถามเจ้าของ Q1–Q12 (ดู notes §9): ผู้ป่วย/variant; BI-RADS 4 vs 4C/5 + คัดกรอง BI-RADS 0 ในเรื่องราว; ไม่ใส่ US; FNA not_indicated ต่างจาก papilloma; hx_metastatic acceptable; SLNB/endocrine ไม่อยู่ในเฉลย + summary 10 "(เช่นผู้ป่วยรายนี้)"; delay_outcomes (p838 "If not treated, DCIS can transform into an invasive cancer"?); งบ 10; dx_idc; MRI; tx_bcs_alone เหตุผล E5194 ≤1 ซม. vs 1.5 ซม.; พยาธิแต่ง
- **กำลังรัน:** ผู้ตรวจ PDF อิสระ (opus, ให้แค่ path) → `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/dcis-verification.md`

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 74 — แทนรอบ 72)
1. **Claude:** รอผู้ตรวจ PDF → ถามเจ้าของด้วยปุ่ม (≤4 ข้อ/รอบ; เลือกข้อสำคัญ: variant/พยาธิ, BI-RADS, เฉลยรักษา+SLNB/endocrine, delay_outcomes; ข้อเล็กให้ค่าเริ่ม) → ผู้ร่างแก้ → ตรวจซ้ำ → เจ้าของอนุมัติ → ย้ายเข้าเกม + e2e + ลิงก์ v15
2. **เจ้าของ:** ลองลิงก์ v14 (ref Sabiston ในหน้าสรุป, 3 เคส) + iPhone จริง
3. หลัง DCIS: final whole-branch review (opus) → finishing branch (ถามก่อน merge/push)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **ผู้ตรวจ PDF (DCIS, opus):** 37 แถว: SUPPORTED 33, UNSUPPORTED 1, QUOTE_MISMATCH 3 (เฉพาะไฟล์ notes), TAG_QUESTIONABLE 0, OWNER_RULING_UNFLAGGED 0; summary quote 10 ข้อตรงตำราทั้งหมด; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/dcis-verification.md`
- **must-fix:** (1) `od_staging_ct_bone` ตัด "ยังไม่ได้รับการวินิจฉัยว่าเป็นมะเร็ง" (ผู้เล่นอาจสั่งหลัง CNB พบ DCIS แล้ว; ตำรานับ DCIS เป็นมะเร็ง) → อิงเกณฑ์ p843 + p855 การแพร่กระจาย <1% (2) notes: quote เกิน 20 คำ 4 จุด (hx_symptoms 823, dx_idc 854, dx_lcis 831, MRI 828)
- ผู้ตรวจเห็นด้วยกับแนวทางรักษา (BCS+RT required, mastectomy+SLNB acceptable, BCS alone not_indicated เพราะ high grade, margin 2 มม., ไม่ให้เคมี, SLNB "may be considered"); เสนอเรื่อง endocrine: แก้ summary 10 ให้อ้าง p855 (comedonecrosis "most likely to benefit from tamoxifen") หรือเพิ่ม "+ พิจารณายาต้านฮอร์โมน" ในป้ายเฉลย
- ถัดไป: ถามเจ้าของด้วยปุ่ม
- **เจ้าของตอบ (ปุ่ม, 2026-11-02):** variant/พยาธิ = **ตามร่าง** (52 ปี, 1.5 ซม., high-grade comedo, ER+); BI-RADS = **คัดกรอง 0 ในเรื่องราว, diagnostic mammogram 4C**; endocrine = **ใส่ในหน้าสรุป** (เฉลยคง BCS + RT; summary 10 อ้าง p855 comedonecrosis "most likely to benefit from tamoxifen", "may be used"); delay_outcomes = **ใส่ตามตำรา** p838 "If not treated, DCIS can transform into an invasive cancer"
- **Claude ค่าเริ่ม (แจ้งเจ้าของ แก้ได้):** ไม่ใส่ US; FNA คง not_indicated (p828); hx_metastatic acceptable; งบ 10; ป้าย dx ตามร่าง; ไม่ใส่ MRI; tx_bcs_alone เหตุผลอิง p854 (low/intermediate grade เล็กเท่านั้นที่ไม่ต้อง RT) แทน E5194 ≤1 ซม.; ตัดวลีจัดการ "ต้องตรวจเพิ่มเติม" ออกจากเรื่องราว/ผล
- **กำลังรัน:** ผู้ร่าง DCIS ทำ rev 2 (รวม must-fix ผู้ตรวจ) → commit `content: dcis rev 2 (owner rulings 2026-11-02 + verifier fixes)` → ผู้ตรวจ PDF ตรวจซ้ำเฉพาะส่วนแก้ → เจ้าของอนุมัติ `docs/review/dcis.md`
- **DCIS rev 2 = commit 8822b91** (ผู้ร่าง): BI-RADS 0 ในเรื่องราว (ตัด "ต้องตรวจเพิ่มเติม"), od_diag_mammo = BI-RADS 4C (50–95%), summary 4 ครอบ 0+4C, summary 10 endocrine อ้าง p855 ("พิจารณาเพิ่มเติม ไม่ใช่ขั้นตอนที่ต้องเลือก"), delay_outcomes "ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม" (p838), tx_bcs_alone อิง p854 อย่างเดียว, ตัด quote เกิน 4 จุด; 23 ตัวเลือก, required 7, งบ 10, summary 10; จำลองผ่าน; npm test 234, tsc ผ่าน
- **Claude แก้ต่อ = commit 9a6e7ed** (rev 2b): ตัดวลี "DCIS ที่ไม่พบการลุกลาม…<1%" ออกจาก od_staging_ct_bone (บอกใบ้การวินิจฉัยถ้าสั่งก่อน CNB) → เหตุผลเหลือเกณฑ์ p843; data unit 34 ผ่าน, tsc ผ่าน, review doc สร้างใหม่
- ข้อสังเกตแจ้งเจ้าของ: ข้อความล่าช้าแสดงเมื่อ delay ≥1 แม้มาจากทำผิดลำดับ (พฤติกรรม engine เดิม เหมือนเคส abscess) — ข้อความเป็นเงื่อนไข "ถ้าไม่รักษา" จึงไม่ผิด
- **กำลังรัน:** ผู้ตรวจ PDF ตรวจซ้ำ diff 0c929d7..9a6e7ed → ต่อท้าย dcis-verification.md "Rev 2 re-check"
- **ผู้ตรวจยืนยัน rev 2 (0c929d7..9a6e7ed): 11/11 SUPPORTED, must-fix ไม่มี** — ทั้งเคส 37/37 SUPPORTED; quote ทุกอันตรงตำรา ≤20 คำ (ตรวจด้วยสคริปต์); เหตุผล CT/bone scan ถูกทั้งก่อนและหลังเจาะ; คำตัดสินเจ้าของ 4 ข้อทำตรงและบันทึกใน §0
- Claude แก้ notes แถว od_staging_ct_bone ให้ตรง rev 2b (commit ถัดจาก 9a6e7ed, notes อย่างเดียว)
- **ส่งเอกสารตรวจ `docs/review/dcis.md` ให้เจ้าของอนุมัติ (blocker)**
- **เจ้าของตอบ (ปุ่ม, 2026-11-02): "อนุมัติ ย้ายเข้าเกม"** เคส dcis (HEAD 5696727) — รวมลิงก์ทดลอง v15 (4 เคส)
- **กำลังรัน:** ผู้ย้ายเคส DCIS (sonnet) ตามแบบ task-13b → commit `content: dcis case (owner-approved)` + `test: e2e + unit for dcis case`; รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-14c-report.md`; จากนั้น Claude build + publish v15

## รอบที่ 75 (2026-11-02) — Task 14 เสร็จ: DCIS อยู่ในเกมจริง + ลิงก์ทดลอง v15 (4 เคส) — ครบ 4 เคสตามแผน
- **commits:** **8575125** `content: dcis case (owner-approved)` (git mv → `public/data/cases/dcis.json`, index.json 4 เคส `["fibroadenoma","abscess_mastitis","papilloma_nipple_discharge","dcis"]`, notes "เจ้าของอนุมัติ 2026-11-02"; เอกสารตรวจไม่เปลี่ยน) + **286778a** `test: e2e + unit for dcis case` (`tests/e2e/realCaseDcis.spec.ts`, จำนวนเคส 3→4 ใน spec อื่น, caseFiles.test, 24 ภาพ `production/qa/evidence/dcis-*.png`)
- **ผล (รายงานผู้ย้ายเคส `task-14c-report.md`):** unit **235 ผ่าน**; tsc/build/check:dist ผ่าน; **e2e เต็มชุด 79 ผ่าน / 17 ข้าม / 0 ล้ม** (Chromium+WebKit); ภาพไทยไม่ขาด, วงคลำเต้านมขวา
- ข้อสังเกตผู้ย้าย: ตัวเลือกที่เลือกผิดลำดับถือว่า "ทำแล้ว" (เลือกซ้ำไม่ได้) = พฤติกรรม engine เดิม; notes dcis บรรทัด "สถานะ" เก่ายังเขียนว่าเกมโหลดไม่ได้ (ก่อนอนุมัติ) — มีบรรทัดอนุมัติใหม่กำกับแล้ว
- **ลิงก์ทดลอง v15** ที่ URL เดิม https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5 (แชร์ "Anyone with the link"): 4 เคส + ref Sabiston; banner "4 เคส (2026-11-02)"; Claude ตรวจ headless (scratchpad `v15check3.cjs`, ชั่วคราว) Chromium+WebKit 390×844/1280×800: รายการ 4 เคส, DCIS ทางถูก XP +100, ref แสดงในหน้าสรุป, CNB ก่อน mammo = "ลำดับขั้นตอนไม่ถูกต้อง", ไม่มี JS error; **ยังไม่ยืนยันบน iPhone จริง**
- ไม่มีเอเจนต์ที่กำลังรัน

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 75 — แทนรอบ 74)
1. **เจ้าของ:** ลองลิงก์ v15 ทั้ง 4 เคส (โดยเฉพาะ DCIS ใหม่ และ ref ในหน้าสรุป) บนคอมและ iPhone จริง แล้วบอกผล
2. **Claude (รอเจ้าของสั่ง):** final whole-branch review (opus, อิสระ ให้แค่ path) — ตรวจทั้ง branch `build/threejs-v1` (โค้ด, เทสต์, เนื้อหา 4 เคส) → แก้ตามผล → superpowers:finishing-a-development-branch (**ถามเจ้าของก่อน merge/push**)
3. **เจ้าของต้องตัดสินก่อนแจกนักศึกษา:** โฮสต์ (`docs/deploy.md`), สิทธิ์ใช้ textbook (PDF "For personal use only" — ลิงก์ทดลองแชร์สาธารณะอยู่), อุปกรณ์นักศึกษา
4. เลื่อนไว้: ระบบเลเวลปลดล็อกตัวช่วย (สเปค §12 ข้อ 3), กติกา "ข้อจำเป็นแบบอย่างใดอย่างหนึ่ง" ใน engine (ถ้าเคสถัดไปต้องการ), เคสเพิ่ม (IGM, มะเร็งชนิดต่าง ๆ ฯลฯ)
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **คำถามค้างเจ้าของ:** ผลลอง v15; เริ่ม final review เลยไหม

## รอบที่ 76 (2026-11-02) — เจ้าของสั่ง "เพิ่มข้อมะเร็งเต้านม" → Task 15 เคส HR+ ระยะต้น (ร่างกำลังรัน)
- **เจ้าของตอบ (ปุ่ม):** ชนิด = **HR+ ระยะต้น** (เคสเดียวรอบนี้; HER2+/TNBC/inflammatory ยังไม่เลือก); เฉลยรักษา = **แผนรวมในตัวเลือกเดียว** (ไม่แก้ engine)
- **กำลังรัน:** ผู้ร่าง (opus) brief `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/task-15-content-brief.md` → `docs/drafts/cases/hr_positive_early.json` + `.notes.md` + `docs/review/hr_positive_early.md`; รายงาน `task-15-report.md`; ไม่รัน e2e; ให้ตรวจด้วยว่า engine ให้คะแนนอย่างไรถ้าผู้เล่นเลือกแผน acceptable แทนแผน required (บทเรียน −70 จาก papilloma)
- ถ้า session ตัด: หา commit `content: hr_positive_early draft` หลัง f743888 ถ้าไม่มีให้ dispatch ใหม่จาก brief
- final whole-branch review เลื่อนไปหลังเคสนี้ (เจ้าของยังไม่ได้สั่ง)

## รอบที่ 77 (2026-11-02) — ร่าง HR+ ระยะต้นเสร็จ (commit bdc1f57); ผู้ตรวจ PDF กำลังรัน
- **ร่าง (รายงานผู้ร่าง ยังไม่ผ่านผู้ตรวจ):** `docs/drafts/cases/hr_positive_early.json` + `.notes.md` + `docs/review/hr_positive_early.md`; รายงาน `task-15-report.md`; npm test 235, tsc ผ่าน; quote ตรวจด้วยสคริปต์
- เคส: หญิง 58 ปี วัยหมดประจำเดือน คลำได้ก้อน 3 ซม. แข็ง ขอบไม่ชัด เต้านมขวาบนนอก ไม่มีต่อมน้ำเหลืองโต ไม่มีผิวหนังเปลี่ยน (cT2N0; 842–843) → diagnostic mammo + US (BI-RADS 5 ทั้งคู่ เสนอ) → **US-guided CNB + clip** (p829, requires_before od_us) → IDC grade 2, ER 90% PR 70% HER2 1+ Ki-67 10% (แต่ง)
- **เฉลยรักษา (แผนรวม):** "BCS + SLNB → ฉายรังสีเต้านม + ยาต้านฮอร์โมน (เคมีบำบัดพิจารณาตาม Oncotype DX)" (845, 851, 855, 858 Fig 68.15, 861); mastectomy + SLNB + endocrine = acceptable (856, 849); ตัวหลอกแผน: ไม่ฉาย RT (855), ALND แทน SLNB (851), ไม่ให้ endocrine (839), endocrine อย่างเดียวไม่ผ่าตัด (843)
- required: 1/3/3/1/1 = 9 (ex_nodes = required ต่างจาก 4 เคสเดิม); 27 ตัวเลือก; งบ 13
- **engine:** เลือกแผน acceptable แทน required ในขั้นรักษา = +100 ไม่หัก (บทลงโทษข้อจำเป็นขาดใช้เฉพาะ history/exam/order) — ปัญหา −70 แบบ papilloma ไม่เกิดในขั้นรักษา
- จำลอง: ทางถูก +100; mastectomy +100; ข้าม ex_nodes −90; แผนผิด −40; FNA แทน CNB −90
- คำถามเจ้าของ Q1–Q14 (notes/รายงาน) — สำคัญ: ผู้ป่วย/พยาธิแต่ง, BI-RADS 5/4C/4, ex_nodes required?, วลีเคมีใน label, ความยาว label บนมือถือ, delay_outcomes ว่าง, งบ 13, neoadjuvant chemo, US required, hx_rt_contraindication
- **กำลังรัน:** ผู้ตรวจ PDF อิสระ (opus) → `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/hr_positive_early-verification.md`
- **ผู้ตรวจ PDF (HR+, opus):** 41/41 SUPPORTED, must-fix ไม่มี; quote ทั้งหมดตรงตำรา; ตรวจภาพ 828 Table 68.2 และ 858 Fig 68.15 แล้ว; ยืนยัน engine (caseSession.ts:139, :187) แผน acceptable = +100; เห็นด้วยกับแนวทางรักษาทั้งหมด (ผ่าตัดก่อน 843, BCS+SLNB+RT+AI, เคมีตาม recurrence score หลังผ่าตัด, neoadjuvant แค่ "can be considered"); รายงาน `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/hr_positive_early-verification.md`
- ข้อเสนอไม่บังคับ: อ้าง 843 สำหรับแผน; 863 เป็นหลักฐานรองตัวหลอก RT/SLNB; วลีเคมี "ตาม Oncotype DX" แคบกว่า 858 → "ตามความเสี่ยงและ Oncotype DX"; "ชนิดไม่จำเพาะ" เป็นพยาธิแต่ง (Q14)
- ถัดไป: ถามเจ้าของด้วยปุ่ม (Q1/Q14 ผู้ป่วย+พยาธิ, Q2 BI-RADS, Q3 ex_nodes required?, Q5/Q6 วลีเคมี+ความยาวป้าย)
- **เจ้าของตอบ (ปุ่ม, 2026-11-02):** ผู้ป่วย+พยาธิแต่ง = **ตามร่าง**; BI-RADS = **5 ทั้ง mammo และ US**; ex_nodes = **ข้อจำเป็นเฉพาะเคสมะเร็งที่คลำได้ก้อน** (เคสเดิมคง acceptable); วลีเคมี = **ย้ายไปผลและหน้าสรุป** (ป้ายแผนสั้นลง ขนานกันทุกแผน; ใช้ "พิจารณาเคมีบำบัดตามอายุ ความเสี่ยง และ Oncotype DX" p858)
- **Claude ค่าเริ่ม (แก้ได้):** hx_metastatic acceptable; delay_outcomes ว่าง; ไม่มี requires_before mammo↔US; งบ 13; ไม่มี neoadjuvant; US required; คง hx_rt_contraindication; แผนผิด 4 + mastectomy acceptable ตามร่าง
- **กำลังรัน:** ผู้ร่างทำ rev 2 → commit `content: hr_positive_early rev 2 (owner rulings 2026-11-02)` → ผู้ตรวจตรวจซ้ำเฉพาะส่วนแก้ → เจ้าของอนุมัติ `docs/review/hr_positive_early.md`
- **HR+ rev 2 = commit becdd38:** ป้ายแผน 6 ข้อสั้นลง ขนานกัน (required "ผ่าตัดสงวนเต้า (BCS) + sentinel node biopsy → ฉายรังสีเต้านม + ยาต้านฮอร์โมน"; acceptable mastectomy + SLNB + ยาต้านฮอร์โมน; not_indicated: ไม่ฉายรังสี / ALND / ไม่ให้ยาต้านฮอร์โมน / ยาต้านฮอร์โมนอย่างเดียว); วลีเคมี "พิจารณาเคมีบำบัดตามอายุ ความเสี่ยง (รวมถึงขนาดก้อน) และ Oncotype DX" (p858) ใน result_th + summary 10; result แผนหลักเปิดด้วย p843; งบ 13 = 9+4; จำลอง: ทางถูก +100, mastectomy +100, ข้าม ex_nodes −90, CNB ก่อน US −20, mammo ก่อนตรวจ −20; npm test 235, tsc ผ่าน
- **กำลังรัน:** ผู้ตรวจ PDF ตรวจซ้ำ diff bdc1f57..becdd38 (เน้น "ขนาดก้อน" มีใน p858 ไหม)
- **ผู้ตรวจยืนยัน HR+ rev 2: 11/11 SUPPORTED, must-fix ไม่มี** — "ขนาดก้อน" มีใน Fig 68.15 p858 ("chemotherapy based on age and risk factors (including tumor size and Oncotype Dx recurrence score)"); ป้ายผิดทุกข้อยังผิดตามหน้าอ้างอิง; คำตัดสินเจ้าของ 4 ข้อทำตรง; ข้อเสนอไม่บังคับ (notes): แถว mastectomy ใน §3 เพิ่ม 858 สำหรับประโยคเคมี — ยังไม่ทำ (เล็ก)
- **ส่งเอกสารตรวจ `docs/review/hr_positive_early.md` ให้เจ้าของอนุมัติ (blocker)**
- **เจ้าของตอบ (ปุ่ม, 2026-11-02): "อนุมัติ ย้ายเข้าเกม"** เคส hr_positive_early (HEAD becdd38) — รวมลิงก์ทดลอง v16 (5 เคส); ชื่อเคสคงเดิม
- **กำลังรัน:** ผู้ย้ายเคส HR+ (sonnet) ตามแบบ task-14c → commit `content: hr_positive_early case (owner-approved)` + `test: e2e + unit for hr_positive_early case`; รายงาน `task-15b-report.md`; จากนั้น Claude build + publish v16

## รอบที่ 78 (2026-11-02) — Task 15 เสร็จ: เคส HR+ ระยะต้นอยู่ในเกมจริง + ลิงก์ทดลอง v16 (5 เคส)
- **commits:** **ed08e8b** `content: hr_positive_early case (owner-approved)` (public/data/cases + index.json 5 เคส `["fibroadenoma","abscess_mastitis","papilloma_nipple_discharge","dcis","hr_positive_early"]`) + **943d674** `test: e2e + unit for hr_positive_early case` (`tests/e2e/realCaseHrPositive.spec.ts`, ภาพ `production/qa/evidence/hrpos-*.png`)
- **ผล (รายงานผู้ย้าย `task-15b-report.md`):** unit **236 ผ่าน**; tsc/build/check:dist ผ่าน; **e2e เต็มชุด 83 ผ่าน / 17 ข้าม / 0 ล้ม**; ภาพไทยไม่ขาด, ป้ายแผนรักษา 6 ข้อไม่ล้นแนวนอนที่ 390×844; แผน mastectomy +100 (e2e)
- **ลิงก์ทดลอง v16** URL เดิม (5 เคส, banner "5 เคส (2026-11-02)"); Claude ตรวจ headless (scratchpad `v16check.cjs`, ชั่วคราว) Chromium+WebKit 390×844/1280×800: 5 เคส, HR+ ทางถูก XP +100, ref แสดง, CNB ก่อน US = "ลำดับขั้นตอนไม่ถูกต้อง", ไม่มี JS error; ยังไม่ยืนยันบน iPhone จริง
- ข้อเล็กค้าง (notes เท่านั้น ไม่บังคับ): แถว mastectomy ใน `docs/drafts/cases/hr_positive_early.notes.md` §3 ควรเพิ่ม 858 สำหรับประโยคเคมี
- ไม่มีเอเจนต์ที่กำลังรัน

### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 78 — แทนรอบ 75)
1. **เจ้าของ:** ลองลิงก์ v16 ทั้ง 5 เคส (โดยเฉพาะ HR+ ใหม่) บนคอม + iPhone จริง
2. **Claude (รอเจ้าของสั่ง):** เคสมะเร็งชนิดต่อไปถ้าเจ้าของต้องการ (HER2+, triple negative, inflammatory — เจ้าของยังไม่เลือก; ใช้ brief task-15 เป็นแม่แบบ) **หรือ** final whole-branch review (opus) → finishing (ถามก่อน merge/push)
3. **เจ้าของต้องตัดสินก่อนแจกนักศึกษา:** โฮสต์ (`docs/deploy.md`), สิทธิ์ใช้ textbook (ลิงก์ทดลองแชร์สาธารณะอยู่), อุปกรณ์นักศึกษา
- **ห้าม:** deploy/push จนเจ้าของสั่ง
- **คำถามค้างเจ้าของ:** ผลลอง v16; ทำเคสมะเร็งชนิดอื่นต่อไหม หรือเริ่ม final review

## รอบที่ 79 (2026-11-02) — เคส HR+: ผลของความล่าช้า = lymph node metastasis + ลิงก์ v17
- **เจ้าของสั่ง:** "เพิ่มผลของความล่าช้า มี lymph node metastasis, เนื้อหาตำราเหมือนเดิม ไม่อัพโหลด pdf แค่ระบุว่านำเนื้อหาหน้าไหนมา ที่เหลือนักศึกษาต้องไปหาอ่านเอง"
- **ทำแล้ว (commit b8e5ddc):** `public/data/cases/hr_positive_early.json` delay_outcomes = "มะเร็งลุกลามไปต่อมน้ำเหลืองรักแร้ (lymph node metastasis)" source_page 850 (**ข้อความ = การตัดสินเจ้าของ**; หน้า 850 อ้างว่าสถานะต่อมน้ำเหลืองเป็นปัจจัยพยากรณ์สำคัญที่สุดอย่างหนึ่ง); notes ต่อท้าย; review doc สร้างใหม่; e2e `realCaseHrPositive.spec.ts` รอบผิดลำดับ ตรวจข้อความล่าช้า; unit 236 ผ่าน, tsc ผ่าน, HR+ e2e 4/4 (Chromium+WebKit) — ยังไม่ได้รัน e2e เต็มชุดหลังแก้ (แก้เฉพาะข้อมูลเคสนี้)
- **ยืนยันนโยบายเดิม:** PDF ไม่อยู่ใน build/ลิงก์ (gitignored + `check:dist`); เกมแสดงเฉพาะเลขหน้า + quote สั้น ≤20 คำ + ref Sabiston ในหน้าสรุป — ไม่ต้องแก้อะไรเพิ่ม
- **ลิงก์ทดลอง v17** URL เดิม = v16 + ข้อความล่าช้า HR+
- ข้อเสนอแนะ/ขั้นถัดไป: เหมือนรอบ 78 (เจ้าของลอง v17; เลือกเคสมะเร็งชนิดอื่นหรือ final review; โฮสต์/สิทธิ์ textbook/อุปกรณ์) — ห้าม deploy/push จนเจ้าของสั่ง

## รอบที่ 80 (2026-11-02) — เจ้าของถาม: ใช้ data เยอะไหม ถ้าเพิ่มใน https://logbook-surgery-website.vercel.app เป็นเมนูแยก
- **วัดจาก `dist/` ปัจจุบัน (ยืนยันแล้ว):** รวม 1.1 MB ดิบ; โหลดจริงผ่านเน็ต (gzip) ≈ JS 168 KB + ฟอนต์ไทย woff2 108 KB + โมเดล 3D ≈ 55–80 KB (ห้อง+ผู้ป่วย+มือเพศเดียว) + ไฟล์เคส ~5–6 KB/เคส ≈ **~0.35–0.4 MB ครั้งแรก** แล้วเบราว์เซอร์ cache; ไม่มี PDF ไม่มีวิดีโอ/รูปใหญ่ ไม่ใช้ฐานข้อมูล (XP เก็บ localStorage ในเครื่อง)
- **Claude แนะนำ:** วางเกมเป็น static ใต้ sub-path ของเว็บ logbook (เช่น `/breast-rpg/`, build มี `base: './'` และ e2e sub-path ผ่านแล้ว) + เมนูลิงก์ไป → เกมโหลดเฉพาะตอนกดเมนู ไม่ทำให้หน้า logbook ช้า; ทางเลือก: โปรเจกต์ Vercel แยกแล้วเมนูลิงก์ออก (แยกสะอาดที่สุด) หรือ iframe ในหน้า React; ไม่ต้องมี migration Supabase
- **ก่อนทำต้องให้เจ้าของตัดสิน:** สิทธิ์ใช้เนื้อหา textbook (PDF "For personal use only"), เว็บไหนแน่ (repo logbook ใน memory มี Resident Logbook และ Med-student Logbook — ต้องตรวจว่า URL นี้คือ repo ไหนก่อน), เปิดเฉพาะผู้ล็อกอินหรือไม่; **ห้าม push/deploy จนเจ้าของสั่ง**
- สถานะ: เจ้าของยังไม่ตอบ (ถามแบบปุ่มในรอบนี้)

## รอบที่ 81 (2026-11-02) — เจ้าของสั่ง "สร้าง repo ใหม่ ... ใน account chagkrit แล้ว push and deploy vercel" → เสร็จ (LIVE)
- **GitHub:** repo **private** https://github.com/chagkrit/breast-disease-rpg (ตั้งชื่อตาม package.json) — push branch `build/threejs-v1` → remote `main` + tag `godot-final`; local `build/threejs-v1` track `origin/main`; ตรวจก่อน push: ไม่มี PDF/.env ใน git ทั้งประวัติ, ไฟล์ใหญ่สุด ~1.2 MB (ภาพ evidence); gh ใช้ token บัญชี chagkrit เฉพาะคำสั่ง (บัญชี active ของ gh ยังเป็น edusurgcmu ไม่ได้สลับ)
- **Vercel:** โปรเจกต์ `breast-disease-rpg` ในบัญชี CLI `chagkritd-cmuacths-projects` (hobby — บัญชีเดียวกับ logbook-surgery-website); เชื่อม GitHub repo แล้ว (push ไป main = deploy อัตโนมัติ); `vercel.json` (npm ci, `npm run build && npm run check:dist`, dist); `.vercelignore` กัน *.pdf, .env*, .superpowers, production, prototypes, docs/drafts ฯลฯ; `.vercel/` + `.env.local` (OIDC token ที่ CLI สร้าง) อยู่ใน .gitignore — **ห้าม commit**
- **LIVE (ยืนยันแล้ว):** https://breast-disease-rpg.vercel.app — HTTP 200, `/data/cases/index.json` = 5 เคส, URL ของ PDF = 404; เปิดจริงด้วย Chromium+WebKit 390×844: หน้าเลือกแพทย์แสดงไทยถูก ไม่มี error/request ล้ม (ภาพ scratchpad `live-webkit.png` ชั่วคราว); สาธารณะ (ไม่มี deployment protection) — ใครมีลิงก์เปิดได้
- Vercel connector (MCP) ไม่มีสิทธิ์ team `surgery-cmu` → ใช้ Vercel CLI (`npx vercel@latest`, ล็อกอินไว้แล้วเป็น chagkritd-2093)
- **ยังไม่ได้ทำ:** เพิ่มเมนูในเว็บ logbook-surgery-website (เจ้าของยังไม่ได้สั่ง — แนะนำเมนูลิงก์ไป https://breast-disease-rpg.vercel.app); ยังไม่ได้ final whole-branch review; ลิงก์ Artifact ทดลองเล่นยังอยู่ (v17)

### [เลิกใช้ — แทนด้วยรอบ 82] ข้อเสนอแนะ (รอบที่ 81)
1. **เจ้าของ:** เปิด https://breast-disease-rpg.vercel.app บนคอม + iPhone ลองครบ 5 เคส; ตัดสินเรื่องสิทธิ์ใช้เนื้อหา textbook เพราะเว็บเปิดสาธารณะแล้ว (ถ้าต้องการจำกัดผู้เข้า: Vercel Deployment Protection หรือย้ายไปหลังล็อกอินของ logbook)
2. **Claude (รอสั่ง):** เพิ่มเมนูลิงก์ในเว็บ logbook-surgery-website (ต้องหา repo ของเว็บนั้นก่อน); final whole-branch review (opus) ; เคสมะเร็งชนิดอื่น
- การแก้ไขต่อไป: commit + push ไป `origin main` = deploy production อัตโนมัติ — **push ทุกครั้งต้องได้คำสั่งเจ้าของ**

## รอบที่ 82 (2026-11-03) — เจ้าของสั่ง: เคส HR+ ให้ Mammogram พบ diffuse microcalcification (ข้อห้าม BCS) + มีตัวหลอก BCS
- **เจ้าของสั่ง:** "ปรับเคสมะเร็งเต้านม ให้ทำ Mammogram แล้วมี Diffuse microcalcification ซึ่งเป็นข้อห้ามในการทำ BCS และมีตัวหลอกทำ BCS ในตัวเลือก" — **Claude ตีความว่าหมายถึงเคส `hr_positive_early`** (เคสมะเร็งเต้านมเคสเดียวที่มีทางเลือก BCS; ยังไม่ได้ถามยืนยัน — ถ้าหมายถึงเคสอื่น/เคสใหม่ให้บอก)
- **แก้แล้ว (ยังไม่ commit/push):** `public/data/cases/hr_positive_early.json`
  - `od_diag_mammo`: เพิ่ม fine pleomorphic microcalcifications กระจายทั่วเต้านมขวา (diffuse) นอกเหนือก้อน spiculated 3 ซม.; ยัง **BI-RADS 5**; ตัดประโยค "ไม่พบหินปูนที่น่าสงสัย"
  - `correct_treatment_id` = `tx_mastectomy_slnb_et` (required, p.845); `tx_bcs_slnb_rt_et` → **not_indicated (ตัวหลอกหลัก)**; คง `tx_bcs_no_rt` (not_indicated); แทน `tx_bcs_alnd`/`tx_bcs_no_et` ด้วย `tx_mastectomy_alnd` (851)/`tx_mastectomy_no_et` (839) (not_indicated); `tx_et_alone` เดิม — ตัวเลือกการรักษายังมี 6, ตัวเลือกรวม 27, required 9
  - summary: แทนข้อ p.845 เดิมด้วย 2 ข้อ (BCS ทำได้เมื่อ clear margin + cosmesis; BCT = mastectomy ในแง่รอด)
- **ไฟล์เทส:** `tests/e2e/realCaseHrPositive.spec.ts` (ทางถูก=mastectomy; ตัวหลอก BCS −40; BCS ไม่ฉายรังสี −40; CNB ก่อน US −20; mobile)
- **ผลตรวจ (ยืนยันแล้ว):** tsc ผ่าน; unit 236/236; e2e HR+ 4/4 (Chromium+WebKit). ยังไม่ได้รัน e2e เต็มชุด
- **ยังไม่ยืนยัน / ข้อควรระวัง:** ตำรา Sabiston บทนี้ (ตรวจ pdftotext) **ไม่มีประโยคระบุ "diffuse microcalcifications" เป็นข้อห้าม BCS โดยตรง** — ข้อความนี้เป็นการตัดสินทางคลินิกของเจ้าของ ผูกกับหลักหน้า 845 ("lumpectomy ... excised with clear margins and an acceptable cosmetic result") ไม่ใช่ quote จากตำรา; ควรให้ผู้ตรวจ PDF อิสระยืนยัน/เจ้าของยอมรับ (หรือเพิ่ม ref ภายนอก เช่น guideline NCCN/ASCO ที่ต้องตรวจ DOI ก่อน). ยังไม่ได้เพิ่มตัวเลือก stereotactic biopsy ยืนยันขอบเขตหินปูน (ไม่แต่ง) — ถามเจ้าของ
- **ไฟล์เลิกใช้/ล้าสมัย:** `docs/review/hr_positive_early.md` และ `docs/drafts/cases/hr_positive_early.notes.md` ยังเป็นของเดิม (BCS ถูก); ลิงก์ Artifact ทดลอง v17 ยังเป็นเวอร์ชันเก่า
### [เลิกใช้ — แทนด้วยรอบ 83] ข้อเสนอแนะ (รอบที่ 82)
1. **เจ้าของ (ถามค้าง):** (ก) ยืนยันว่าเคสที่แก้คือ HR+ ไม่ใช่เคสใหม่ (ข) ยอมรับว่าไม่มี quote ตำราสำหรับ diffuse microcalcification หรือสั่งให้ผู้ตรวจ PDF/หา guideline มาอ้าง (ค) ต้องการตัวเลือกตรวจ stereotactic biopsy ของหินปูนหรือไม่
2. **Claude (หลังเจ้าของตอบ):** รัน e2e เต็มชุด → อัปเดต review doc + notes → commit; สร้างลิงก์ทดลอง v18
3. ค้างจากรอบ 81: ตรวจเกมบน iPhone, สิทธิ์ textbook (เว็บสาธารณะ), เมนูใน logbook, final review — **ห้าม push/deploy จนเจ้าของสั่ง** (push main = deploy production)

## รอบที่ 83 (2026-11-03) — เจ้าของตอบรอบ 82: "รับไว้ตามนี้" + ระบุ NCCN
- **เจ้าของตอบ:** (ก) เคส HR+ ถูกต้อง รับตามนี้; (ข) ยอมรับข้อความ diffuse microcalcification เป็นการตัดสินของเจ้าของ ไม่ต้องหา ref เพิ่ม; เจ้าของแจ้งแหล่ง: "NCCN guideline Absolute contraindication for BCS" (ข้อ diffuse suspicious/malignant-appearing microcalcifications) — **Claude ยังไม่ได้ตรวจเวอร์ชัน/หน้า NCCN** (ต้องล็อกอิน) จึงบันทึกเป็นแหล่งที่เจ้าของระบุ ไม่ใส่ในตัวเกม
- **เสร็จ (ยืนยันแล้ว):** e2e เต็มชุด 83 passed / 17 skipped / 0 failed (6.4 นาที); unit 236; tsc ผ่าน; อัปเดต `docs/review/hr_positive_early.md` (เฉลยใหม่ + หมายเหตุแหล่ง). **ยังไม่ได้ commit/push; ยังไม่ได้อัปเดต `docs/drafts/cases/hr_positive_early.notes.md`; ลิงก์ทดลอง v17 ยังเป็นเวอร์ชันเก่า**
- ไม่ได้เพิ่มตัวเลือก stereotactic biopsy (เจ้าของไม่ได้ขอ)
### [เลิกใช้ — แทนด้วยรอบ 84] ข้อเสนอแนะ (รอบที่ 83)
1. **เจ้าของ:** สั่ง commit การแก้เคส HR+ (Claude ไม่ commit เอง); ถ้าต้องการให้ทดลองเล่น → Claude สร้างลิงก์ v18
2. **Claude (รอสั่ง):** อัปเดต notes ของเคส; push → deploy production (ต้องได้คำสั่งชัด)
3. ค้างเดิม: ตรวจบน iPhone, สิทธิ์ textbook, เมนูใน logbook, final review

## รอบที่ 84 (2026-11-03) — เจ้าของสั่ง "Commit and push" → เสร็จ (LIVE)
- **commit `d8b1260`** (เฉพาะ `public/data/cases/hr_positive_early.json`, `tests/e2e/realCaseHrPositive.spec.ts`, `docs/review/hr_positive_early.md`, `handoff.md`) → push `build/threejs-v1` → `origin main` ด้วยโทเคน gh ของ chagkrit (บัญชี active ยังเป็น edusurgcmu; push ธรรมดาได้ "Repository not found")
- **LIVE (ยืนยันแล้ว):** https://breast-disease-rpg.vercel.app HTTP 200 และ `/data/cases/hr_positive_early.json` มี diffuse microcalcifications แล้ว
- **ไม่ได้ commit (ตั้งใจ):** รูป `production/qa/evidence/*.png` ที่ถูกเขียนทับจากการรัน e2e เต็มชุด (แสดงเป็น modified ใน git status — อย่า commit ปนกับงานเนื้อหา; ตัดสินใจแยกว่าจะ commit หรือ `git checkout` คืน); `prototypes/playtest/fibroadenoma-playtest-artifact.html` (untracked, v17 เก่า)
- **ยังค้าง:** `docs/drafts/cases/hr_positive_early.notes.md` ยังเป็นของเดิม; ลิงก์ทดลอง Artifact v17 ล้าสมัย; NCCN ยังไม่ตรวจเวอร์ชัน/หน้า
### [เลิกใช้ — แทนด้วยรอบ 85] ข้อเสนอแนะ (รอบที่ 84)
1. **เจ้าของ:** ลองเล่นเคส HR+ บนเว็บจริง (mammogram มี diffuse microcalcification; เลือก BCS = ตัวหลอก −40; mastectomy = ถูก)
2. **เจ้าของตัดสิน:** รูป QA evidence ที่เปลี่ยน — commit แยก หรือคืนค่าเดิม
3. **Claude (รอสั่ง):** อัปเดต notes ของเคส; สร้างลิงก์ทดลอง v18; เมนูใน logbook; final review; ตรวจ iPhone

## รอบที่ 85 (2026-11-03) — เจ้าของสั่ง "ถ้าเลือก BCS ขอเพิ่มผลเสีย มะเร็งกลับเป็นซ้ำที่เต้านมข้างนั้น"
- **ทำแล้ว (ยังไม่ commit/push):** เพิ่มกลไกใหม่ field `consequence {text_th, source_page}` (optional) บน option — โหลดใน `src/data/caseLoader.ts` (+type ใน `caseTypes.ts`), `CaseSession.outcome().consequences` (`src/rules/caseSession.ts`), แสดงในหน้าสรุป `data-role="consequence"` (`src/ui/summaryScreen.ts`); ใส่ใน `hr_positive_early.json` ที่ `tx_bcs_slnb_rt_et` และ `tx_bcs_no_rt`: "ผลเสีย: มะเร็งกลับเป็นซ้ำที่เต้านมข้างเดิม (ipsilateral breast recurrence) …" source_page 845 (หน้า 845 รองรับเฉพาะ "local recurrence ต่ำกว่าเมื่อขอบปลอดมะเร็ง" — ข้อความ "เพราะหินปูนทำให้ตัดไม่หมด" เป็นการตีความต่อของเจ้าของ/NCCN)
- **ผลตรวจ (ยืนยันแล้ว):** tsc ผ่าน; unit 239/239 (+3 เทสใหม่: loader, session, summary); e2e HR+ 4/4 (Chromium+WebKit). ยังไม่ได้รัน e2e เต็มชุดหลังแก้ (แก้ UI สรุป — เสี่ยงต่ำ)
- **ข้อควรทราบ:** เลือก BCS ยังโดนโทษ delay ด้วย → หน้าสรุปแสดงทั้ง `delay` ("ลุกลามต่อมน้ำเหลือง" ตามที่เจ้าของกำหนดรอบ 79) และ `consequence` (กลับเป็นซ้ำ) ซ้อนกัน — ถามเจ้าของว่าต้องการให้ BCS แสดงเฉพาะ recurrence หรือไม่
- ไฟล์ QA evidence png ยังเปลี่ยนค้าง (ดูรอบ 84)
### [เลิกใช้ — แทนด้วยรอบ 86] ข้อเสนอแนะ (รอบที่ 85)
1. **เจ้าของ:** ดูหน้าสรุปตอนเลือก BCS (ลองในเครื่อง/ลิงก์ v18); ตอบเรื่อง delay ซ้อน consequence; สั่ง commit/push (push main = deploy)
2. **Claude (รอสั่ง):** รัน e2e เต็มชุด → commit+push; สร้างลิงก์ v18; อัปเดต notes

## รอบที่ 86 (2026-11-03) — เจ้าของสั่ง "Commit and push" (รอบ 85) → เสร็จ (LIVE)
- e2e เต็มชุด 83 passed / 17 skipped / 0 failed; build + check:dist OK; commit `5ece044` → push main (ใช้โทเคน gh ของ chagkrit); LIVE ยืนยัน: `/data/cases/hr_positive_early.json` มี `consequence` 2 จุด
- ไม่ได้ commit: รูป `production/qa/evidence/*.png` (เปลี่ยนจาก e2e) และ `prototypes/playtest/fibroadenoma-playtest-artifact.html` (v17 เก่า); `handoff.md` รอบ 86 นี้ยังไม่ commit
- ค้าง: เจ้าของยังไม่ตอบเรื่อง delay ซ้อน consequence (BCS แสดงทั้ง lymph node metastasis + recurrence); notes ของเคสยังเป็นของเดิม; NCCN ยังไม่ตรวจเวอร์ชัน/หน้า
### [เลิกใช้ — แทนด้วยรอบ 87] ข้อเสนอแนะ (รอบที่ 86)
1. **เจ้าของ:** ลองเลือก BCS บนเว็บจริงดูหน้าสรุป; ตอบเรื่อง delay ซ้อน consequence; ตัดสินรูป QA evidence (commit แยก/คืนค่า)
2. **Claude (รอสั่ง):** สร้างลิงก์ทดลอง v18; อัปเดต notes; เมนูใน logbook; final review

## รอบที่ 87 (2026-11-03) — เจ้าของ: "BCS แสดงเฉพาะ recurrence commit and push, deploy" → เสร็จ
- เจ้าของตอบ (ปิดคำถามค้างรอบ 86): เลือก BCS แสดงเฉพาะผลเสีย recurrence — ซ่อนข้อความ delay ทั่วไปเมื่อมี `consequence` (`src/ui/summaryScreen.ts`; delay_steps/เสถียรภาพ/XP ยังคำนวณเหมือนเดิม); เทสใหม่ unit + e2e (`delay` count 0 ตอนเลือก BCS)
- ผลตรวจ: tsc ผ่าน; unit 240/240; build+check:dist OK; e2e HR+ 4/4 (e2e เต็มชุดรอบก่อน 83 ผ่าน — รอบนี้แก้เฉพาะเงื่อนไข UI ที่เกิดเฉพาะเคส HR+)
- commit+push main = deploy production (ดูผล LIVE ในข้อความตอบเจ้าของ/รอบถัดไป)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 87 — แทนรอบ 86)
1. **เจ้าของ:** ลองเคส HR+ บนเว็บจริง; ตัดสินรูป QA evidence (commit แยก/คืนค่า)
2. **Claude (รอสั่ง):** ลิงก์ทดลอง v18; อัปเดต notes; เมนูใน logbook; final review; ตรวจ NCCN เวอร์ชัน/หน้า

## รอบที่ 88 (2026-11-03) — NCCN: ได้เวอร์ชันแล้ว ยังขาดรหัสหน้า
- เจ้าของส่งภาพหน้าปก: **NCCN Breast Cancer, Version 9.2026 — October 22, 2026** (PDF https://www.nccn.org/professionals/physician_gls/pdf/breast.pdf ต้องล็อกอิน; Claude curl ได้แค่หน้า Login — เปิดใน Chrome ให้แล้ว แต่อ่านเองไม่ได้); บันทึกเวอร์ชันใน `docs/review/hr_positive_early.md` (ยังไม่ commit)
- **ยังไม่ยืนยัน:** รหัสหน้า (เช่น BINV-x) และถ้อยคำข้อห้าม BCS (diffuse suspicious/malignant-appearing microcalcifications) — ต้องให้เจ้าของบันทึก PDF แล้วส่ง path (Claude ใช้ pdftotext) หรือบอกรหัสหน้า/ส่งภาพหน้านั้น; ยังไม่ใส่ NCCN ในตัวเกม
### [เลิกใช้ — แทนด้วยรอบ 89] ข้อเสนอแนะ (รอบที่ 88)
1. **เจ้าของ:** ส่งภาพ/ path ของหน้า NCCN ที่ระบุ absolute contraindications ของ BCS; ตัดสินว่าจะให้เกมแสดง ref NCCN หรือไม่
2. ข้ออื่นตามรอบ 87

## รอบที่ 89 (2026-11-03) — เจ้าของสั่ง "แสดง" (แสดง ref NCCN ในเกม)
- **ทำแล้ว (ยังไม่ commit/push):** (1) field ใหม่ระดับเคส `extra_references: string[]` (optional; `caseTypes.ts`, `caseLoader.ts`) แสดงใต้ ref ตำราในหน้าสรุป `data-role="extra-ref"` (`summaryScreen.ts`); (2) `hr_positive_early.json`: `extra_references` = "NCCN Clinical Practice Guidelines in Oncology (NCCN Guidelines): Breast Cancer. Version 9.2026 — October 22, 2026. https://www.nccn.org/professionals/physician_gls/pdf/breast.pdf"; (3) `tx_bcs_slnb_rt_et` result_th ต่อท้ายว่า NCCN จัด diffuse suspicious/malignant-appearing microcalcifications เป็นข้อห้ามสัมบูรณ์ของ BCS
- **ผลตรวจ:** tsc ผ่าน; unit 242/242; build+check:dist OK; e2e HR+ 4/4 (Chromium+WebKit; เช็ก extra-ref ในเส้นทางถูก)
- **ยังไม่ยืนยัน:** รหัสหน้า/ถ้อยคำต้นฉบับ NCCN ข้อห้าม BCS — เกมจึง **ไม่ใส่เลขหน้า ไม่ใส่ quote** จาก NCCN, ถ้อยคำในเกมอิงที่เจ้าของระบุ + เวอร์ชันที่ยืนยันจากภาพปก; ถ้าได้รหัสหน้าให้เพิ่มต่อท้าย ref
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 89 — แทนรอบ 88)
1. **เจ้าของ:** ดูผลในเกม; สั่ง commit/push (push main = deploy); ส่งภาพ/ path หน้า NCCN เพื่อเติมรหัสหน้า
2. **Claude (รอสั่ง):** commit+push; ลิงก์ทดลอง v18; notes; final review

## รอบที่ 90 (2026-11-05) — เจ้าของแจ้ง: "iPhone ไม่สามารถเลื่อนไปดูตัวเลือกได้" → วินิจฉัยแล้ว ยังไม่แก้โค้ด
- **งานที่ทำ (ยืนยันแล้วจากการวัด WebKit 390x844 isMobile+hasTouch, เคส hr_positive_early):** `.cs-opts` สูง 186px แต่ scrollHeight 382 (ต้องเลื่อน), `.cs-bottom` และ `.cs-opts` มี computed `pointer-events:none`; `elementFromPoint` ตรงช่องว่างระหว่างปุ่มคืน CANVAS (canvas มี `touch-action:none` + orbit ด้วย pointer events); `.cs-root` เป็น pointer-events:none และเปิด auto เฉพาะปุ่ม/.cs-result/.cs-chip/.cs-notice (`src/ui/styles.css` บรรทัด 26; บรรทัดเปิด auto ของ `.cs-bottom` มีเฉพาะ ≥900px บรรทัด 107)
- **สมมติฐานราก (ยังไม่ยืนยันบน iPhone จริง — Playwright จำลองการสัมผัสเลื่อนของ iOS ไม่ได้):** scroll container ที่เป็น pointer-events:none ทำให้ iOS ไม่ใช้เป็นเป้าเลื่อน/ลากบนช่องว่างตกไป canvas (orbit)
- **ข้อเสนอแก้ (ยังไม่ทำ):** ใน `@media (max-width:899px)` ให้ `.cs-bottom,.cs-opts {pointer-events:auto}` + `.cs-opts {touch-action:pan-y; overscroll-behavior:contain}`; เสี่ยงที่ต้องดู: บัง orbit ลากบริเวณเมนู
- **เอเจนต์:** สั่ง opus ตรวจอิสระ (อ่านอย่างเดียว) — ผลจะแจ้งเมื่อเสร็จ ไม่มีไฟล์ผลลัพธ์ในโปรเจกต์ (ผลอยู่ในแชต; สร้างใหม่ได้โดยสั่งตรวจ styles.css/caseScreen.ts/examRoom.ts ซ้ำ)
- ลบไฟล์วินิจฉัยชั่วคราว `tests/e2e/zz_diag_scroll.spec.ts` แล้ว (ไม่ได้ commit)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 90 — แทนรอบ 89 ที่ยังค้างรอ commit/push)
1. **Claude:** รอผล opus → แก้ CSS ตามที่ผ่านการตรวจ → เพิ่มเทส e2e (hit-test ช่องว่างใน .cs-opts ต้องไม่ใช่ CANVAS ที่ 390x844) → รัน e2e เต็มชุด
2. **เจ้าของ:** ทดสอบบน iPhone จริงหลัง deploy; สั่ง commit/push (push main = deploy) — รอบ 89 (NCCN ref) ยังไม่ commit/push ด้วยเช่นกัน
3. ค้างเดิม: รูป QA evidence, notes เคส, ลิงก์ทดลอง v18, เมนูใน logbook, final review
- **สถานะ:** เจ้าของสั่งให้ใช้ opus ตรวจงาน (2026-11-05) — กำลังรอผล

## รอบที่ 91 (2026-11-05) — แก้ตัวเลือกเลื่อนไม่ได้บน iPhone (แก้แล้ว ยังไม่ commit/push)
- **ผล opus ตรวจอิสระ (เจ้าของสั่ง "use opus ตรวจงาน"):** เห็นด้วยกับสาเหตุ (ช่องว่างใน `.cs-opts` ที่เป็น pointer-events:none ตกไป canvas ที่ `touch-action:none`; อาจรวมกรณี iOS ไม่เลื่อน container ที่เป็น pointer-events:none ด้วย — ยังไม่ยืนยัน) แต่ **ค้านข้อเสนอให้ `.cs-bottom` เป็น auto** (จะบัง orbit ทั้งครึ่งล่างจอ) → แก้เฉพาะ `.cs-opts`; แนะ drop `-webkit-overflow-scrolling` และไม่ใส่ `overscroll-behavior:contain`
- **แก้แล้ว:** `src/ui/styles.css` ท้ายกลุ่ม phone media (หลังบรรทัด ~99): `@media (max-width:899px){ .cs-opts{pointer-events:auto; touch-action:pan-y;} }` (≥900px ไม่เปลี่ยน)
- **เทสใหม่:** `tests/e2e/optionsScrollPhone.spec.ts` (390x844 hit-test ช่องว่างใน options ต้องไม่ใช่ CANVAS + เป็น scroll container + screenshot `production/qa/evidence/phone-options-scrolled-<project>.png`); **red/green ยืนยัน:** ล้มเมื่อถอด CSS ออก ผ่านเมื่อมี
- **ผลตรวจ (ยืนยันแล้ว):** layoutPhone + optionsScrollPhone + realCaseHrPositive ผ่าน 12/12 (chromium+webkit). ยังไม่ได้รัน e2e เต็มชุด/unit/tsc หลังแก้
- **ยังไม่ยืนยัน:** การเลื่อนด้วยนิ้วบน iPhone จริง (Playwright จำลองไม่ได้)
- **ข้อเสนอที่ opus ให้แต่ยังไม่ทำ (ต้องถามเจ้าของ):** ทำให้ `.cs-opts` เป็น scroll box เดียว (ลด nested scroll; `.cs-bottom` overflow4px) + แถบ fade บอกว่ามีตัวเลือกด้านล่าง (iOS ซ่อน scrollbar) — ตัวเลือก 4 จาก 7 อยู่นอกจอ ผู้เล่นอาจไม่รู้ว่าเลื่อนได้
- **ไฟล์:** `src/ui/styles.css` (แก้), `tests/e2e/optionsScrollPhone.spec.ts` (ใหม่); handoff รอบ 90 เป็นการวินิจฉัย — ถูกแทนด้วยรอบนี้
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 91 — แทนรอบ 90)
1. **Claude (รอสั่ง):** รัน e2e เต็มชุด + unit + tsc → commit รอบ 89 (NCCN ref) + รอบ 91 แยก commit → push (= deploy production ต้องได้คำสั่ง)
2. **เจ้าของ:** หลัง deploy ลองเลื่อนตัวเลือกบน iPhone จริง; ตอบว่าต้องการ fade cue / scroll box เดียวหรือไม่
3. ค้างเดิม: รูป QA evidence ที่เปลี่ยนจาก e2e (อย่า commit ปนกับงานเนื้อหา), notes เคส, ลิงก์ทดลอง v18, เมนูใน logbook, final review

## รอบที่ 92 (2026-11-05) — เจ้าของสั่ง "commit and push" → เสร็จ (LIVE)
- commit `86f0752` (styles.css, tests/e2e/optionsScrollPhone.spec.ts, handoff.md, รูป evidence `phone-options-scrolled-{chromium,webkit}.png`) → push `build/threejs-v1` → `origin main` ด้วยโทเคน gh ของ chagkrit; LIVE ยืนยัน: CSS production `/assets/index-Bn87vro_.css` มี `touch-action:pan-y`
- ตรวจก่อน push: tsc ผ่าน; unit 242/242; build+check:dist OK; e2e phone/HR+ 12/12. **ไม่ได้รัน e2e เต็มชุด** (เจ้าของสั่ง push เลย)
- ไม่ได้ commit (ตั้งใจ): รูป QA evidence ที่เปลี่ยนจาก e2e, `prototypes/playtest/fibroadenoma-playtest-artifact.html`
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 92 — แทนรอบ 91)
1. **เจ้าของ:** ลองเลื่อนตัวเลือกบน iPhone จริงที่ https://breast-disease-rpg.vercel.app (ถ้ายังเลื่อนไม่ได้ แจ้ง Claude → ขั้นถัดไปคือทำ `.cs-opts` เป็น scroll box เดียว); ตอบว่าต้องการแถบ fade บอกว่ามีตัวเลือกให้เลื่อนไหม
2. **Claude (รอสั่ง):** fade cue / scroll box เดียว; รัน e2e เต็มชุด; ค้างเดิม: จัดการรูป QA evidence, notes เคส, ลิงก์ทดลอง v18, เมนูใน logbook, final review

## รอบที่ 93 (2026-11-05) — เจ้าของยืนยันบน iPhone จริง: "เลื่อนได้" → ปิดเรื่อง
- **ยืนยันแล้ว (เจ้าของทดสอบบน iPhone จริง):** ตัวเลือกเลื่อนได้หลัง commit `86f0752` (LIVE) — สมมติฐานสาเหตุ (ช่องว่างใน `.cs-opts` ตกไป canvas) ถูกต้อง
- **ปิดแล้ว:** ข้อเสนอ "scroll box เดียว" ไม่จำเป็น ไม่ต้องทำ; แถบ fade cue เจ้าของยังไม่ได้ขอ (เสนอเป็นทางเลือกเท่านั้น)
- `fe643d4`/commit handoff รอบ 92–93 ยังไม่ push (เป็นเอกสาร; push = deploy)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 93 — แทนรอบ 92)
1. **Claude (รอสั่ง):** รัน e2e เต็มชุดที่ยังไม่ได้รันหลัง `86f0752`; จัดการรูป QA evidence (commit แยกหรือคืนค่า); notes เคส; ลิงก์ทดลอง v18; เมนูใน logbook; final review
2. **เจ้าของ:** ตัดสินว่าจะเอา fade cue ไหม; สั่ง push handoff เมื่อพร้อม

## รอบที่ 94 (2026-11-05) — เจ้าของสั่ง "ทำงานค้างทุกงาน" → ทำเสร็จเท่าที่ไม่ต้องตัดสินใจ/ไม่ใช่งานนอกโปรเจกต์
- **เสร็จ (ยืนยันแล้ว):** (1) e2e เต็มชุด **85 passed / 17 skipped / 0 failed** (10.9 นาที) หลัง `86f0752`; tsc ผ่าน; unit 242/242 (2) `docs/drafts/cases/hr_positive_early.notes.md` — เพิ่มกล่อง "ฉบับแก้ 3" ด้านบนทับเนื้อหา BCS เดิม (3) `docs/review/hr_positive_early.md` **สร้างใหม่ด้วย `npm run review -- hr_positive_early`** (ตารางตรงกับ JSON ปัจจุบันแล้ว; เดิมเป็นตารางเก่า) + คืนหมายเหตุแหล่งอ้างอิง NCCN ท้ายไฟล์ (เผลอถูกเขียนทับตอนสร้างใหม่ แล้วเติมกลับ) (4) `tools/reviewSheet.ts` — เพิ่มหัวข้อ "ผลเสียเฉพาะตัวเลือก" และ "แหล่งอ้างอิงเพิ่มเติม" (ตามข้อเสนอผู้ตรวจ opus) (5) `tests/e2e/optionsScrollPhone.spec.ts` — เพิ่มเช็ก `.cs-bottom` ต้อง click-through (padding ซ้ายต้อง hit CANVAS) เปลี่ยนชื่อเทสให้ตรงสิ่งที่ตรวจ; ผ่าน chromium+webkit
- **ลิงก์ทดลองเล่น v18 (LIVE, URL เดิม https://claude.ai/artifact/MYNTDoRvaehND4JQy5ohq5, "Anyone with the link"):** port `consequence` + `extra_references` + ซ่อนข้อความล่าช้าเมื่อมี consequence ลง `prototypes/playtest/template-artifact.html` (สำรอง v17 ที่ scratchpad `template-artifact.v17.html` ชั่วคราว) + banner วันที่ 2026-11-05; build ด้วย `python3 prototypes/playtest/build_artifact.py <root> prototypes/playtest` (ไฟล์ผลลัพธ์ `fibroadenoma-playtest-artifact.html` ไม่ commit — สร้างใหม่ได้); ตรวจ headless Chromium+WebKit 390/1280: BCS ตัวหลอกแสดงผลเสีย + ref NCCN ไม่มี JS error; **ยังไม่ยืนยันบน iPhone จริง**
- **ผล opus final review (read-only, ไม่พบบั๊กบล็อก/ XSS; ไม่ได้ตรวจ NCCN/ตำรา/บนอุปกรณ์จริง)** — ข้อที่ยังเปิด รอเจ้าของตัดสิน/สั่ง: (ก) ข้อความล่าช้า "ลุกลามไปต่อมน้ำเหลือง" ยังแสดงกับตัวหลอก ALND/ไม่ให้ยาต้านฮอร์โมน/ยาต้านฮอร์โมนอย่างเดียว/วินิจฉัยผิด — กับ ALND (over-treatment) อ่านแปลก (ข) consequence ของ `tx_bcs_no_rt` โทษเฉพาะขอบผ่าตัด ไม่พูดถึงการงดฉายรังสี (ค) กฎ "ซ่อนข้อความล่าช้าเมื่อมี consequence" ใช้ทุกเคสในอนาคต แม้ delay มาจากความผิดอื่น (ง) `caseLoader` ไม่ตรวจว่า consequence อยู่บน option ชนิด not_indicated เท่านั้น (จ) Run 3 ใน `tests/e2e/realCaseHrPositive.spec.ts:130-134` ไม่ assert consequence ของ `tx_bcs_no_rt`; ภาพ `06-summary-mastectomy-*` ถ่ายจากรอบ BCS (ป้ายชื่อคลาดเคลื่อน) (ฉ) `tools/check-dist.mjs` จับเฉพาะ `*.pdf`/"drafts" — `.md/.txt` หลุดเข้า `public/` ได้ (ช) สตริง ref NCCN ระบุเลขหน้า 845 ในข้อความ BCS ยังไม่ตรวจ
- **ไม่ได้ทำ (ตั้งใจ — ต้องสั่งก่อน):** push ใด ๆ (= deploy); เมนูลิงก์ใน logbook-surgery-website (เป็นอีก repo/โปรดักชัน ต้องหา repo + ได้คำสั่ง); แถบ fade บอกว่ามีตัวเลือกให้เลื่อน (เจ้าของยังไม่ตอบ); แก้ข้อ (ก)-(ช) (เป็นการตัดสินเนื้อหา/พฤติกรรมเกม)
- **commit (ในเครื่อง ยังไม่ push):** ดู `git log` — งานเนื้อหา/เอกสาร/เทส 1 ก้อน + รูป QA evidence ที่รีเฟรชจาก e2e แยกอีก 1 ก้อน (ย้อนได้ด้วย `git reset`)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 94 — แทนรอบ 93)
1. **เจ้าของ:** ลองลิงก์ v18 + เล่นเคส HR+ เลือก BCS ดูหน้าสรุป; ตอบ (ก) จะให้ข้อความล่าช้าแสดงกับตัวหลอก ALND ไหม (แนะนำ: ให้ ALND/ไม่ให้ยาต้านฮอร์โมน มี consequence ของตัวเองแทน), (ข) เพิ่มคำว่างดฉายรังสีใน consequence ของ `tx_bcs_no_rt` ไหม
2. **เจ้าของสั่ง push** เมื่อพร้อม (push main = deploy; มี commit ในเครื่อง 3–4 อัน: เอกสาร handoff 92/93, งานรอบ 94, รูป QA) — ก่อน push ควรรัน `npm run build && npm run check:dist`
3. **Claude (รอสั่ง):** เมนูลิงก์ไป breast-disease-rpg.vercel.app ใน logbook (ต้องหา repo ก่อน); fade cue; แก้ข้อ (ง)(จ)(ฉ) ของ opus (เล็ก ไม่กระทบผู้เล่น); ตรวจรหัสหน้า NCCN เมื่อเจ้าของส่ง PDF

## รอบที่ 95 (2026-11-05) — เจ้าของตัดสิน: "ALND: ควร, BCS เพิ่ม, Push เลย"
- **เจ้าของตัดสิน (ตอบคำถามรอบ 94):** (ก) ตัวหลอก ALND ให้มีผลเสียของตัวเองแทนข้อความล่าช้า "ลุกลามต่อมน้ำเหลือง" — ควร; (ข) ผลเสียของ BCS ไม่ฉายรังสีให้เพิ่มเรื่องงดฉายรังสี; (ค) push เลย
- **แก้แล้ว (`public/data/cases/hr_positive_early.json`):** `tx_mastectomy_alnd` เพิ่ม consequence "ภาวะแทรกซ้อนระยะยาวจาก ALND ที่ไม่จำเป็น: แขนบวม (lymphedema) ชา ปวดเรื้อรัง — พบน้อยลงมากเมื่อทำ SLNB แทน" หน้า 851 (ตรวจตำราด้วย pdftotext แล้ว: "Long-term morbidity, including lymphedema, numbness, and chronic pain, is greatly reduced" หลัง SLND เทียบ ALND); `tx_bcs_no_rt` consequence = recurrence จากหินปูนกระจาย (845) + จากไม่ฉายรังสีหลัง BCS (855 "adjuvant irradiation of the breast has been conclusively demonstrated to reduce the probability of a breast recurrence"); ตัวเลือกที่มี consequence ตอนนี้ 3: `tx_bcs_slnb_rt_et`, `tx_bcs_no_rt`, `tx_mastectomy_alnd`
- **ยังแสดงข้อความล่าช้าเดิม (ยังไม่ได้ตัดสิน):** `tx_mastectomy_no_et`, `tx_et_alone` และการวินิจฉัยผิด — ถ้าเจ้าของต้องการให้มี consequence ของตัวเอง (เช่น กลับเป็นซ้ำ/แพร่กระจายเมื่อไม่ได้ยาต้านฮอร์โมน) ให้สั่ง
- **เทส:** `tests/e2e/realCaseHrPositive.spec.ts` เพิ่ม assert Run 3 (consequence มี "ไม่ฉายรังสีหลัง BCS" + "หน้า 855", ไม่มี delay) และ Run 3b (ALND: -40, consequence "แขนบวม (lymphedema)", ไม่มี delay); ผ่าน chromium+webkit; tsc ผ่าน; unit 242/242
- `docs/review/hr_positive_early.md` สร้างใหม่แล้ว + หมายเหตุแหล่งอ้างอิงคืนท้ายไฟล์
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 95 — แทนรอบ 94)
1. **เจ้าของ:** ลองเลือก ALND และ BCS ไม่ฉายรังสีบนเว็บจริงดูหน้าสรุป; ตัดสินว่า `tx_mastectomy_no_et` / `tx_et_alone` ควรมี consequence ของตัวเองไหม
2. **Claude (รอสั่ง):** ลิงก์ logbook (ต้องหา repo + ได้คำสั่ง); fade cue (เจ้าของยังไม่ตอบ); ข้อ (ง)(จ)(ฉ) ของ opus (เล็ก); ตรวจรหัสหน้า NCCN เมื่อเจ้าของส่ง PDF

## รอบที่ 96 (2026-11-20) — เจ้าของสั่ง: หน้าสรุปต้องมี "ข้อที่ตอบผิด" + "ขั้นตอนที่ควรทำ 1,2,3,4…" (ออกแบบแล้ว ยังไม่ได้เขียนโค้ด)
- **เจ้าของสั่ง:** นอกจากประเด็นตาม textbook ให้หน้าสรุปบอกข้อที่ตอบไม่ถูกต้อง และขั้นตอน 1,2,3,4… ที่ควรทำในเคสนั้น; ตอบคำถามแล้วว่า "แสดงทุกครั้ง" (ไม่ซ่อน/ไม่พับ)
- **ออกแบบ (ยืนยันแล้วว่าไม่ต้องเขียน JSON เพิ่ม):** `docs/superpowers/specs/2026-11-20-summary-wrong-answers-and-steps-design.md` — เหตุผลข้อผิดใช้ `result_th` ของตัวเลือก; ขั้นตอนมาจากตัวเลือก `required` เรียงตาม stage แล้ว `requires_before`; `acceptable` ไม่แสดงในขั้นตอน; ส่วนใหม่แทนหัวข้อ "สิ่งที่ควรทบทวน" เดิม; ไม่แก้กติกาคะแนน
- **ไฟล์ที่จะแก้:** `src/rules/caseSession.ts`, `src/ui/summaryScreen.ts`, `src/ui/styles.css`, unit + e2e ของหน้าสรุป
- **ผู้ทำ:** Claude (Sonnet medium ลงมือ, Opus medium ตรวจ). **ต้องให้เจ้าของ:** อนุมัติข้อความภาษาไทยของหัวข้อใหม่ ("สิ่งที่คุณตอบไม่ถูกต้อง", "ขั้นตอนที่ควรทำในเคสนี้"); ยังไม่ push (6 commit ในเครื่องยังค้าง)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 96 — แทนรอบ 95)
1. Claude: เขียนแผน → ทำโค้ด+เทส → opus review → ให้เจ้าของลองเล่นดูหน้าสรุปทั้ง 5 เคส
2. เจ้าของ: อนุมัติข้อความไทย; ตัดสินว่า `tx_mastectomy_no_et`/`tx_et_alone` ควรมี consequence ไหม (ค้างจากรอบ 95)
3. หลังเสร็จจึง push รวม (push = deploy ต้องมีคำสั่ง); ค้างอื่น: ลิงก์ logbook, fade cue, ข้อ (ง)(จ)(ฉ) ของ opus, รหัสหน้า NCCN

## รอบที่ 97 (2026-11-20) — ทำโค้ด "ข้อที่ตอบผิด + ขั้นตอนที่ควรทำ" เสร็จ (commit be5880b, fa84f9a; ยังไม่ push); opus review กำลังรัน
- **เสร็จ (ยืนยันแล้ว):** `src/rules/correctSteps.ts` (ใหม่), `src/rules/caseSession.ts` (outcome เพิ่ม `review[]` + `chosen_ids`; ไม่แตะกติกาคะแนน), `src/ui/summaryScreen.ts` + `styles.css` (หัวข้อ "สิ่งที่คุณตอบไม่ถูกต้อง" แทน "สิ่งที่ควรทบทวน" + รายการ `<ol>` "ขั้นตอนที่ควรทำในเคสนี้" ✓/✗ แสดงทุกครั้ง), unit tests ใหม่ (correctSteps 4, session review 5, summary 3), e2e 5 เคสเพิ่มเช็กจำนวนขั้นตอน (7/7/9/9/9) และข้อความ out-of-order เปลี่ยนเป็น 'ต้องทำ'
- **ผลทดสอบ:** tsc สะอาด; unit 204/204 (ไม่รวมเทสไฟล์โมเดล glb); e2e chromium 14/14 — **ยังไม่ได้รัน webkit และยังไม่ได้รัน unit เทสไฟล์โมเดลในโฟลเดอร์จริง**
- **ข้อควรระวัง:** รัน vitest/playwright ในโฟลเดอร์ Google Drive ไม่ได้ (worker start timeout) → ใช้สำเนาในเครื่อง `/private/tmp/claude-501/-Users-chagkrit/f9a258e9-e927-4284-ae45-b93369779a02/scratchpad/rpg` (ชั่วคราว; สร้างใหม่: คัดลอก src tests tools public package*.json config แล้ว `npm ci --ignore-scripts`; e2e ต้องมี public/models+fonts และ production/qa/evidence); ตอนแรกไม่ได้เห็น RED จริงของเทส session (เห็นเฉพาะ import ล้มของ correctSteps/summary)
- **ตัดสินเอง (ruling):** ส่ง `chosen_ids` ผ่าน outcome แทนพารามิเตอร์ใหม่ของ mountSummary (game.ts ไม่ต้องแก้); เหตุผลข้อ out_of_order = "ต้องทำ X ก่อน", ข้อ wrong/missed = result_th ของตัวเลือก
- **ข้อความไทยรออนุมัติ:** "สิ่งที่คุณตอบไม่ถูกต้อง", "ขั้นตอนที่ควรทำในเคสนี้", "ไม่มีข้อที่ตอบผิด"
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 97 — แทนรอบ 96)
1. Claude: รอผล opus review → แก้เฉพาะข้อ Critical/Important → รัน webkit
2. เจ้าของ: ลองเล่นหน้าสรุปทั้ง 5 เคส + อนุมัติข้อความไทย; ตัดสิน consequence ของ `tx_mastectomy_no_et`/`tx_et_alone`
3. จากนั้นสั่ง push รวม (8 commit ในเครื่อง; push = deploy) — ก่อน push รัน `npm run build && npm run check:dist`

## รอบที่ 98 (2026-11-20) — opus review เสร็จ + แก้รอบเดียว (Important 2 ข้อ)
- **opus review (อ่านอย่างเดียว; ไม่ได้รันเทส/ไม่ได้ตรวจเนื้อหาการแพทย์/ไม่ได้ดูบนมือถือจริงหรือ webkit):** ลำดับขั้นตอน 5 เคสถูก (7/7/9/9/9), กติกาคะแนนไม่เปลี่ยน, ไม่มี XSS
- **แก้แล้ว (RED→GREEN; unit 207/207, tsc สะอาด, e2e chromium 14/14):** (1) DCIS เลือก `tx_mastectomy_slnb` (acceptable) แล้วขั้นตอนรักษาถูกติ๊ก ✓ ตาม `treatment_correct`/`diagnosis_correct` (เดิมขึ้น ✗ ขัดกับ "ถูกต้อง") (2) ข้อที่ลืมทำใช้ข้อความคงที่ `MISSED_REASON_TH` "ขั้นตอนนี้จำเป็นในเคสนี้ แต่ยังไม่ได้ทำ" แทนผลตรวจ; เพิ่ม badge มองเห็นได้ "ตอบผิด"/"ทำผิดลำดับ"/"ไม่ได้ทำ"
- **ข้อเล็กที่เลื่อน (ledger):** ขาดการแสดง "ยังไม่ได้เลือกวินิจฉัย" ใน review (มีแค่บรรทัดผลการวินิจฉัย + ✗); ลำดับ review ตอน budget-out ใส่การรักษาก่อน; dedupe ไม่เคยถูกกระตุ้น (ไม่มีเทสจริง); `outcome.reasons` ไม่มีใครอ่านแล้ว; ยังไม่มีเทส 390px ของหน้าสรุป/e2e budget-out ไม่เช็ก ✗; e2e out-of-order เช็กแค่ 'ต้องทำ'; ไม่มี e2e DCIS acceptable treatment (มี unit)
- **ข้อความไทยรออนุมัติ:** หัวข้อ 2 + "ไม่มีข้อที่ตอบผิด" + badge 3 อัน + "ขั้นตอนนี้จำเป็นในเคสนี้ แต่ยังไม่ได้ทำ"
- **หมายเหตุ:** playwright รันในโฟลเดอร์ Drive ได้ (ช้า ~5 นาที) แต่ vitest ไม่ได้ → ใช้สำเนา scratchpad; รูป QA ใน production/qa/evidence ถูกรีเฟรชจากรันนี้ (chromium เท่านั้น)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 98 — แทนรอบ 97)
1. เจ้าของ: เล่นหน้าสรุป 5 เคส (ควรลองบนมือถือ — หน้าสรุปยาวขึ้น) + อนุมัติข้อความไทยข้างบน
2. Claude (รอสั่ง): รัน webkit e2e; เทสมือถือหน้าสรุป; แก้ข้อเล็กที่เลื่อน
3. ค้างจากก่อนหน้า: consequence ของ `tx_mastectomy_no_et`/`tx_et_alone`; จากนั้นสั่ง push (commit ในเครื่องยังไม่ push; ก่อน push รัน `npm run build && npm run check:dist`)

## รอบที่ 99 (2026-11-20) — webkit + เทสมือถือหน้าสรุปเสร็จ
- **ผล (ยืนยันแล้ว):** e2e webkit 14/14 (realCase×5 + flow); เพิ่ม assert 390px ใน `tests/e2e/realCaseHrPositive.spec.ts` (ขั้นตอน 9 ข้อไม่ล้นแนวนอน, panel ไม่ overflow) ผ่านทั้ง chromium และ webkit
- **ยังไม่ได้ทำ/ยังไม่ยืนยัน:** ดูบนมือถือจริง (ความยาวหน้าสรุป); unit เทสไฟล์โมเดล glb ในโฟลเดอร์จริง; ข้อเล็กที่เลื่อนไว้ (รอบ 98)
### ข้อเสนอแนะล่าสุดของ Claude / ขั้นถัดไป (อัปเดตรอบที่ 99 — แทนรอบ 98)
1. เจ้าของ: เล่นหน้าสรุปบนมือถือ + อนุมัติข้อความไทย (รายการรอบ 98) + ตัดสิน consequence ของ `tx_mastectomy_no_et`/`tx_et_alone`
2. เจ้าของสั่ง push เมื่อพร้อม (push = deploy; ก่อน push รัน `npm run build && npm run check:dist`)
3. Claude (รอสั่ง): แก้ข้อเล็กที่เลื่อน; ลิงก์ logbook; fade cue; รหัสหน้า NCCN
