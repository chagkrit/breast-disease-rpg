# บันทึกสำหรับเจ้าของ: ร่างเคสมะเร็งเต้านมระยะเริ่มต้นชนิด HR+ / HER2− (`hr_positive_early`) — ฉบับแก้ 2b (เจ้าของอนุมัติ 2026-11-02)

> ## ⚠ ฉบับแก้ 3 (2026-11-03 ถึง 11-05, รอบ handoff 82–89) — **ทับเนื้อหาด้านล่างที่ขัดกัน (เฉพาะ BCS/mammogram/ผลเสีย/อ้างอิง)**
> เนื้อหาปัจจุบันอยู่ที่ `public/data/cases/hr_positive_early.json` (commit `d8b1260`, `5ece044`, `88e98c7`, `83a8fb3`); เอกสารตรวจ `docs/review/hr_positive_early.md` อัปเดตแล้ว
> 1. **เจ้าของสั่ง:** mammogram พบ fine pleomorphic microcalcifications กระจายทั่วเต้านมขวา (diffuse) นอกจากก้อน spiculated 3 ซม. (ยัง BI-RADS 5) → เป็นข้อห้ามสัมบูรณ์ของ BCS
> 2. **เฉลยใหม่:** `correct_treatment_id` = `tx_mastectomy_slnb_et` (required, หน้า 845); `tx_bcs_slnb_rt_et` = not_indicated (ตัวหลอกหลัก); `tx_bcs_no_rt` = not_indicated; `tx_bcs_alnd`/`tx_bcs_no_et` ถูกแทนด้วย `tx_mastectomy_alnd` (851) / `tx_mastectomy_no_et` (839) เป็น not_indicated — **ข้อ 0 ข้อ 4 และตารางด้านล่างที่ระบุ BCS = required ล้าสมัย**
> 3. **แหล่งของข้อห้าม:** ตำรา Sabiston บทนี้ไม่มีประโยคระบุ diffuse microcalcification เป็นข้อห้าม BCS โดยตรง — เป็นการตัดสินของเจ้าของ อิง NCCN Breast Cancer Version 9.2026 (22 ต.ค. 2026) ที่เจ้าของระบุ; **ยังไม่ตรวจรหัสหน้า/ถ้อยคำต้นฉบับ NCCN** (ต้องล็อกอิน) จึงไม่ใส่เลขหน้า/quote ในเกม
> 4. **กลไกใหม่:** `consequence {text_th, source_page}` ต่อตัวเลือก (BCS ตัวหลอกแสดง "ผลเสีย: มะเร็งกลับเป็นซ้ำที่เต้านมข้างเดิม" และซ่อนข้อความ delay ทั่วไป) และ `extra_references` ระดับเคส (แสดง ref NCCN ในหน้าสรุป)
> 5. **ยังไม่ได้เพิ่ม:** ตัวเลือก stereotactic biopsy ยืนยันขอบเขตหินปูน (เจ้าของไม่ได้ขอ)

**เจ้าของอนุมัติ 2026-11-02** — ย้ายไฟล์เคสไป `public/data/cases/hr_positive_early.json` และใส่ใน `public/data/cases/index.json` แล้ว (ไม่แก้เนื้อหาทางการแพทย์; บรรทัด "สถานะ" ด้านล่างเป็นของเดิมก่อนอนุมัติ); ไฟล์นี้เก็บเป็นบันทึกประกอบ

**สถานะ:** ฉบับแก้ 2 (2026-11-02, ตามการตัดสินของเจ้าของ + ข้อเสนอของผู้ตรวจ PDF) — รอเจ้าของอนุมัติขั้นสุดท้าย; เกมยังโหลดเคสนี้ไม่ได้ (ยังไม่อยู่ใน `public/data/cases/` และ `index.json`)

## 0. ฉบับแก้ 2 (2026-11-02) — การตัดสินของเจ้าของ + ข้อเสนอของผู้ตรวจ PDF

ผู้ตรวจ PDF อิสระ (`.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/hr_positive_early-verification.md`): **SUPPORTED 41/41**, ไม่มีข้อต้องแก้; เห็นด้วยกับเส้นทางการรักษา

**การตัดสินของเจ้าของ (2026-11-02)**
1. **Q1 + Q14 ปิด:** ผู้ป่วยและผลพยาธิที่แต่งคงตามร่าง (58 ปี หมดประจำเดือน ก้อน 3 ซม. cN0; IDC grade 2 Nottingham 6, ER 90% PR 70% HER2 ลบ IHC 1+ Ki-67 10%) — **รวมถึงคำว่า "ชนิดไม่จำเพาะ" (no special type) ในผล CNB ซึ่งเป็นคำที่แต่งขึ้น ไม่มีในบทที่ 68**
2. **Q2 ปิด:** diagnostic mammography = **BI-RADS 5** และอัลตราซาวนด์ = **BI-RADS 5**; ต่อมน้ำเหลืองรักแร้ในผลอัลตราซาวนด์ = ประโยคสิ่งที่พบเท่านั้น ไม่มีหมวด BI-RADS แยก (ไม่เปลี่ยนข้อความ)
3. **Q3 ปิด:** `ex_nodes` คง **required** — เจ้าของ: "ข้อจำเป็นเฉพาะเคสมะเร็ง" (required ในเคสมะเร็งที่คลำได้ก้อน) เหตุผล: สถานะต่อมน้ำเหลืองทางคลินิก (cN0) ใช้จัดระยะและตัดสินการตรวจ CT/bone scan (843) และ SLNB vs ALND (851; 850 "management of the clinically positive versus the clinically negative axilla differs substantially") — **เคสก่อนหน้า (fibroadenoma, abscess, papilloma, DCIS) คง `ex_nodes` = acceptable ตามเดิม**
4. **Q5 + Q6 ปิด:** **ตัดวลีเคมีบำบัดออกจากป้ายแผนการรักษาทุกข้อ** ป้ายทุกแผนเขียนคู่ขนานและสั้น (≤2 บรรทัดบนมือถือ); การตัดสินใจเรื่องเคมีบำบัดอยู่ใน result_th ของแผนที่เป็นคำตอบ และใน summary ข้อ 10 ด้วยถ้อยคำ "พิจารณาเคมีบำบัดตามอายุ ความเสี่ยง (รวมถึงขนาดก้อน) และ Oncotype DX" (858, ตามข้อเสนอ 4 ของผู้ตรวจ); **ไม่แต่งค่า recurrence score** — ป้ายใหม่:
   - required `tx_bcs_slnb_rt_et`: "ผ่าตัดสงวนเต้า (BCS) + sentinel node biopsy → ฉายรังสีเต้านม + ยาต้านฮอร์โมน"
   - acceptable `tx_mastectomy_slnb_et`: "ผ่าตัดเต้านมออกทั้งเต้า (mastectomy) + sentinel node biopsy + ยาต้านฮอร์โมน" (result_th เพิ่มวงเล็บเคมีบำบัดเช่นเดียวกับแผน BCS)
   - not_indicated `tx_bcs_no_rt`: "BCS + sentinel node biopsy + ยาต้านฮอร์โมน แต่ไม่ฉายรังสี"
   - not_indicated `tx_bcs_alnd`: "BCS + เลาะต่อมน้ำเหลืองรักแร้ (ALND) → ฉายรังสี + ยาต้านฮอร์โมน"
   - not_indicated `tx_bcs_no_et`: "BCS + sentinel node biopsy → ฉายรังสี แต่ไม่ให้ยาต้านฮอร์โมน"
   - not_indicated `tx_et_alone`: "ให้ยาต้านฮอร์โมนอย่างเดียว ไม่ผ่าตัด" (ไม่เปลี่ยน)

**ข้อเสนอของผู้ตรวจที่ใช้**
5. (ข้อเสนอ 1) result_th ของ `tx_bcs_slnb_rt_et` เพิ่มประโยค "มะเร็งเต้านมระยะเริ่มต้นเริ่มด้วยการผ่าตัดเอาก้อนออกพร้อมผ่าตัดประเมินต่อมน้ำเหลือง" — 843 "surgery would be the first intervention, with resection of the tumor and surgical staging of the regional lymph nodes" (source_page คง 858)
6. (ข้อเสนอ 2) เพิ่ม 863 เป็นหลักฐานรองของ `tx_bcs_no_rt` และ `tx_bcs_alnd` (ในบันทึกเท่านั้น): "patients either 65 or 70 years of age or older with hormone receptor–positive, HER2-negative tumors" และ "avoid routine SLND in clinically node-negative females 70 years or older" — ตำรายอมงดฉายรังสี/งด SLNB เฉพาะอายุ ≥65–70 ปี ผู้ป่วย 58 ปีจึงไม่เข้าเกณฑ์
7. (ข้อเสนอ 4) ถ้อยคำเคมีบำบัดตามข้อ 4 ข้างบน; (ข้อเสนอ 5) ระบุ "ชนิดไม่จำเพาะ" ว่าแต่งขึ้นในข้อ 1; ข้อเสนอ 3 (ถ้อยคำ "ผู้ป่วยมะเร็งเต้านมที่…" ใน `od_staging_ct_bone`) **ไม่เปลี่ยน** — ผู้ตรวจระบุว่าใช้ได้ทั้งสองแบบ

**ค่าเริ่มต้นของ Claude (เจ้าของเปลี่ยนได้)**
- Q4: `hx_metastatic` คง acceptable (823 เป็นประโยคมีเงื่อนไข เหมือน DCIS)
- Q7: delay_outcomes คง `[]` (ไม่มีประโยคในบท — เหมือน fibroadenoma และ papilloma)
- Q8: ไม่ใส่ `requires_before` ระหว่าง mammography กับอัลตราซาวนด์ (คง CNB ← US ที่เดียว)
- Q9: งบ 13 = required 9 + เผื่อ 4 (ตรวจซ้ำแล้ว: required ยังเป็น 9)
- Q10: ไม่ใส่ตัวเลือก neoadjuvant
- Q11: อัลตราซาวนด์คง required
- Q12: คง `hx_rt_contraindication` เป็น acceptable
- Q13: ตัวหลอกการรักษา 4 ข้อ + mastectomy acceptable คงตามร่าง (เปลี่ยนเฉพาะป้ายตามข้อ 4)

**ตัวเลขฉบับแก้ 2 (ไม่เปลี่ยน):** ตัวเลือก 27; required 9 (1/3/3/1/1); acceptable 7; not_indicated 11; summary 10; งบ 13; `requires_before` 1; delay_outcomes 0

**จำลองใหม่ (CaseSession + `public/data/tuning.json`):** ดูข้อ 8 (ตัวเลขเท่าเดิมทุกเส้นทาง)

> ข้อ 1–9 ด้านล่างเป็นร่างแรก (แก้แถวที่เปลี่ยนแล้ว) ส่วนที่ขัดกับข้อ 0 ให้ถือข้อ 0

ไฟล์เคส: `docs/drafts/cases/hr_positive_early.json`
เอกสารตรวจ: `docs/review/hr_positive_early.md` (สร้างด้วย `npm run review -- hr_positive_early --draft`)
แหล่งอ้างอิง: Sabiston 22nd ed., Ch.68 "Diseases of the breast" — เลขหน้าในเคสคือ **เลขหน้าพิมพ์** (หน้า PDF = หน้าพิมพ์ − 818)
หน้าที่ใช้: 823–825 (ซักประวัติ/ตรวจร่างกาย), 826–827 (diagnostic mammography, US, Fig 68.7A), 828 (Table 68.2 BI-RADS; FNA), 829 (CNB / US guidance / clip; excisional biopsy), 839 (IDC, grade, ER/PR/HER2), 841 (luminal A, Oncotype DX), 842–843 (ตัวอย่างการจัดระยะ 3 ซม. = cT2; CT/bone scan; ผ่าตัดเป็นส่วนสำคัญ), 845 (BCT = BCS + RT เทียบเท่า mastectomy; Box 68.4 ข้อห้ามฉายรังสี), 849 (ข้อบ่งชี้ mastectomy), 850–851 (cN0 → SLNB มาตรฐาน; ALND = ที่มาหลักของภาวะแทรกซ้อน), 853 (SOUND cT1N0 — เหตุที่เลือกก้อน 3 ซม.), 854 (นิยาม DCIS), 855 (RT หลัง BCS เป็นมาตรฐาน; กลุ่มงดฉายรังสี >70 ปี), 856 (T1–2N0 หลัง mastectomy ไม่ต้องฉายรังสี), **857–858 (Oncotype DX, Fig 68.15, TAILORx — หัวใจของแผนการรักษา)**, 860–861 (tamoxifen, aromatase inhibitor), 862 (inflammatory)
วิธีตรวจ: อ่านข้อความ pdftotext ทุกหน้าข้างต้น; quote_en ของ summary ทั้ง 10 ข้อ และข้อความอ้างอิงทุกข้อในบันทึกนี้ ตรวจด้วยสคริปต์ว่าทุกท่อนที่คั่นด้วย "…" อยู่ในข้อความหน้านั้นจริงและยาว ≤20 คำ (ผ่านทั้งหมด) — ข้อสังเกตการพิมพ์: PDF แสดง ">" เป็น "." (เช่น ".95%") และ "1+" เป็น "11" (HER2 "0 or 11") เป็นปัญหาฟอนต์ของ PDF ไม่ใช่ข้อความต่าง

**ตัวเลข:** ตัวเลือก **27**; required **9** (ซักประวัติ 1, ตรวจร่างกาย 3, สั่งตรวจ 3, วินิจฉัย 1, รักษา 1); acceptable 7 (ซักประวัติ 6, รักษา 1); not_indicated 11 (ซักประวัติ **0**, ตรวจร่างกาย 1, สั่งตรวจ 3, วินิจฉัย 3, รักษา 4); summary **10**; งบ **13** (required 9 + เผื่อ 4); `requires_before` 1 ที่; delay_outcomes **ว่าง** (Q7)

**การตัดสินของเจ้าของที่ใช้ในร่างนี้:** วิธีเจาะชิ้นเนื้อ "ตามตำรา" มีตัวเลือก required เดียว (2026-11-02, จากเคส DCIS); **การรักษาเป็นตัวเลือกเดียวที่รวมแผนทั้งหมด** (2026-11-02); ผลตรวจภาพ = สิ่งที่พบ + หมวด BI-RADS เท่านั้น ไม่มีประโยคหัตถการ/การดูแล; summary ≤10 ข้อ; ไม่ใส่ข้อความอ้างอิงตำราใน summary (หน้าสรุปแสดงเองแล้ว)

---

## ข้อจำกัดสำคัญของตำราสำหรับเคสนี้ (อ่านก่อน)

ตำราให้แผนการรักษาของมะเร็ง ER/PR บวก HER2 ลบ ระยะ T1–2 N0–1 ไว้ใน **Fig 68.15 (858)**: ผ่าตัด → "Adjuvant endocrine therapy, with chemotherapy based on age and risk factors (including tumor size and Oncotype Dx recurrence score)"
- **ปัญหา:** ตอนผู้เล่นเลือกแผน ยังไม่รู้ผลต่อมน้ำเหลืองทางพยาธิ (รู้หลัง SLNB) และยังไม่มี recurrence score — TAILORx (858) "chemotherapy is not recommended for … node-negative disease and recurrence scores of less than 25 for females over 50" ใช้ได้หลังผ่าตัดเท่านั้น
- **ทางออก (ฉบับแก้ 2, เจ้าของ Q5/Q6):** ป้ายแผนการรักษา**ทุกข้อไม่มีวลีเคมีบำบัด**; result_th ของแผนที่เป็นคำตอบและ summary ข้อ 10 เขียนว่า "พิจารณาเคมีบำบัดตามอายุ ความเสี่ยง (รวมถึงขนาดก้อน) และ Oncotype DX" พร้อม TAILORx; ไม่ใส่ตัวหลอก "เพิ่มเคมีบำบัด" เพราะตำราไม่ได้บอกว่าผิดสำหรับผู้ป่วยที่ยังไม่รู้ score; ไม่แต่งค่า recurrence score
- ~~ร่างแรก: ป้ายลงท้ายด้วย "(เคมีบำบัดพิจารณาตาม Oncotype DX)" ในแผนที่ผ่าตัดทุกแผน ยกเว้น `tx_bcs_alnd`~~ (ถูกแทนที่ในฉบับแก้ 2)

**ตำราไม่ได้ระบุ** (จึงไม่เขียนเป็นข้อความตำรา): นิยามขนาด T1/T2 (มีเพียงตัวอย่าง 3 ซม. = cT2 ใน 842–843), หมวด BI-RADS ของมะเร็งชนิดลุกลาม, ค่า Ki-67 ที่ถือว่า "ต่ำ" (841 บอกเพียง "low levels of Ki-67" ของ luminal A), ผลเสียของการรักษาล่าช้า, ว่า Oncotype DX ส่งตรวจจากชิ้น CNB ได้หรือไม่

## 1. รายละเอียดที่แต่งขึ้นเอง (ไม่ใช่ข้อมูลทางการแพทย์)
- ชื่อ "คุณสมศรี (นามสมมติ)" อายุ 58 ปี เจ้าของร้านขายผ้า; ถ้อยคำผู้ป่วยทั้งหมด
- ชื่อเคส "ก้อนที่เต้านมขวาของผู้ป่วยหญิง 58 ปี" (รูปแบบเดียวกับเคส fibroadenoma) — ไม่บอกคำวินิจฉัย
- ข้าง = ขวา (ตรงกับข้างเริ่มต้นของฉาก 3 มิติ); ผู้ป่วยอยู่ในชุดคลุม ผลเป็นข้อความเท่านั้น ไม่มีภาพ

## 2. รายละเอียดทางคลินิกที่ผู้สร้างเลือก (ขออนุมัติทีละข้อ — Q1)

| รายละเอียด | ค่าที่เลือก | เหตุผล / หน้า |
|---|---|---|
| รูปแบบโรค | คลำพบก้อนเอง ไม่มีอาการอื่น | 839 "IDC … tends to grow as a cohesive mass … often palpable as a discrete lump" |
| **ขนาด 3 ซม.** | เลือกเพื่อให้เป็น **cT2** | ตำราไม่ให้นิยามขนาด T แต่ตัวอย่างใน 842–843 ระบุก้อน "3-cm" เป็น "cT2" — **และเพื่อหลีกเลี่ยง SOUND (853)** ซึ่งพบว่าการงดผ่าตัดต่อมน้ำเหลืองใน "cT1N0" ที่ US รักแร้ปกติ "not inferior" — ถ้าก้อน ≤2 ซม. การไม่ทำ SLNB จะกลายเป็นทางเลือกที่ตำรารับรอง ทำให้คำตอบกำกวม |
| **อายุ 58 ปี หมดประจำเดือนตอน 51** | — | (ก) ต่ำกว่า 70 → ไม่อยู่ในกลุ่มที่งดฉายรังสีได้ (855) ทำให้ "ไม่ฉายรังสี" เป็นตัวหลอกที่มีหลักฐาน; (ข) เกิน 50 → ตรงเกณฑ์ TAILORx ที่ไม่แนะนำเคมีบำบัดเมื่อ score <25 (858); (ค) หมดประจำเดือน → ใช้ aromatase inhibitor ได้ (861 "used only in postmenopausal females") |
| ซักประวัติ | ก้อนไม่เจ็บ 1 เดือน; แมมโมแกรมปกติ 3 ปีก่อน; ไม่มีประวัติครอบครัว; ไม่มีอาการแพร่กระจาย; ไม่มีโรคประจำตัว/ไม่เคยฉายรังสี | ผลที่แต่ง ตามหัวข้อที่ตำราให้ถาม (823–824); ไม่มีประวัติครอบครัวเพื่อไม่ให้เคสเบี่ยงไปเรื่อง BRCA/bilateral mastectomy (843); ไม่มีข้อห้ามฉายรังสีตาม Box 68.4 (845) เพื่อให้ BCS ทำได้ |
| ตรวจดู | ไม่มีผิวหนังบุ๋ม peau d'orange แดง หรือแผล หัวนมปกติ | **ตั้งใจไม่ใส่ผิวหนังบุ๋ม** — 862 นับ "skin involvement, ulceration or satellite skin nodules" เป็น locally advanced และ peau d'orange เป็นลักษณะของ inflammatory (824) |
| ตรวจคลำ | ก้อนแข็ง ~3 ซม. ขอบไม่ชัด ดึงรั้งเนื้อเยื่อรอบข้าง ไม่ติดผิวหนัง/กล้ามเนื้อ ที่ 10 นาฬิกา; เต้านมขนาดปานกลาง | 825 "Carcinoma is typically firm but less circumscribed, and moving a carcinoma produces a drag of adjacent tissue"; "whether they are fixed to the skin or underlying musculature" — ขนาดเต้านมปานกลางเพื่อให้ BCS ทำได้ (845 อัตราส่วนก้อนต่อเต้านม) |
| ต่อมน้ำเหลือง | คลำไม่พบ (cN0) | 850 cN0 = ไม่มีต่อมน้ำเหลืองที่ผิดปกติจากการตรวจร่างกายหรือภาพ |
| Diagnostic mammography | density B; ก้อน spiculated 3 ซม. ตรงตำแหน่งที่คลำ ไม่มีหินปูน/รอยโรคอื่นทั้งสองข้าง — **BI-RADS 5** | 827 Fig 68.7A "density with spiculated borders … suggests a malignancy"; 826 density A–D; 843 "Thorough imaging of the ipsilateral and contralateral breast is performed to look for areas of concern" (ไม่มีรอยโรคอื่น → ไม่ใช่ multicentric ซึ่ง 845 มักต้อง mastectomy); BI-RADS = ข้อ 5, Q2 |
| อัลตราซาวนด์เต้านม + รักแร้ | ก้อน solid irregular spiculated hypoechoic taller-than-wide มี acoustic shadowing 3.0 ซม. — **BI-RADS 5**; ต่อมน้ำเหลืองรักแร้ปกติ | 826 "irregular, spiculated, hypoechoic, more "tall" than "wide," and with acoustic shadowing"; 826 US ใช้ "characterizing the lymphatic basins" |
| ผล CNB | IDC (no special type) ลุกลามเข้า stroma, grade 2 (Nottingham 6), ER 90%, PR 70%, HER2 negative (IHC 1+), Ki-67 10% | **ผลที่แต่ง** — 839 "Those routinely reported are ER, PR, and HER2"; Nottingham 6–7 = grade 2; ER/PR >1% = บวก; HER2 IHC "0 or 1+" = ลบ; ER 90% สูงกว่าช่วง "low ER expression" 1%–10% (839) ชัดเจน; ลักษณะรวมเข้ากับ luminal A (841 "strongly ER-positive … negative HER2 … low to intermediate grade, and low levels of Ki-67") — ตำราไม่กำหนดค่า Ki-67 (Q14) |
| **Grade 2 / Ki-67 ต่ำ** | — | เลี่ยงลักษณะ "high-risk" ที่ทำให้ neoadjuvant หรือเคมีบำบัดเป็นคำตอบ (858 footnote "neoadjuvant … can be considered for high-risk"); monarchE (861) ใช้ grade 3 / Ki-67 ≥20% เป็นเกณฑ์เสี่ยงสูงใน node-positive เท่านั้น |

## 3. ตัวเลือกทั้งหมด (27 ข้อ) — ป้าย หน้า ข้อความต้นฉบับ (≤20 คำ)

| id | ขั้น | ป้าย | หน้า | ข้อความต้นฉบับ / เหตุผล |
|---|---|---|---|---|
| hx_mass | history | **required** | 823 | "If a mass is present … asked how long it has been present and whether it has grown" |
| hx_other_symptoms | history | acceptable | 823 | "asked about the history of a mass, breast pain, nipple discharge, swelling of the breast, and any skin changes" |
| hx_prior_breast | history | acceptable | 823 | "prior breast conditions, including prior breast imaging and biopsies performed and their pathologic findings" |
| hx_reproductive | history | acceptable | 823 | "age at menarche; age at menopause; history of pregnancies, including age at first full-term pregnancy; lactation" — สถานะหมดประจำเดือนสำคัญต่อการเลือกยา (861) แต่ป้ายการรักษาไม่บังคับชนิดยา จึงไม่ตั้ง required |
| hx_family | history | acceptable | 824 | "any cancer, but especially of the breast and ovaries" |
| hx_metastatic | history | acceptable (**Q4**) | 823 | "If a cancer diagnosis is suspected, inquiries about constitutional symptoms, bone pain, headaches, weight loss" — คงเป็น acceptable เหมือนเคส DCIS ที่เจ้าของอนุมัติ (ประโยคมีเงื่อนไข "if suspected") |
| hx_rt_contraindication | history | acceptable (**ใหม่**, Q12) | 845 | "Patients with contraindications to RT, as outlined in Box 68.4, should not be considered for BCT." — Box 68.4: connective tissue diseases (scleroderma, SLE), prior radiation, severe pulmonary/cardiac disease, inability to lie supine/abduct arm |
| ex_inspection | exam | **required** | 824 | "visually inspected for obvious masses, asymmetries, and skin changes, such as dimpling or frank invasion and ulceration" — ใช้ตัด inflammatory (ผิวหนังปกติ) |
| ex_nodes | exam | **required** (**ต่างจาก 4 เคสก่อนที่เป็น acceptable**, Q3) | 825 | "palpates each axilla … The supraclavicular and infraclavicular spaces are similarly palpated"; 824 "Visual inspection should be followed by palpation of the regional lymph nodes and breast tissue."; 850 "management of the clinically positive versus the clinically negative axilla differs substantially" — สถานะ cN0 เป็นตัวตัดสิน SLNB vs ALND และ CT/bone scan (843) |
| ex_palpation | exam | **required** | 825 | "Palpable masses are characterized according to their size, shape, consistency, and location" |
| ex_sitting_only | exam | not_indicated | 825 | "Palpation of the breast is always done with the patient lying supine on a solid examining surface" (ตัวหลอกเดียวกับ 4 เคสก่อน) |
| od_diag_mammo | order | **required** | 826 | "For further evaluation of … clinical findings or symptoms, diagnostic mammography is indicated." — **BI-RADS 5** (Q2) |
| od_us | order | **required** (Q11) | 826 | "US is useful in determining whether a lesion detected by mammography is solid or cystic" + "characterizing the lymphatic basins"; จำเป็นเพราะวิธีเจาะตามตำราคือ US-guided (829) — **BI-RADS 5** (Q2) |
| od_us_cnb | order | **required** (วิธีเจาะ "ตามตำรา") | 829 | "CNB is the method of choice for sampling breast lesions." + "Mass lesions that are visualized by US can be sampled under US guidance" + "A clip should be placed to mark the site of the lesion" — `requires_before: ["od_us"]`; ผู้ร่วมทีม pathologist |
| od_fna | order | not_indicated | 828 | "cytologic evaluation does not differentiate noninvasive lesions from invasive lesions if malignant cells are identified" + "a core-needle biopsy (CNB) is still required for definitive histologic diagnosis before surgical intervention" — ประโยคนี้ตำราเขียนสำหรับ "solid masses" ตรงกับผู้ป่วยรายนี้ |
| od_excisional_dx | order | not_indicated | 829 | "The use of a minimally invasive procedure, such as CNB, is the preferred approach for the diagnosis" + "increases costs and results in delays of definitive surgery for patients with cancer" (ข้อความผลเดียวกับเคส fibroadenoma/DCIS) |
| od_staging_ct_bone | order | not_indicated | 843 | "CT scans, bone scans, and other imaging studies are generally reserved for patients with clinically positive nodes" — **เหตุผลเขียนตามบทเรียน DCIS ฉบับ 2b:** ใช้เฉพาะเกณฑ์ 843 + "จากข้อมูลที่มี" จึงถูกทั้งก่อนและหลังผลชิ้นเนื้อ และไม่บอกคำวินิจฉัย (คำว่า "ผู้ป่วยมะเร็งเต้านม" ตามบริบท 843 — ผู้ตรวจ DCIS ระบุว่าไม่เป็นการใบ้) |
| dx_idc_hr_pos | diagnosis | **required** | 839 | "IDC, also known as infiltrating ductal carcinoma, is the most common form of breast cancer" + "Over 1% expression would be defined as an ER/PR-positive tumor." — "ระยะเริ่มต้น": 850/851 ใช้คำ "early breast cancer and clinically negative nodes" |
| dx_dcis | diagnosis | not_indicated | 854 | "DCIS, by definition, represents breast cancer contained within an intact basement membrane" + 853 "Rarely, DCIS manifests as a palpable mass" (หลักฐานรอง) — ผล CNB ระบุการลุกลามเข้า stroma ชัดเจน |
| dx_fibroadenoma | diagnosis | not_indicated | 825 | "usually, these benign entities are distinct, well circumscribed, and movable" (คู่กับประโยค carcinoma ในหน้าเดียวกัน) + ผล CNB เป็นมะเร็ง |
| dx_inflammatory | diagnosis | not_indicated | 862 | "manifests clinically as erythema, edema, and warmth of the breast as a result of lymphatic obstruction" + "often without a discrete underlying tumor mass" |
| tx_bcs_slnb_rt_et | treatment | **required** | 858 | Fig 68.15 "Adjuvant endocrine therapy, with chemotherapy based on age and risk factors" (แถว T1–2, N0–1, ER/PR+, HER2−: Surgery →) — **ฉบับแก้ 2:** ป้าย "ผ่าตัดสงวนเต้า (BCS) + sentinel node biopsy → ฉายรังสีเต้านม + ยาต้านฮอร์โมน" (ไม่มีวลีเคมีบำบัด); ลำดับ "ผ่าตัดก่อน + ประเมินต่อมน้ำเหลือง" = 843 "surgery would be the first intervention, with resection of the tumor and surgical staging of the regional lymph nodes" (ข้อเสนอ 1 ของผู้ตรวจ) — ส่วนประกอบอื่นของแผน: BCT เทียบเท่า mastectomy (845, summary 8); "RT after BCS is considered as a standard" (855); SLNB มาตรฐานใน cN0 (851, summary 9); TAILORx (858) "chemotherapy is not recommended for … node-negative disease and recurrence scores of less than 25 for females over 50"; AI (861) "used only in postmenopausal females" + ATAC "5 years of anastrozole significantly improved DFS by 17% compared with 5 years of tamoxifen" — **ไม่มี "หลังระบุตำแหน่ง" แบบเคส DCIS** เพราะก้อนคลำได้ (846 ใช้การคลำหาตำแหน่ง) |
| tx_mastectomy_slnb_et | treatment | acceptable | 856 | "For patients with T1N0 or T2N0 breast cancer, mastectomy and SLND provide effective local control, and RT is not required." + 849 "Patient preference for mastectomy or a desire to avoid radiation is also a valid indication for mastectomy." + 845 BCT = mastectomy ด้านอัตรารอด — แผนนี้ครบโดยไม่ต้องฉายรังสี (ถ้าต่อมน้ำเหลืองไม่มีมะเร็ง) |
| tx_bcs_no_rt | treatment | not_indicated | 855 | "Based on these data, RT after BCS is considered as a standard." + "The only group identified that might be able to avoid irradiation safely is patients older than 70 years" (PRIME-II ≥65 ปีในหน้าเดียวกันก็ไม่ครอบคลุมผู้ป่วย 58 ปี); **หลักฐานรอง 863 (ฉบับแก้ 2):** "patients either 65 or 70 years of age or older with hormone receptor–positive, HER2-negative tumors" |
| tx_bcs_alnd | treatment | not_indicated | 851 | 851 SLND "an essential standard component in the surgical care of patients with early breast cancer and clinically negative nodes"; 850 "when the sentinel node is negative, SLND alone without further ALND is appropriate"; 850 "Axillary dissection is the main source of morbidity in patients with early-stage breast cancer" (ปวด ชา ไหล่ขยับได้น้อย lymphedema อยู่ใน 850); **หลักฐานรอง 863 (ฉบับแก้ 2):** "avoid routine SLND in clinically node-negative females 70 years or older" — การงดผ่าตัดรักแร้ใช้เฉพาะอายุ ≥70 ปี; **ป้ายฉบับแก้ 2:** "BCS + เลาะต่อมน้ำเหลืองรักแร้ (ALND) → ฉายรังสี + ยาต้านฮอร์โมน" |
| tx_bcs_no_et | treatment | not_indicated | 839 | "ER and PR status predict which patients may benefit from and should receive adjuvant endocrine therapy" + "patients whose tumors are ER negative can be spared endocrine therapy" (858 Fig 68.15 = หลักฐานรอง) |
| tx_et_alone | treatment | not_indicated | 843 | "In the absence of distant metastatic disease, surgery is a central part of treatment." + "an essential component in any treatment plan with a curative intent" |

### 3.1 ทำไมขั้นซักประวัติไม่มีตัวหลอก
ผู้ป่วยมีก้อนที่น่าสงสัย ทุกหัวข้อซักประวัติใน 823–824 จึงเกี่ยวข้อง (รวมอาการแพร่กระจาย "if a cancer diagnosis is suspected") ค้นหัวข้อที่ตำราว่า "ไม่ควรถาม" แล้ว ไม่พบ — เหมือนเคส DCIS

### 3.2 ตัวเลือกที่พิจารณาแล้วปฏิเสธ
| ตัวเลือก | เหตุผล |
|---|---|
| ให้เคมีบำบัดก่อนผ่าตัด (neoadjuvant chemotherapy) เป็นตัวหลอก | Fig 68.15 แถว HR+/HER2− T1–2 N0–1 เริ่มด้วยผ่าตัด และ 843 "Patients with locally advanced disease and inflammatory breast cancers should receive neoadjuvant systemic therapy before surgery." แต่ footnote 858 "A neoadjuvant systemic approach can be considered for high-risk or locally advanced patients." และ 845 "Neoadjuvant systemic therapy … is considered for patients for whom adjuvant systemic chemotherapy would likely be recommended." — ถ้อยคำ "can be considered" อ่อนเกินสำหรับ not_indicated → ไม่ใส่ (Q10) แทนด้วย `tx_et_alone` (843 ชัดเจน) |
| เพิ่มเคมีบำบัดหลังผ่าตัดทุกราย / แผนที่ไม่มีเคมีบำบัดแน่นอน | ตำราให้ตัดสินตามอายุ ผลพยาธิ และ recurrence score (858) — ยังไม่รู้ตอนเลือกแผน จึงไม่มีหลักฐานว่าผิด → ไม่ใส่ (Q5) |
| Axillary ultrasound เป็นตัวเลือกแยก | 852 ให้ทำ axillary US + FNA เมื่อ "clinically palpable lymph nodes"; ใน cN0 มีเพียงการทดลอง SOUND (853) — **รวมการประเมินรักแร้ไว้ในผล `od_us`** (826 "characterizing the lymphatic basins") เพื่อไม่ให้มี required สองข้อในบทบาทเดียวกัน |
| SLNB เป็นตัวเลือกขั้นสั่งตรวจ | SLNB ทำพร้อมการผ่าตัดเต้านม (846 "Axillary surgery is performed on the same occasion") → อยู่ในแผนการรักษาเท่านั้น |
| BCS + RT + ยาต้านฮอร์โมน ไม่ผ่าตัดรักแร้ | ก้อน 3 ซม. (cT2) อยู่นอกเกณฑ์ SOUND (cT1N0, 853) จึงอาจเป็นตัวหลอกได้ (851 SLND มาตรฐาน) — แต่ตัวเลือกการรักษามี 6 ข้อแล้ว ป้ายยาวและคล้ายกัน → ไม่ใส่ (เพิ่มได้ถ้าเจ้าของต้องการ) |
| MRI เต้านม | 843 "Breast MRI may be used in selected cases to define the extent of the tumor" และไม่มีหลักฐานว่าช่วยผลการรักษา — ไม่ผิดชัด ไม่จำเป็นชัด ต้องแต่งผล → ไม่ใส่ |
| Stereotactic CNB | 829 ให้ใช้กับ "calcifications and densities that are best seen on mammography" — ก้อนนี้เห็นในอัลตราซาวนด์; ตาม brief ห้ามใส่วิธีเจาะที่สองเป็น acceptable และไม่มีประโยคว่าผิด → ไม่ใส่ |
| Oncotype DX เป็นตัวเลือกขั้นสั่งตรวจ | 841 ตรวจจาก "paraffin-embedded breast tumor specimen" — ตำราไม่บอกว่าส่งจากชิ้น CNB ก่อนผ่าตัดได้ และต้องแต่ง score → ไม่ใส่ (Q5) |
| ตัวหลอกวินิจฉัย "triple-negative" / "HER2-positive" | ป้ายจะคล้ายคำตอบมาก (บทเรียน papilloma Q13) → ใช้ DCIS / fibroadenoma / inflammatory ที่ต่างกันชัด |
| ตัวหลอกวินิจฉัย ILC | 839 ILC "remains clinically occult" ส่วนก้อนนี้คลำได้ชัด แต่ ILC ก็มีก้อนได้และเป็นมะเร็งชนิดลุกลามเหมือนกัน (ป้าย "ลุกลาม" ซ้อนกัน) → ไม่ใส่ |
| Phyllodes tumor | 841 อายุ 40 ปีเศษ ก้อนเฉลี่ย 5 ซม. — ไม่เข้ากับข้อมูล แต่เหตุผลส่วนใหญ่เหลือ "ผลชิ้นเนื้อเป็นมะเร็ง" → ไม่ใส่ |
| ติดตามดูอาการ (observation) | ตำราไม่มีประโยคตรงว่าไม่รักษามะเร็งลุกลามแล้วเกิดอะไร (ต่างจาก DCIS 838) → ใช้ `tx_et_alone` (843) แทน |
| ตรวจเลือด/ภาพรังสีทรวงอกก่อนผ่าตัด | 843 อ้าง NCCN เรื่องการตรวจทางห้องปฏิบัติการตามระยะ แต่ไม่ระบุรายการ → ไม่ใส่ |

## 4. จุดที่ตำราไม่ชัด/เงียบ
- ขนาด T: ไม่มีนิยาม — ใช้ตัวอย่าง 3 ซม. = cT2 (842–843) จึงเลือก 3 ซม. พอดี
- ใส่หน้าได้หน้าเดียวต่อตัวเลือก: `tx_bcs_slnb_rt_et` ใส่ 858 (Fig 68.15 ที่ครอบคลุมทั้งแผน) — 845, 851, 855, 861 อยู่ใน summary หรือข้อ 3; `tx_bcs_alnd` ใส่ 851 (ภาวะแทรกซ้อนอยู่ใน 850); `dx_dcis` ใส่ 854 (853 หลักฐานรอง)
- ป้ายการรักษาใช้คำกลาง ๆ "ฉายรังสีเต้านม" (ไม่ระบุ whole vs partial breast; 855–856 มีทั้งสองแบบ) และ "ยาต้านฮอร์โมน" (ชนิดยา AI 5 ปี อยู่ใน result_th)
- ตำราไม่ได้บอกเกณฑ์ Ki-67 "ต่ำ" — ใช้ 10% เป็นค่าที่แต่ง

## 5. BI-RADS (การตัดสินของเจ้าของ — Q2)
ตำรา **ไม่ได้กำหนดหมวด BI-RADS ให้มะเร็งชนิดลุกลาม** — Fig 68.7A (827) บอกเพียงว่าก้อน spiculated "suggests a malignancy"; หน้า 828 (Table 68.2) ใช้อธิบายความหมายเท่านั้น (ดู `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/birads-ch68.md`)

**ข้อเสนอ: diagnostic mammography = BI-RADS 5 และอัลตราซาวนด์ = BI-RADS 5 (ตรงกัน)** (828 "Highly suggestive of malignancy (>95% malignant)" → "Perform biopsy")

| ทางเลือก | ผลต่อเคส |
|---|---|
| **5 (ข้อเสนอ)** | ตรงกับ `od_us_cnb` = required; ก้อน spiculated + ลักษณะ US ร้ายครบทุกข้อ (826) — แต่ผู้ตรวจ DCIS เคยระบุว่า "suggest" (827) ไม่ได้แปลว่า >95% |
| 4C (50%–95%) | การดูแลเหมือนกัน (Perform biopsy) — สอดคล้องกับเคส DCIS ที่เจ้าของเลือก 4C |
| 4 (ไม่แบ่งย่อย) | การดูแลเหมือนกัน — ไม่ต้องอ้างตัวเลข % |
| 3 หรือต่ำกว่า | ขัดกับ CNB required → ต้องเปลี่ยนโครงเคส |

- **ต่อมน้ำเหลืองรักแร้ในผล US:** ร่างนี้เขียนเฉพาะสิ่งที่พบ ("ลักษณะปกติ ไม่พบต่อมที่น่าสงสัย") ไม่ใส่หมวด BI-RADS แยก (BI-RADS ใช้ประเมินรอยโรคในเต้านม) — เจ้าของต้องการหมวดแยกสำหรับรักแร้หรือไม่ (Q2)
- `od_staging_ct_bone` ผลเป็นข้อความ "ไม่มีข้อบ่งชี้" จึงไม่ใส่ BI-RADS (เหมือนเคสก่อน)
- ผลตรวจภาพเขียนเฉพาะสิ่งที่พบ + หมวด BI-RADS ไม่มีประโยคหัตถการ (กฎเจ้าของ 2026-11-02)
- summary ข้อ 4 อธิบายหมวด 5 และใช้คำชี้แจงเดียวกับเคสที่อนุมัติ ("หมวด BI-RADS เป็นการประเมินของรังสีแพทย์ต่อรอยโรคแต่ละจุด ไม่ใช่หมวดตายตัวของโรคใดโรคหนึ่ง")

## 6. `requires_before` (การตัดสินของเจ้าของ — Q8)
- **`od_us_cnb` → `requires_before: ["od_us"]`** — 829 "Mass lesions that are visualized by US can be sampled under US guidance" (ต้องเห็นก้อนในอัลตราซาวนด์ก่อน) — ใช้ที่เดียว
- ไม่ใส่ `od_us` ← `od_diag_mammo` (826 "US is useful in determining whether a lesion detected by mammography is solid or cystic" บอกลำดับเป็นนัย แต่ในทางปฏิบัติทำวันเดียวกัน — ถ้าเจ้าของต้องการให้บังคับลำดับนี้ เพิ่มได้)
- ไม่ใส่ `tx_*` ← `od_us_cnb` (engine บังคับ required ขั้นสั่งตรวจก่อนวินิจฉัย/รักษาอยู่แล้ว)

## 7. ผลของความล่าช้า (delay_outcomes) — Q7
**ร่างนี้: ว่าง `[]`** (เกมแสดงคำว่า "ล่าช้า") — ค้นทั้งบทแล้ว ตำราไม่มีประโยคเรื่องผลเสียของการรักษามะเร็งเต้านมชนิดลุกลามล่าช้า ประโยคที่ใกล้เคียงที่สุด (ไม่แนะนำ เพราะไม่ใช่เรื่องความล่าช้า):
- 857 "a significant proportion of females with breast cancer develop metastatic disease within 5 to 10 years after diagnosis" (เป็นการพยากรณ์โรคทั่วไป)
- 829 การผ่าตัดเพื่อวินิจฉัย "results in delays of definitive surgery for patients with cancer" (บอกว่าทำให้ล่าช้า ไม่ได้บอกผลของการล่าช้า)

## 8. action_budget = 13 (required 9 + เผื่อ 4) และผลจำลอง
จำลองด้วย CaseSession + `public/data/tuning.json` (สคริปต์ชั่วคราว `/private/tmp/claude-501/-Users-chagkrit/f0c444b9-7998-419a-a834-cde66b091242/scratchpad/sim_hr.ts` — สร้างใหม่ได้ด้วย tsx + loadCase/CaseSession/parseTuning แล้วรัน `npx tsx sim_hr.ts` จากโฟลเดอร์ repo):
- required 9 ข้อตามลำดับ → **+100** delay 0 เหลืองบ 4
- **เลือกแผน mastectomy (acceptable) แทนแผนที่เป็นคำตอบ → +100** delay 0 (engine: การรักษาที่เป็น acceptable ตั้ง treatment_correct = true และไม่มีการหักคะแนน "ขาด required" ในขั้นรักษา — ต่างจากกรณี papilloma −70 ซึ่งเกิดในขั้นสั่งตรวจ) → **ไม่ต้องแก้**
- required + acceptable 4 (13) → **+100** งบหมดพอดีที่การรักษา; required + acceptable 5 (14) → งบหมดก่อนรักษา XP 0 delay 1
- ข้ามขั้น: diagnostic mammography ก่อนตรวจร่างกาย → **−20** "ทำผิดลำดับ: ส่งตรวจ diagnostic mammography เต้านมทั้งสองข้าง (ต้องทำ ตรวจดูเต้านมในท่านั่ง… ก่อน)"
- `requires_before`: CNB ก่อนอัลตราซาวนด์ → **−20** "ลำดับขั้นตอนไม่ถูกต้อง: ต้องทำ ส่งตรวจอัลตราซาวนด์เต้านมขวาและรักแร้ขวา ก่อน แล้วจึงทำ เจาะชิ้นเนื้อ…"
- **ไม่คลำต่อมน้ำเหลือง (`ex_nodes` required) → −90** delay 4 (ผิดลำดับ 3 ขั้น × −20 + ขาด required −30) — ดู Q3
- ตัวหลอกการรักษาแต่ละข้อ (ไม่ฉายรังสี / ALND / ไม่ให้ยาต้านฮอร์โมน / ยาต้านฮอร์โมนอย่างเดียว) → **−40** delay 1
- FNA แทน CNB → **−90** (FNA −20 + ผิดลำดับตอนวินิจฉัย −20 + ตอนรักษา −20 + ขาด CNB −30)
- CT/bone scan เพิ่ม → −20; เลือก DCIS ก่อนแล้วเลือกคำตอบ → −40

## 9. คำถามค้างถึงเจ้าของ
*(ฉบับแก้ 2, 2026-11-02: เจ้าของตอบ Q1, Q2, Q3, Q5, Q6, Q14; Q4, Q7–Q13 = ค่าเริ่มต้นของ Claude ที่เจ้าของเปลี่ยนได้ — ดูข้อ 0)*

1. ~~**Q1 ผู้ป่วยและรูปแบบโรค:** หญิง 58 ปี หมดประจำเดือน คลำพบก้อน 3 ซม. เต้านมขวาส่วนบนด้านนอก cN0, **IDC grade 2, ER 90% PR 70% HER2 ลบ (IHC 1+) Ki-67 10%** — ยอมรับหรือไม่? (3 ซม. = cT2 ตามตัวอย่าง 843 และอยู่นอก SOUND cT1; อายุ 58 → RT ห้ามงด (855), TAILORx >50 (858), ใช้ AI ได้ (861))~~ (ปิด: คงตามร่าง (เจ้าของ 2026-11-02))
2. ~~**Q2 BI-RADS:** diagnostic mammography และอัลตราซาวนด์ = **5** ทั้งคู่ หรือ 4C / 4? และต้องการหมวด BI-RADS แยกสำหรับต่อมน้ำเหลืองรักแร้หรือไม่ (ร่าง: เขียนเฉพาะสิ่งที่พบ)~~ (ปิด: BI-RADS 5 ทั้งสองตรวจ; รักแร้ = ประโยคสิ่งที่พบเท่านั้น (เจ้าของ 2026-11-02))
3. ~~**Q3 `ex_nodes` = required** (4 เคสก่อนเป็น acceptable) — เหตุผล: สถานะ cN0 ตัดสิน SLNB vs ALND (850–851) และ CT/bone scan (843); ผลเสีย: ผู้เล่นที่ข้ามจะเสีย **−90** — ถ้าเปลี่ยนเป็น acceptable, cN0 ยังรู้ได้จากผลอัลตราซาวนด์รักแร้ และ required ลดเป็น 8 (งบ 12)~~ (ปิด: คง required — "ข้อจำเป็นเฉพาะเคสมะเร็ง"; เคสก่อนคง acceptable (เจ้าของ 2026-11-02))
4. ~~**Q4 `hx_metastatic` = acceptable** (เหมือน DCIS) หรือ required (823 "If a cancer diagnosis is suspected … should be made")?~~ (ค่าเริ่มต้นของ Claude: คง acceptable)
5. ~~**Q5 เคมีบำบัดในแผน:** ป้ายลงท้าย "(เคมีบำบัดพิจารณาตาม Oncotype DX)" + อธิบาย TAILORx ในผล — ยอมรับหรือไม่? หรือจะให้ผลพยาธิมี recurrence score (เช่น <25 → ไม่ให้เคมีบำบัด) ซึ่งเป็นข้อมูลที่ต้องแต่ง และตำราไม่ได้บอกว่าตรวจจากชิ้น CNB ได้ — ถ้าเลือกทางนี้จะเพิ่มตัวหลอก "เพิ่มเคมีบำบัด" ได้~~ (ปิด: ตัดวลีเคมีบำบัดออกจากป้ายทุกแผน; อธิบายใน result_th + summary ข้อ 10; ไม่แต่ง recurrence score (เจ้าของ 2026-11-02))
6. ~~**Q6 ความยาวป้ายการรักษา:** ป้ายแผนยาว 2–3 บรรทัดบนมือถือ (เช่น "ผ่าตัดสงวนเต้า (BCS) + sentinel node biopsy → ฉายรังสีเต้านม + ยาต้านฮอร์โมน (เคมีบำบัดพิจารณาตาม Oncotype DX)") — ยอมรับหรือให้ย่อ (เช่น ตัดวงเล็บเคมีบำบัดออกจากทุกแผน แล้วอธิบายใน result_th เท่านั้น)? ตอนนี้ `tx_bcs_alnd` ไม่มีวงเล็บเคมีบำบัด (ป้ายยาวเกิน) — ต้องการให้ทุกแผนเหมือนกันหรือไม่~~ (ปิด: ป้ายทุกแผนคู่ขนานและสั้น ≤2 บรรทัด (เจ้าของ 2026-11-02))
7. ~~**Q7 delay_outcomes:** ว่าง (ตำราไม่มีประโยคเรื่องความล่าช้า) — ต้องการกำหนดข้อความเองหรือไม่ (ดูข้อ 7)~~ (ค่าเริ่มต้นของ Claude: คง [])
8. ~~**Q8 `requires_before`:** CNB ← อัลตราซาวนด์ (829) ที่เดียว — ต้องการเพิ่ม อัลตราซาวนด์ ← diagnostic mammography หรือไม่?~~ (ค่าเริ่มต้นของ Claude: ไม่เพิ่ม)
9. ~~**Q9 งบ 13** (required 9 + 4) ยอมรับหรือไม่?~~ (ค่าเริ่มต้นของ Claude: งบ 13 (required 9 + 4))
10. ~~**Q10 neoadjuvant chemotherapy:** ไม่ใส่เป็นตัวหลอก (ตำรา "can be considered for high-risk") — ต้องการใส่หรือไม่?~~ (ค่าเริ่มต้นของ Claude: ไม่ใส่)
11. ~~**Q11 อัลตราซาวนด์ = required:** ตำราไม่มีประโยค "US is indicated" สำหรับก้อนที่คลำได้ในผู้หญิงอายุมาก แต่วิธีเจาะตามตำรา (829) ต้องเห็นก้อนในอัลตราซาวนด์ — ยอมรับหรือไม่ (เคส papilloma ใช้ทั้ง mammography และ US เป็น required)~~ (ค่าเริ่มต้นของ Claude: คง required)
12. ~~**Q12 ตัวเลือกใหม่ `hx_rt_contraindication`** (acceptable, 845 Box 68.4) — เก็บไว้หรือตัดออก?~~ (ค่าเริ่มต้นของ Claude: เก็บไว้ (acceptable))
13. ~~**Q13 ตัวหลอกการรักษา 4 ข้อ** (ไม่ฉายรังสี / ALND / ไม่ให้ยาต้านฮอร์โมน / ยาต้านฮอร์โมนอย่างเดียวไม่ผ่าตัด) + mastectomy acceptable — ยอมรับหรือไม่?~~ (ค่าเริ่มต้นของ Claude: คงตามร่าง (เปลี่ยนเฉพาะป้าย))
14. ~~**Q14 ผลพยาธิที่แต่ง** (Nottingham 6, ER 90%, PR 70%, HER2 IHC 1+, Ki-67 10%) — ยอมรับหรือไม่?~~ (ปิด: ยอมรับ รวมถึง "ชนิดไม่จำเพาะ" ที่แต่งขึ้น (เจ้าของ 2026-11-02))

*ไม่มีคำถามค้าง (ฉบับแก้ 2) — รอเจ้าของอนุมัติขั้นสุดท้าย*


## เพิ่มหลังอนุมัติ (เจ้าของสั่ง 2026-11-02)
- `delay_outcomes` = "มะเร็งลุกลามไปต่อมน้ำเหลืองรักแร้ (lymph node metastasis)" — **ข้อความผลของความล่าช้าเป็นการตัดสินของเจ้าของ** ไม่ใช่ประโยคตำราเรื่องความล่าช้า; source_page 850 อ้างความสำคัญของสถานะต่อมน้ำเหลือง ("The pathologic status of the axillary lymph nodes is one of the most important prognostic factors")
- เจ้าของย้ำ: เนื้อหาตามตำราเหมือนเดิม ไม่อัปโหลด PDF ระบุเฉพาะหน้าที่นำเนื้อหามา ที่เหลือนักศึกษาไปอ่านเอง
