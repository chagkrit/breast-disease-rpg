# บันทึกสำหรับเจ้าของ: ร่างเคส Intraductal papilloma / น้ำออกจากหัวนม (ฉบับแก้ 3 — เจ้าของอนุมัติ 2026-11-02)

**เจ้าของอนุมัติ 2026-11-02** — ย้ายไฟล์เคสไป `public/data/cases/papilloma_nipple_discharge.json` และใส่ใน `public/data/cases/index.json` แล้ว (ไม่แก้เนื้อหาทางการแพทย์); ไฟล์นี้เก็บเป็นบันทึกประกอบ

## 0. ฉบับแก้ 3 (2026-11-02) — การตัดสินของเจ้าของ Q12, Q13

1. **ตัดตัวเลือก CNB (`od_cnb`) ออกทั้งหมด** — เจ้าของ (Q12): "ตัดตัวเลือก CNB ออก" ให้ผู้เล่นเห็นเฉพาะ FNA เหตุผล: ในฉบับแก้ 2 ผู้เล่นที่เลือก CNB ตามตำรา**แทน** FNA ถูกหัก **−70 XP** (ทำผิดลำดับตอนวินิจฉัย −20 + ตอนรักษา −20 + ขาด FNA ที่เป็น required −30) และ engine ไม่มีกลไก "อย่างใดอย่างหนึ่ง" (ต้องแก้ `src/`) — การตัดตัวเลือกออกจึงไม่ลงโทษผู้ที่ทำตามตำรา
   - ลบ `od_cnb` และ `requires_before` ของมัน; `od_fna` ← `od_us` เป็น `requires_before` เดียวที่เหลือ
   - **คง summary 2 ข้อที่เป็นกลาง** (ข้อเท็จจริงในตำรา ไม่ใช่ตัวเลือก): ข้อ 7 (828) ข้อจำกัดของ FNA cytology; ข้อ 8 (829) CNB เป็นวิธีหลัก/วิธีรุกล้ำน้อยที่แนะนำ — ข้อ 8 เขียนชื่อเต็ม "การเจาะชิ้นเนื้อด้วยเข็มแกน (core-needle biopsy, CNB)" เพราะผู้เล่นไม่เห็นตัวเลือก CNB แล้ว
   - ข้อความในตัวเลือกอื่นไม่ได้อ้างผล CNB อยู่แล้ว (ฉบับแก้ 2 เปลี่ยนเป็นผลเซลล์วิทยาแล้ว) จึงไม่ต้องแก้เพิ่ม
   - เคสนี้ใช้ **FNA ตามการตัดสินของเจ้าของ (ต่างจากตำรา 828/829)** — ดูข้อ 0 ฉบับแก้ 2 ข้อ 3
2. **เปลี่ยนป้าย `dx_physiologic_discharge`** เป็น "ภาวะน้ำออกจากหัวนมตามสรีระ (physiologic nipple discharge)" (Q13) — id คงเดิม ไม่ให้สับสนกับ galactorrhea "ภาวะน้ำนมไหล"
3. **งบคง 12** = required 9 + เผื่อ 3 (required ไม่เปลี่ยน; acceptable ลดเหลือ 5)
4. **ตามข้อเสนอผู้ตรวจ (re-check ฉบับแก้ 2):**
   - **summary ข้อ 9 ใหม่ (ข้อความของเจ้าของ/ผู้สอน ไม่ใช่ข้อความตำรา):** "ในเคสนี้ใช้การเจาะดูดเซลล์ด้วยเข็มเล็ก (FNA) ตามแนวทางของผู้สอน ซึ่งต่างจากวิธีที่ตำราแนะนำ (CNB, ข้อก่อนหน้า)…" — เพื่อให้ผู้เรียนเข้าใจว่าทำไมเคสใช้ FNA ทั้งที่ summary ข้อ 8 บอกว่า CNB เป็นวิธีหลัก; schema บังคับ source_page/quote_en จึงใส่ **828** และ quote_en เป็นประโยคตำราที่รองรับเฉพาะส่วนท้าย ("Historically, fine-needle aspiration (FNA) was a common tool used in the diagnosis of breast masses.") — **ส่วน "ตามแนวทางของผู้สอน" ไม่ใช่ข้อความตำรา**
   - **summary ข้อ 7:** คืนเงื่อนไขของตำรา "if malignant cells are identified" (828) — ข้อจำกัดของ cytology ใช้ "เมื่อพบเซลล์มะเร็ง"; quote_en ใหม่ 20 คำ "does not differentiate noninvasive lesions from invasive lesions if malignant cells are identified … a core-needle biopsy (CNB) is still required"
   - ข้อ 2 (ตารางรายละเอียดคลินิก) และข้อ 4: แก้แถว US เป็น BI-RADS 4 / หน้า 826, mammography เป็น required, แถวผล CNB เป็นผล FNA

**ตัวเลขฉบับแก้ 3:** ตัวเลือก **24**; required 9 (ซักประวัติ 1, ตรวจร่างกาย 3, สั่งตรวจ 3 = mammography/US/FNA, วินิจฉัย 1, รักษา 1); acceptable **5**; not_indicated 10 (ซักประวัติ 0, ตรวจร่างกาย 1, สั่งตรวจ 2, วินิจฉัย 5, รักษา 2); summary **13**

**จำลองใหม่ (CaseSession + `public/data/tuning.json`):** required 9 → **+100** เหลืองบ 3; required + acceptable 3 = 12 → +100; + acceptable 4 → งบหมด XP 0 delay 1; mammography ก่อนตรวจร่างกาย → **−20** "ทำผิดลำดับ"; US ก่อนตรวจร่างกาย → **−20**; FNA ก่อน US → **−20** "ลำดับขั้นตอนไม่ถูกต้อง"

> ข้อ 0 ฉบับแก้ 2 ด้านล่างเป็นประวัติ ส่วนที่ขัดกับฉบับแก้ 3 (od_cnb = acceptable, ป้าย "ภาวะน้ำนมไหลตามสรีระ", ตัวเลือก 25, acceptable 6, Q12–Q13 ค้าง) ให้ถือฉบับแก้ 3

## 0. ฉบับแก้ 2 (2026-11-02) — ผู้ตรวจ PDF อิสระ + การตัดสินของเจ้าของ

ผู้ตรวจ PDF อิสระ (`.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/papilloma-verification.md`): SUPPORTED 36/37, TAG_QUESTIONABLE 1 (od_mammo → เอนไปทาง required), ไม่มีข้อต้องแก้

**การตัดสินของเจ้าของ (2026-11-02)**
1. **`od_mammo` → required** (ปิด Q4) — 826 "of clinical findings or symptoms, diagnostic mammography is indicated" และ 836 "in the absence of a palpable mass or suspicious findings on mammography, discharge is rarely associated with cancer" (การให้ความมั่นใจมีเงื่อนไขว่า mammography ไม่พบสิ่งน่าสงสัย); source_page คง 826 (ใส่ได้หน้าเดียว; 836 เป็นหลักฐานรอง) ผล = **BI-RADS 1** (ความหมายจาก 828 เท่านั้น: "Negative (0% chance of malignancy)"); **ไม่มี** `requires_before` ระหว่าง mammography กับ US
2. **อัลตราซาวนด์ = BI-RADS 4** (หมวด 4 ไม่แบ่งย่อย; ความหมายจาก 828: "Suspicious abnormality" → "Perform biopsy") แทน 4A — ผล US ไม่มีประโยคหัตถการ ไม่มี "แนะนำให้เจาะชิ้นเนื้อ" (ปิด Q2, Q3)
3. **เจาะตรวจรอยโรคด้วย FNA แทน CNB — การตัดสินของเจ้าของที่ต่างจากตำรา** (เจ้าของรับทราบแล้วและยืนยัน FNA): ตำรา 828 "Historically, fine-needle aspiration (FNA) was a common tool" และ "cytologic evaluation does not differentiate noninvasive lesions from invasive lesions" / "a core-needle biopsy (CNB) is still required for definitive histologic diagnosis"; 829 "CNB is the method of choice for sampling breast lesions." และ "a minimally invasive procedure, such as CNB, is the preferred approach"
   - **ตัวเลือกใหม่ `od_fna` = required**, `requires_before: ["od_us"]`, cue `biopsy`, ผู้ร่วมทีม pathologist, source_page 828 (FNA คืออะไร) — ผล: "พยาธิแพทย์: ผลตรวจเซลล์ (cytology) เข้าได้กับ papilloma ไม่พบเซลล์มะเร็ง" — **ผลนี้แต่งขึ้นตามการตัดสินของเจ้าของ** ตำราไม่ได้บรรยายผลเซลล์วิทยาของ papilloma; เขียนให้ถ่อมตัว (ไม่อ้างว่าเป็นการวินิจฉัยทางจุลพยาธิ ไม่พูดถึง atypia เพราะ FNA ประเมินไม่ได้แบบชิ้นเนื้อ)
   - **[ตัดออกในฉบับแก้ 3]** ~~`od_cnb` → acceptable~~ (ตำราแนะนำ จึงไม่หัก XP): ผลคงเดิมแต่ตัดคำว่า "จากรอยโรค BI-RADS 4A" → "พยาธิแพทย์: ผลชิ้นเนื้อเป็น intraductal papilloma ไม่พบ atypia ไม่พบมะเร็ง" (สอดคล้องกับผล FNA); **คง `requires_before: ["od_us"]`** เพราะ CNB ยังนำทางด้วย US (829)
   - **summary ใหม่ 2 ข้อ** (แยกตามหน้าให้แต่ละข้อมีข้อความอ้างอิงของตัวเอง แทนข้อเดียวที่คร่อมสองหน้า): ข้อ 7 (828) ข้อจำกัดของ FNA; ข้อ 8 (829) CNB เป็นวิธีหลัก/วิธีรุกล้ำน้อยที่แนะนำ — เขียนเป็นกลาง ไม่ได้บอกผู้เล่นว่า "เคสนี้ใช้ FNA ตามการตัดสินของเจ้าของ" (บันทึกไว้ที่นี่แทน)
   - ข้อความที่เคยอ้าง "ผลชิ้นเนื้อ" ในตัวเลือก required/ตัวหลอก เปลี่ยนเป็น "ผลเซลล์วิทยาเข้าได้กับ papilloma" (dx_duct_ectasia, dx_carcinoma, tx_warm_soaks_abx) เพราะ CNB เป็น acceptable ผู้เล่นอาจไม่ได้เห็นผลชิ้นเนื้อ
   - **ผลข้างเคียงที่เจ้าของควรรู้ (จากการจำลอง):** ผู้เล่นที่เลือก CNB ตามตำรา **แทน** FNA (ไม่ทำ FNA) จะถูกหัก **−70 XP** (ทำผิดลำดับตอนวินิจฉัย −20 + ตอนรักษา −20 + ขาด required −30) เพราะ FNA เป็น required — ถ้าเจ้าของไม่ต้องการลงโทษผู้ที่เลือกตามตำรา ทางเลือกคือให้ FNA และ CNB เป็น acceptable ทั้งคู่ (แต่ engine ไม่มีกลไก "ต้องทำอย่างใดอย่างหนึ่ง" — ต้องแก้ `src/` ซึ่งอยู่นอกขอบเขต) (Q12)
4. **ผู้ป่วยตามร่าง** (45 ปี ฯลฯ) — เจ้าของยอมรับ (ปิด Q1)
5. **ตัวหลอกใหม่ `dx_physiologic_discharge`** "ภาวะน้ำนมไหลตามสรีระ (physiologic nipple discharge)" = not_indicated (ป้ายตามคำของเจ้าของ) — source_page 824 (Fig 68.6A: "Discharge from multiple ducts or bilateral discharge is a common finding in healthy breasts" / "from a single duct orifice and may signify underlying disease"); 836 "Nipple discharge that is bilateral and comes from multiple ducts is not usually a cause for surgery" เป็นหลักฐานรอง (อยู่ใน summary ข้อ 3 แล้ว ผลของตัวเลือกจึงอ้างเฉพาะ 824) — ข้อสังเกต: คำว่า "น้ำนมไหล" ในป้ายอาจทำให้ผู้เล่นสับสนกับ `dx_galactorrhea` "ภาวะน้ำนมไหล (galactorrhea)…" ถ้าต้องการเปลี่ยนเป็น "ภาวะน้ำออกจากหัวนมตามสรีระ" บอกได้ (Q13); ขั้นซักประวัติไม่มีตัวหลอก — เจ้าของยอมรับ (ปิด Q6)
6. **delay_outcomes = []** — เจ้าของ: "ไม่ใส่" (ปิด Q7)
7. **ค่าเริ่มต้นที่ Claude เลือก (เจ้าของให้ Claude ตัดสิน):** ไม่ใส่ ductography (ปิด Q8); `ex_nipple_duct` ใช้ cue `inspect` (ปิด Q9); คง `tx_warm_soaks_abx` (ปิด Q10) แต่แก้เหตุผลตามผู้ตรวจ ข้อเสนอ 1 — เพิ่ม "ลานนมไม่แดง" ในผล `ex_inspection` (required) และเหตุผลอิง "ลานนมไม่แดง + ผลเซลล์วิทยาเข้าได้กับ papilloma" ไม่อิงข้อ acceptable; ข้อเสนอ 2 — ตัด "และไม่มีข้อใดเลย" ใน `od_staging_ct_bone` (เหลือ "ยังไม่ได้รับการวินิจฉัยว่าเป็นมะเร็ง" เหมือนเคส abscess); `od_us` source_page 836 → **826** ("US … is useful to further characterize suspicious lesions" / "US is most useful for image-guided aspirations, biopsies")
8. **งบ = 12** (required 9 + เผื่อ 3) (ปิด Q11)

**ตัวเลขฉบับแก้ 2:** ตัวเลือก 23 → **25** (+od_fna, +dx_physiologic_discharge); required **9** (ซักประวัติ 1, ตรวจร่างกาย 3, สั่งตรวจ **3** = mammography/US/FNA, วินิจฉัย 1, รักษา 1); acceptable 6 (od_mammo ออก, od_cnb เข้า); not_indicated **10** (ซักประวัติ 0, ตรวจร่างกาย 1, สั่งตรวจ 2, วินิจฉัย **5**, รักษา 2); summary 10 → **12**; `requires_before`: od_fna ← od_us, od_cnb ← od_us

**จำลองใหม่ (CaseSession + `public/data/tuning.json`):** required 9 → +100 เหลืองบ 3; required + acceptable 3 = 12 → +100; + acceptable 4 → งบหมด XP 0; mammography ก่อนตรวจร่างกาย → −20 "ทำผิดลำดับ"; US ก่อนตรวจร่างกาย → −20; FNA ก่อน US → −20 "ลำดับขั้นตอนไม่ถูกต้อง"; CNB ก่อน US → −20; **เพิ่ม CNB (acceptable) หลัง US → ไม่หัก XP (+100, งบเหลือ 2)**; CNB แทน FNA → −70; dx_physiologic_discharge → −40 (วินิจฉัยผิด)

> หมายเหตุ: ข้อ 2–9 ด้านล่างเป็นร่างแรก (2026-11-01) ส่วนที่ขัดกับข้อ 0 ให้ถือข้อ 0 เป็นปัจจุบัน (แก้แถวสำคัญในตารางข้อ 3 แล้ว)

ไฟล์เคส: `docs/drafts/cases/papilloma_nipple_discharge.json` (ร่าง เกมโหลดไม่ได้จนกว่าเจ้าของอนุมัติและย้ายไป `public/data/cases/` + ใส่ชื่อใน `public/data/cases/index.json`)
เอกสารตรวจ: `docs/review/papilloma_nipple_discharge.md` (สร้างด้วย `npm run review -- papilloma_nipple_discharge --draft`)
แหล่งอ้างอิง: Sabiston 22nd ed., Ch.68 "Diseases of the breast" — เลขหน้าในเคสคือ **เลขหน้าพิมพ์** (หน้า PDF = หน้าพิมพ์ − 818)
หน้าที่ใช้: 821 (Fig 68.3 ductogram — ไม่ได้ใส่ในเคส ดูข้อ 3.2), 823–825 (ซักประวัติ/ตรวจร่างกาย; Fig 68.6A น้ำออกจากรูท่อเดียว หน้า 824), 826 (diagnostic mammography), 828 (Table 68.2 BI-RADS), 829 (CNB), **836 (ส่วน "Nipple Discharge" + "Papillomas and Papillomatosis" — เนื้อหาหลักทั้งหมดของเคสนี้อยู่หน้านี้)**, 843 (CT/bone scan), 853 (DCIS อาจมาด้วยน้ำออกจากหัวนมท่อเดียว — ใช้ประกอบการปฏิเสธ hx_metastatic), 863 (Paget disease)
ตรวจข้อความกับภาพหน้า PDF 18 (836) และข้อความ pdftotext ของ 821, 823–829, 835, 843, 853, 863; quote_en ของ summary ทุกข้อตรวจด้วยสคริปต์เทียบข้อความหน้า (ยกเว้นข้อ 6 หน้า 828 ซึ่งเป็นตาราง ใช้ quote เดียวกับเคส fibroadenoma ที่ผู้ตรวจยืนยันกับภาพหน้าแล้ว); summary มี 10 ข้อ (ข้อ 9 = papilloma เล็กพบโดยบังเอิญ → ติดตาม; ข้อ 10 = ยังไม่ได้การวินิจฉัย + น้ำปนเลือดท่อเดียว → ผ่าตัดเอาท่อออก แยกกันเพื่อให้แต่ละข้อมีข้อความอ้างอิงของตัวเอง)

---

## ข้อจำกัดสำคัญของตำราสำหรับเคสนี้ (อ่านก่อน)

ส่วน "Nipple Discharge" และ "Papillomas and Papillomatosis" (836) ระบุ:
- น้ำออกจากหัวนมในผู้หญิงที่ไม่ได้ให้นมบุตรพบบ่อย และน้อยครั้งที่สัมพันธ์กับมะเร็ง (ชุดข้อมูล 5.9% และ 4% ในผู้ที่มีน้ำออกจากท่อเดียว; มะเร็งเหล่านั้นน้ำเป็นเลือดหรือ occult hemoglobin บวกแรง และส่วนใหญ่มีก้อนร่วม)
- ต้องหาว่า ข้างเดียว/สองข้าง, ท่อเดียว/หลายท่อ, มีเลือดปนหรือไม่
- สองข้าง + หลายท่อ มักไม่ต้องผ่าตัด; galactorrhea (น้ำนมสองข้าง) → ตรวจ prolactin ในเลือดถ้าไม่ได้ให้นม; น้ำปนเลือดสองข้างออกเอง → น่าจะจากต่อมไร้ท่อ สัมพันธ์กับการตั้งครรภ์และ hypothyroidism
- สาเหตุบ่อยสุดของน้ำออกเองจากท่อเดียว = solitary intraductal papilloma (60%–80%) ในท่อใหญ่ใต้หัวนม; duct ectasia 20% (น้ำออกหลายท่อ); มะเร็งพบน้อยมากถ้าไม่มีอาการแสดงอื่น; papilloma ที่อยู่ห่าง NAC เสี่ยงมะเร็งสูงกว่า (20%)
- "Physical exam and imaging should be performed to identify any underlying pathology that can be sampled and acted upon."
- ไม่มีการวินิจฉัย + น้ำปนเลือดจากท่อเดียว → มักต้องผ่าตัดเอาท่อนั้นออกเพื่อวินิจฉัยและควบคุมอาการ
- Papilloma: ส่วนใหญ่ <1 ซม., ใกล้หัวนมมักมีน้ำปนเลือด; มี atypia → upgrade ~50% → ผ่าตัด; มีน้ำปนเลือดหรือคลำได้ก้อน → แนะนำผ่าตัด; วิธี = แผลรอบลานนม หาท่อด้วย lacrimal probe หรือสี ตัดท่อนั้น; papilloma เล็กที่พบโดยบังเอิญไม่มี atypia (upgrade <10%) ติดตามใกล้ชิดได้

**ตำราไม่ได้ระบุ** (จึงไม่เขียนเป็นข้อความตำราในเคส): **อายุ**ที่พบบ่อยของ papilloma, ลักษณะอัลตราซาวนด์/mammography ของ papilloma (บอกเพียงว่า "น้อยครั้ง" เห็นเป็น density ใน mammogram), หมวด BI-RADS, วิธีกดหัวนมหาท่อ (trigger point), cytology ของน้ำจากหัวนม, การตรวจ occult blood ตามขั้นตอน, MRI สำหรับน้ำออกจากหัวนม, คำว่า "microdochectomy", ผลหลังผ่าตัด (น้ำหยุดหรือไม่), การติดตามหลังผ่าตัด, ผลเสียของการรักษาล่าช้า

## 1. รายละเอียดที่แต่งขึ้นเอง (ไม่ใช่ข้อมูลทางการแพทย์)
- ชื่อ "คุณสุดารัตน์ (นามสมมติ)" อายุ 45 ปี พนักงานบัญชี; ถ้อยคำผู้ป่วยทั้งหมด
- ชื่อเคส "น้ำออกจากหัวนมขวา" — ตั้งใจไม่บอกคำวินิจฉัย และ **vignette ไม่บอกว่าน้ำเป็นเลือด ออกเอง หรือออกท่อเดียว** เพื่อให้ `hx_discharge_character` และ `ex_nipple_duct` (required) มีความหมาย
- ข้าง = ขวา (ตรงกับข้างเริ่มต้นของฉาก 3 มิติ ไม่มีเหตุผลทางการแพทย์)
- ผู้ป่วยอยู่ในชุดคลุม ผลตรวจบรรยายเป็นข้อความเท่านั้น ไม่มีภาพ

## 2. รายละเอียดทางคลินิกที่ผู้สร้างเลือก (ขออนุมัติทีละข้อ)

| รายละเอียด | ค่าที่เลือก | เหตุผล / หน้า |
|---|---|---|
| ชนิดโรค | solitary intraductal papilloma ใกล้หัวนม มีน้ำปนเลือดออกเองจากท่อเดียว ข้างเดียว ไม่มีก้อน | 836: สาเหตุบ่อยสุดของน้ำออกเองจากท่อเดียว; papilloma ใกล้หัวนมมักมีน้ำปนเลือด; ตั้งใจ **ไม่** ให้อยู่ห่าง NAC (836: ห่าง NAC เสี่ยงมะเร็ง 20% — ทำให้เคสสับสน) |
| อายุ | **45 ปี (ยังมีประจำเดือน)** | **ตำราไม่ระบุอายุของ papilloma** — ผู้สร้างเลือกช่วง 40 ปี เพื่อให้ diagnostic mammography สมเหตุผล (826) และไม่ซ้ำประเด็น "อายุน้อยทำ mammogram เกิน" ของเคส fibroadenoma (Q1) |
| ไม่ได้ให้นมบุตร/ไม่ตั้งครรภ์ | ลูกคนเล็ก 10 ขวบ เลิกให้นมนานแล้ว ไม่ใช้ฮอร์โมน | 836 กล่าวถึง "nonlactating female"; ตัด galactorrhea/สาเหตุจากการตั้งครรภ์ |
| ระยะเวลา | ~1 เดือน | ผู้สร้างเลือก (ตำราไม่ได้กำหนด) |
| ลักษณะน้ำ | สีแดงคล้ำคล้ายเลือด ออกเอง (คราบติดเสื้อชั้นใน) | 836 "spontaneous", "bloody discharge from a single duct"; สี "แดงคล้ำ" ผู้สร้างเลือก |
| ตรวจดู | ปกติ หัวนมไม่บุ๋ม ไม่มีผื่น รอยถลอก หรือสะเก็ด | 824 (หัวข้อตรวจ: retraction, inversion, excoriation/Paget) — ผลปกติที่แต่ง ใช้ตัด Paget (863) |
| ตรวจหัวนม | น้ำสีแดงคล้ำออกจากรูท่อเดียวที่หัวนมขวา | 836 + Fig 68.6A (824) — **ไม่เขียนวิธีกด/บีบหัวนม เพราะตำราไม่ได้บรรยาย** |
| คลำ | ไม่พบก้อน รวมใต้หัวนม/ลานนม | 825 ("the tissue under the NAC"); ไม่มีก้อนทำให้ประโยค 836 "in the absence of a palpable mass" ใช้ได้ |
| ต่อมน้ำเหลือง | ไม่โต | ผลปกติที่แต่ง |
| Mammography (required — เจ้าของ 2026-11-02) | ไม่พบก้อน/ความหนาแน่นผิดปกติ/หินปูน — **BI-RADS 1** (เจ้าของ) | 836: papilloma "น้อยครั้ง" เห็นเป็น density ใน mammogram; ผลจึงปกติ — ผลที่แต่ง |
| อัลตราซาวนด์ | "รอยโรคเนื้อตันขนาดประมาณ 0.8 ซม. อยู่ในท่อน้ำนมใหญ่ใต้หัวนมขวา" — **BI-RADS 4** (เจ้าของ 2026-11-02) | **คำบรรยาย US เป็นของผู้สร้าง ตำราไม่ได้บรรยายลักษณะ US ของ papilloma** — ตำแหน่ง (ท่อใหญ่ใต้หัวนม) และขนาด (<1 ซม.) มาจาก 836; source_page = **826** ("it is useful to further characterize suspicious lesions"); ไม่ใส่คำว่าท่อขยาย/echo descriptor |
| ผล FNA (required — **การตัดสินของเจ้าของ ต่างจากตำรา**; CNB ตัดออกในฉบับแก้ 3) | "ผลตรวจเซลล์ (cytology) เข้าได้กับ papilloma ไม่พบเซลล์มะเร็ง" | ผลที่แต่งตามการตัดสินของเจ้าของ (ข้อ 0); ไม่อ้างการวินิจฉัยทางจุลพยาธิหรือ atypia; การผ่าตัดยังแนะนำเพราะมีน้ำปนเลือด (836) |

## 3. ตัวเลือกทั้งหมด (ฉบับแก้ 3: 24 ข้อ) — ป้าย หน้า ข้อความต้นฉบับ (≤20 คำ)

| id | ขั้น | ป้าย | หน้า | ข้อความต้นฉบับ / เหตุผล |
|---|---|---|---|---|
| hx_discharge_character | history | **required** | 836 | "It is important to establish whether the discharge comes from one breast or both breasts" + "specifically whether it contains blood" |
| hx_other_symptoms | history | acceptable | 823 | "asked about the history of a mass, breast pain, nipple discharge, swelling of the breast, and any skin changes" |
| hx_reproductive | history | acceptable | 823 | "In premenopausal females, a recent history of pregnancy and lactation should be" [noted — 824]; 836 "nonlactating female" |
| hx_prior_breast | history | acceptable | 823 | "prior breast conditions, including prior breast imaging and biopsies" |
| hx_family | history | acceptable | 824 | "any cancer, but especially of the breast and ovaries" |
| ex_inspection | exam | **required** | 824 | "The breasts are visually inspected for obvious masses, asymmetries, and skin changes" + "The nipples are examined … for the presence of retraction, nipple inversion, or excoriation" — required เพื่อให้สอดคล้องกับการตัดสินของเจ้าของในเคส fibroadenoma/abscess และใช้ตัด Paget |
| ex_nipple_duct | exam | **required** | 836 | "determine whether it comes from multiple duct orifices or just one; and characterize the discharge" (Fig 68.6A หน้า 824: "the discharge is from a single duct orifice and may signify underlying disease") — **scene_cue = `inspect`** (ไม่มี cue สำหรับตรวจหัวนม; ไม่ใช้ `palpate_breast` เพราะตำราไม่ได้บรรยายการกด — Q9) |
| ex_palpation | exam | **required** | 825 | "systematic palpation of each quadrant and the tissue under the NAC" — การไม่พบก้อนสำคัญต่อการแปลผล (836 "in the absence of a palpable mass…") |
| ex_nodes | exam | acceptable | 825 | "palpates each axilla … The supraclavicular and infraclavicular spaces are similarly palpated" |
| ex_sitting_only | exam | not_indicated | 825 | "Palpation of the breast is always done with the patient lying supine on a solid examining surface" (ตัวหลอกเดียวกับ 2 เคสที่อนุมัติแล้ว) |
| od_mammo | order | **required** (เจ้าของ 2026-11-02) | 826 | "of clinical findings or symptoms, diagnostic mammography is indicated" (826) + "in the absence of a palpable mass or suspicious findings on mammography, discharge is rarely associated with cancer" (836) — BI-RADS 1 (เจ้าของ) |
| od_us | order | **required** | **826** (ฉบับแก้ 2; เดิม 836) | "it is useful to further characterize suspicious lesions" / "US is most useful for image-guided aspirations, biopsies" (826); 836 "Physical exam and imaging should be performed…" เป็นหลักฐานรอง — **BI-RADS 4** (เจ้าของ 2026-11-02) |
| od_fna (ใหม่) | order | **required** (**การตัดสินของเจ้าของ ต่างจากตำรา**) | 828 | "Historically, fine-needle aspiration (FNA) was a common tool used in the diagnosis of breast masses." — `requires_before: ["od_us"]`; ผลเซลล์วิทยาแต่งตามการตัดสินของเจ้าของ (ข้อ 0.3) |
| ~~od_cnb~~ | order | **ตัดออก (ฉบับแก้ 3, เจ้าของ Q12)** | 829 | (ฉบับแก้ 2 = acceptable; ตัดออกเพื่อไม่ให้ผู้เลือก CNB แทน FNA ถูกหัก −70) |
| od_prolactin | order | not_indicated | 836 | "In the absence of lactation or a history of recent lactation, galactorrhea may be associated with increased production of prolactin" — ผู้ป่วยมีน้ำปนเลือดข้างเดียว ไม่ใช่น้ำนม ("diagnosed only when the discharge is milky") |
| od_staging_ct_bone | order | not_indicated | 843 | "CT scans, bone scans, and other imaging studies are generally reserved for patients with clinically positive nodes" — ฉบับแก้ 2 ตัด "และไม่มีข้อใดเลย" (เหตุผล = ยังไม่ได้วินิจฉัยมะเร็ง; ข้อเสนอ 2 ของผู้ตรวจ) |
| dx_papilloma | diagnosis | **required** | 836 | "The most common cause of spontaneous nipple discharge from a single duct is a solitary intraductal papilloma (60%–80%)"; "true polyps of epithelial-lined breast ducts"; "Papillomas located close to the nipple are often accompanied by bloody nipple discharge" |
| dx_duct_ectasia | diagnosis | not_indicated | 836 | "subareolar duct ectasia producing inflammation and dilatation of large collecting ducts under the nipple, yielding discharge from multiple ducts" — ผู้ป่วยออกท่อเดียว + CNB = papilloma |
| dx_galactorrhea | diagnosis | not_indicated | 836 | "A milky discharge from both breasts is termed galactorrhea" / "diagnosed only when the discharge is milky" |
| dx_physiologic_discharge (ใหม่) | diagnosis | not_indicated (เจ้าของ 2026-11-02) | 824 | "Discharge from multiple ducts or bilateral discharge is a common finding in healthy breasts." (Fig 68.6A) — 836 "not usually a cause for surgery" เป็นหลักฐานรอง |
| dx_carcinoma | diagnosis | not_indicated | 836 | "Cancer is a very unusual cause of discharge in the absence of other signs." + "in the absence of a palpable mass or suspicious findings on mammography, discharge is rarely associated with cancer" — ฉบับแก้ 2: เหตุผลอิง คลำไม่พบก้อน + mammography ปกติ (ตอนนี้ required) + FNA ไม่พบเซลล์มะเร็ง (ไม่อ้างว่าตัดมะเร็งได้ 100%) |
| dx_paget | diagnosis | not_indicated | 863 | "characterized clinically by nipple erythema and irritation with associated pruritus and may progress to crusting and ulceration" — หัวนมผู้ป่วยปกติ (ex_inspection) |
| tx_duct_excision | treatment | **required** | 836 | "Excision is also recommended when papillomas are accompanied by bloody discharge or a palpable mass." + "circumareolar incision, identification of the involved duct using a lacrimal probe or dye, and excision of that duct" — **ไม่ใช้คำ microdochectomy (ไม่มีในตำรา)** และไม่เขียนผลหลังผ่าตัด |
| tx_observe | treatment | not_indicated | 836 | "Small incidental papillomas with no atypia have an upgrade rate of less than 10% and can therefore be closely followed." — ผู้ป่วยรายนี้ไม่ใช่ "พบโดยบังเอิญ" และมีน้ำปนเลือด → ตำราแนะนำผ่าตัด |
| tx_warm_soaks_abx | treatment | not_indicated | 836 | "Subareolar infections may initially manifest as subareolar pain and mild erythema. Warm soaks and oral antibiotics may be effective" — ฉบับแก้ 2: เหตุผลอิง ลานนมไม่แดง (ex_inspection, required) + ผลเซลล์วิทยาเข้าได้กับ papilloma |

**สรุปจำนวน (ฉบับแก้ 3):** required **9** (ซักประวัติ 1, ตรวจร่างกาย 3, สั่งตรวจ 3, วินิจฉัย 1, รักษา 1); acceptable 5; not_indicated 10 (ซักประวัติ **0**, ตรวจร่างกาย 1, สั่งตรวจ 2, วินิจฉัย 5, รักษา 2); รวม 24 ตัวเลือก

### 3.1 ทำไมขั้นซักประวัติไม่มีตัวหลอก
ตัวเลือกที่พิจารณา: `hx_metastatic` (ถามอาการแพร่กระจาย) เหมือนเคส fibroadenoma — **ไม่ใส่**: ตำรา 823 ให้ถาม "If a cancer diagnosis is suspected" และเคสนี้ต่างจาก fibroadenoma ตรงที่ **น้ำปนเลือดจากท่อเดียวเป็นลักษณะที่ตำราโยงกับมะเร็ง** (836: มะเร็งที่พบ 5.9% "the fluid was bloody or tested strongly positive for occult hemoglobin"; 853: DCIS "Rarely … manifests … as unilateral, single-duct nipple discharge") จึงไม่มีหลักฐานชัดว่าการถามเป็นสิ่งผิด — การตัดสินของเจ้าของในเคส fibroadenoma (อายุน้อย) ไม่ได้ใช้กับเคสนี้โดยตรง (Q6) ค้นหัวข้อซักประวัติอื่นที่ตำราว่า "ไม่ควรถาม" แล้ว ไม่พบ

### 3.2 ตัวเลือกที่พิจารณาแล้วปฏิเสธ
| ตัวเลือก | เหตุผล |
|---|---|
| ผ่าตัดเอาท่อออกเพื่อวินิจฉัยเป็นขั้นแรก = not_indicated | **ห้ามตั้งเป็น not_indicated**: 836 "Without a diagnosis, bloody discharge from a single duct often requires surgical excision of the involved duct to establish a diagnosis" ตำรารับรองเส้นทางนี้เมื่อภาพไม่พบรอยโรค ในเคสนี้ US พบรอยโรคที่เจาะได้จึงใช้ CNB ก่อน (836 "can be sampled and acted upon"; 829) — ไม่ใส่เป็นตัวเลือก (Q5) |
| `hx_metastatic` | ดู 3.1 |
| Ductography (ductogram) | 821 Fig 68.3 "Occasionally used to evaluate surgically significant nipple discharge" = ตำรารับรอง (acceptable) **แต่ต้องแต่งผล** (ตำราไม่บรรยายผล ductogram ของ papilloma) และ 826 ระบุ BI-RADS สำหรับ "mammography, US, or MRI" เท่านั้น — ไม่ใส่ ขอเจ้าของตัดสิน (Q8) |
| MRI | 827–828 รายการข้อบ่งชี้ไม่มีน้ำออกจากหัวนม แต่ก็ไม่ได้ห้าม; ต้องแต่งผล → ไม่ใส่ |
| Cytology ของน้ำจากหัวนม | ตำราไม่พูดถึง (cytology ใน 835 เป็นของน้ำจากถุงน้ำ) |
| ตรวจ occult blood ในน้ำ | 836 กล่าวว่า "tested strongly positive for occult hemoglobin" เป็นข้อมูลของชุดผู้ป่วย ไม่ใช่ขั้นตอนที่แนะนำ; น้ำในเคสเป็นเลือดชัดอยู่แล้ว → ไม่ใส่ |
| ตรวจ TSH / ไทรอยด์ | 836 โยง hypothyroidism กับน้ำปนเลือด **สองข้าง** แต่ไม่ได้บอกให้ตรวจ TSH → ไม่ใส่ (ต่างจาก prolactin ที่ตำราบอกให้ตรวจชัดเจน) |
| ~~FNA~~ | (ร่างแรกปฏิเสธ: 828 ใช้ "Historically"; CNB เป็นวิธีหลัก 829) → **ฉบับแก้ 2–3: เจ้าของให้ใช้ FNA เป็น required (ต่างจากตำรา) และตัด CNB ออก** |
| Mastectomy / ผ่าตัดท่อน้ำนมใต้ลานนมทั้งหมด (central duct excision) | ตำราไม่ได้บอกว่าผิดสำหรับ papilloma (การตัดท่อทั้งหมดใช้กับ subareolar infection ซ้ำ 836) — ไม่มีหลักฐานพอสำหรับ not_indicated → ไม่ใส่ |
| ให้ความมั่นใจเท่านั้น (ไม่ทำอะไร) | ซ้ำกับ `tx_observe` |

## 4. จุดที่ตำราไม่ชัด/เงียบ
- อายุ, ลักษณะภาพ, หมวด BI-RADS ของ papilloma — ไม่มีในตำรา (ข้อ 2, 5)
- แต่ละตัวเลือกใส่หน้าได้หน้าเดียว: `ex_nipple_duct` ใส่ 836 (Fig 68.6A หน้า 824 เป็นหลักฐานรอง); `od_us` ใส่ **826** (ความหมาย BI-RADS 4 อยู่ 828; "imaging should be performed" 836 เป็นหลักฐานรอง); `od_fna` ใส่ 828 (FNA คืออะไร; การใช้ FNA ในเคสเป็นการตัดสินของเจ้าของ)
- ตำราไม่ได้บอกว่าผ่าตัดแล้วน้ำหยุด — ผลการรักษาจึงเขียนเฉพาะคำแนะนำและวิธีผ่าตัด

## 5. BI-RADS

**ปัจจุบัน (เจ้าของ 2026-11-02):** อัลตราซาวนด์ = **BI-RADS 4** (หมวด 4 ไม่แบ่งย่อย; 828 "Suspicious abnormality" → "Perform biopsy"), source_page **826**; mammography = **BI-RADS 1** (828 "Negative (0% chance of malignancy)"); ผลตรวจภาพไม่มีประโยคหัตถการ (ไม่มี "แนะนำให้เจาะชิ้นเนื้อ"); การเจาะตรวจ = FNA (required, เจ้าของ) — ไม่มีตัวเลือก CNB แล้ว (ฉบับแก้ 3)

> **ประวัติร่างแรก (2026-11-01) — ถูกแทนที่ด้วยข้อ 0 แล้ว:** ข้อความด้านล่างถึงก่อนข้อ 6 เป็นข้อเสนอเดิม (4A, od_cnb = required) เก็บไว้เป็นประวัติเท่านั้น
ตำรา **ไม่ได้กำหนดหมวด BI-RADS ให้ papilloma/น้ำออกจากหัวนม** (836 ไม่มีคำว่า BI-RADS; ดู `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/birads-ch68.md`) หน้า 828 (Table 68.2) ใช้อธิบายความหมายของหมวดเท่านั้น

**[ร่างแรก — แทนที่แล้ว: ปัจจุบัน BI-RADS 4 / หน้า 826]** อัลตราซาวนด์ (`od_us`) — เคยเสนอ BI-RADS 4A (828: "Suspicious abnormality; 4a (2%—10% malignant)" → "Perform biopsy")
| ตัวเลือก | ผลต่อเคส |
|---|---|
| 4A (ข้อเสนอร่างแรก — ไม่ใช้) | สอดคล้องกับ `od_cnb` = required (od_cnb ถูกตัดออกในฉบับแก้ 3) (หมวด 4 → เจาะชิ้นเนื้อ) และแนวทางเดียวกับเคส fibroadenoma ที่เจ้าของเลือก 4A |
| 4B | การดูแลเหมือนกัน (เจาะชิ้นเนื้อ) สื่อความสงสัยมากขึ้น — แก้เฉพาะข้อความ |
| 3 | ตาราง = ติดตาม 6 เดือน ขัดกับการเจาะตรวจที่เป็น required (ร่างแรก CNB; ปัจจุบัน FNA) และขัดกับ 836 ที่แนะนำผ่าตัดเมื่อมีน้ำปนเลือด → ต้องเปลี่ยนโครงเคส |
| 1/2 (ภาพไม่พบรอยโรค) | เปลี่ยนเป็นเส้นทาง 836 "Without a diagnosis … surgical excision of the involved duct to establish a diagnosis" → ไม่มีการเจาะตรวจก่อนผ่าตัด และการวินิจฉัยต้องมาจากผลผ่าตัด ซึ่งชนกับกฎเกม "วินิจฉัยก่อนรักษา" (Q5) |

**Mammography (`od_mammo`) — เสนอ BI-RADS 1 (Negative) [เจ้าของอนุมัติ 2026-11-02; od_mammo = required]** (828: "Negative (0% chance of malignancy)" → "Annual screening"); ทางเลือก: 2 (benign finding) หรือ 0 (incomplete — ต้องตรวจเพิ่มด้วย US; 828 "Obtain additional … modality (ultrasound…)") ซึ่งจะสอนว่าต้องทำ US ต่อ แต่ผู้เล่นทำ US ได้อยู่แล้ว
- `od_staging_ct_bone` ผลเป็นข้อความ "ไม่มีข้อบ่งชี้" จึงไม่ใส่ BI-RADS (เหมือน 2 เคสก่อน)

**กฎ round 62:** ผลตรวจภาพเขียนเฉพาะสิ่งที่พบ + หมวด BI-RADS ไม่มีประโยคหัตถการ — `od_us` (ปัจจุบัน BI-RADS 4) **ไม่ใส่** วลี "แนะนำให้เจาะชิ้นเนื้อ" (ต่างจาก `od_us` ของ fibroadenoma ที่มีวลีนี้) — **Q3 ปิดแล้ว 2026-11-02: เจ้าของให้ไม่ใส่ประโยคหัตถการ**

summary ข้อ 6 (828; ปัจจุบันอธิบายหมวด 4 และ 1) ใช้คำชี้แจงเดียวกับเคส fibroadenoma ที่เจ้าของอนุมัติ ("หมวด BI-RADS เป็นการประเมินของรังสีแพทย์ต่อรอยโรคแต่ละก้อน ไม่ใช่หมวดตายตัวของโรคใดโรคหนึ่ง") และเพิ่มความหมายหมวด 1 ("Annual screening") เพราะ mammography ในเคสเป็น BI-RADS 1

## 6. `requires_before` (การตัดสินของเจ้าของ)
- ~~`od_cnb` ← `od_us`~~ (ตัด CNB ออกในฉบับแก้ 3) → ปัจจุบัน: **`od_fna` → `requires_before: ["od_us"]`** (FNA นำทางด้วย US; ฉบับแก้ 2) — ใช้ที่เดียว
- ไม่ใส่ `od_us` ← `od_mammo` (826 "US is useful in determining whether a lesion detected by mammography is solid or cystic" ไม่ได้บังคับลำดับ; mammography เป็น required ตั้งแต่ฉบับแก้ 2 และเจ้าของสั่งไม่ให้มี requires_before ระหว่างสองข้อนี้)
- ไม่ใส่ `tx_duct_excision` ← `od_fna` (เกมบังคับ required ขั้นสั่งตรวจก่อนวินิจฉัย/รักษาอยู่แล้ว)

## 7. ผลของความล่าช้า (delay_outcomes)
**ว่าง** — ตำรา 836 ไม่ได้ระบุผลเสียของการวินิจฉัย/รักษาล่าช้าของ papilloma (ประโยค upgrade 50% เป็นของ papilloma ที่มี atypia ไม่ได้โยงกับความล่าช้า) เกมจะแสดงคำว่า "ล่าช้า" — เจ้าของต้องการกำหนดข้อความเองหรือไม่ (เหมือนเคส abscess) (Q7)

## 8. action_budget — **ปัจจุบัน 12** (required 9 + เผื่อ 3; การจำลองปัจจุบันอยู่ในข้อ 0 ฉบับแก้ 3)

> **ประวัติร่างแรก (งบ 11, required 8, มี od_cnb) — ถูกแทนที่แล้ว:**
- required 8 ข้อ → เผื่อ **3** (เท่ากับ 2 เคสก่อน)
- จำลองด้วย CaseSession + `public/data/tuning.json` (สคริปต์ชั่วคราวในสแครชแพด สร้างใหม่ได้ด้วย tsx + loadCase/CaseSession/parseTuning):
  - required 8 ข้อตามลำดับ → เหลืองบ 3, XP **+100**, delay 0
  - required + acceptable 3 ข้อ (11) → งบหมดพอดีที่การรักษา, XP **+100**
  - required + acceptable 4 ข้อ (12) → งบหมดก่อนรักษา, XP 0, delay 1 (R13)
  - ข้ามขั้น: สั่ง US หลังซักประวัติ ก่อนตรวจร่างกาย → **−20** "ทำผิดลำดับ: ส่งตรวจอัลตราซาวนด์เต้านม … (ต้องทำ ตรวจดูเต้านมในท่านั่ง… ก่อน)" XP สุทธิ −20 (เสียโบนัส 100 เพราะ delay 1)
  - ~~`requires_before`: CNB ก่อน US~~ (od_cnb ตัดออกในฉบับแก้ 3; ปัจจุบันทดสอบ FNA ก่อน US → −20) → **−20** "ลำดับขั้นตอนไม่ถูกต้อง: ต้องทำ ส่งตรวจอัลตราซาวนด์เต้านม … ก่อน แล้วจึงทำ ส่งเจาะชิ้นเนื้อ…" XP สุทธิ −20
  - ตัวหลอก tx_observe → XP −40; od_prolactin → XP −20

## 9. คำถามค้างถึงเจ้าของ
*(ฉบับแก้ 2, 2026-11-02: เจ้าของ/ผู้ประสานงานตอบ Q1–Q11 แล้ว — ดูข้อ 0)*

1. ~~Q1 ผู้ป่วย~~ (ตอบแล้ว: ยอมรับตามร่าง)
2. ~~Q2 BI-RADS~~ (ตอบแล้ว: US = 4 ไม่แบ่งย่อย, mammography = 1)
3. ~~Q3 วลี "แนะนำให้เจาะชิ้นเนื้อ"~~ (ตอบแล้ว: ไม่ใส่ประโยคหัตถการในผลตรวจภาพ)
4. ~~Q4 od_mammo~~ (ตอบแล้ว: required)
5. ~~Q5 เส้นทางวินิจฉัย~~ (ตอบแล้ว: US พบรอยโรค → **FNA** (เจ้าของ ต่างจากตำรา) → ผ่าตัดท่อ; CNB ตัดออกในฉบับแก้ 3; คำบรรยาย US ที่แต่งคงไว้)
6. ~~Q6 ซักประวัติไม่มีตัวหลอก~~ (ตอบแล้ว: ยอมรับ)
7. ~~Q7 delay_outcomes~~ (ตอบแล้ว: ไม่ใส่)
8. ~~Q8 ductography~~ (ค่าเริ่มต้นของ Claude: ไม่ใส่)
9. ~~Q9 scene_cue~~ (ค่าเริ่มต้นของ Claude: `inspect`)
10. ~~Q10 tx_warm_soaks_abx~~ (ค่าเริ่มต้นของ Claude: คงไว้ แก้เหตุผล)
11. ~~Q11 งบ~~ (ตอบแล้ว: 12 = required 9 + 3)
12. ~~Q12 CNB แทน FNA ถูกหัก −70~~ (ตอบแล้ว 2026-11-02: "ตัดตัวเลือก CNB ออก" — ฉบับแก้ 3)
13. ~~Q13 ป้าย dx_physiologic_discharge~~ (ตอบแล้ว 2026-11-02: เปลี่ยนเป็น "ภาวะน้ำออกจากหัวนมตามสรีระ" — ฉบับแก้ 3)

*ไม่มีคำถามค้าง (ฉบับแก้ 3)*
