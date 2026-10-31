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

- ห้าม push/deploy/แชร์จนเจ้าของสั่ง; commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01PFJ12XK3gK8L9nyux1q7Q3` (ถ้า session ใหม่ได้ trailer ใหม่จากระบบ ให้ใช้ของ session ใหม่)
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
