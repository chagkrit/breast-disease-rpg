# บันทึกสำหรับเจ้าของ: ร่างเคส DCIS (ductal carcinoma in situ) — ฉบับแก้ 2b (เจ้าของอนุมัติ 2026-11-02)

**เจ้าของอนุมัติ 2026-11-02** — ย้ายไฟล์เคสไป `public/data/cases/dcis.json` และใส่ใน `public/data/cases/index.json` แล้ว (ไม่แก้เนื้อหาทางการแพทย์; บรรทัด "สถานะ" ด้านล่างเป็นของเดิมก่อนอนุมัติ); ไฟล์นี้เก็บเป็นบันทึกประกอบ

**สถานะ:** ร่างฉบับแก้ 2 (ตามการตัดสินของเจ้าของ + ข้อแก้ของผู้ตรวจ PDF) — รอเจ้าของอนุมัติขั้นสุดท้าย; เกมยังโหลดเคสนี้ไม่ได้ (ยังไม่อยู่ใน `public/data/cases/` และ `index.json`)

## 0. ฉบับแก้ 2 (2026-11-02) — การตัดสินของเจ้าของ + ข้อแก้ของผู้ตรวจ PDF

ผู้ตรวจ PDF อิสระ (`.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/dcis-verification.md`): SUPPORTED 33/37, UNSUPPORTED 1 (เหตุผลใน `od_staging_ct_bone`), QUOTE_MISMATCH 3 (ข้อความอ้างอิงในบันทึกนี้ยาวเกิน 20 คำ — ไม่กระทบข้อความในเกม); เห็นด้วยกับเส้นทางการรักษา

**การตัดสินของเจ้าของ (2026-11-02)**
1. **Q1 + Q12 ปิด:** ผู้ป่วยและรูปแบบโรคคงตามร่าง (52 ปี, 1.5 ซม., DCIS high grade ชนิด comedo, ER positive); คำบรรยายผลพยาธิที่แต่ง (comedo/necrosis/ER positive) ยอมรับ
2. **Q2 ปิด:**
   - vignette คง **BI-RADS 0** ของแมมโมแกรมคัดกรอง แต่**ตัดวลีการดูแล** ("ยังประเมินไม่ครบ … ต้องตรวจเพิ่มเติม") และคำพูดผู้ป่วย "ห้องเอกซเรย์ให้มาพบหมอค่ะ" ออก — vignette เหลือ "ผลแมมโมแกรมคัดกรองประจำปีของเต้านมขวารายงานเป็น BI-RADS 0"; ความหมายของหมวด 0 ย้ายไปอยู่ใน summary ข้อ 4
   - `od_diag_mammo` = **BI-RADS 4C** — ผล: "… — BI-RADS 4C (ผิดปกติที่น่าสงสัย โอกาสเป็นมะเร็ง 50%–95%)" (ความหมายจาก 828 เท่านั้น: "Suspicious abnormality" / "4c (50%–95% malignant)"); ผลตรวจภาพไม่มีประโยคหัตถการ/การดูแล
   - summary ข้อ 4 เขียนใหม่ครอบคลุมหมวด 0 และ 4C — quote_en ใหม่ (13 คำ): "Incomplete assessment … Suspicious abnormality … 4c (50%–95% malignant) … Obtain additional mammogram views … Perform biopsy"
3. **Q6 ปิด (ยาต้านฮอร์โมน):** ป้ายการรักษา required คงเป็น BCS + ฉายรังสีทั้งเต้า; **summary ข้อ 10 เขียนใหม่** อ้าง 855 ว่าผู้ป่วยที่มี comedonecrosis อยู่ในกลุ่ม "most likely to benefit from tamoxifen" และยาต้านฮอร์โมน "may be used" = **ให้พิจารณา** ไม่ใช่ขั้นตอนที่ต้องเลือกในเคส; ตัดวงเล็บ "(เช่นผู้ป่วยรายนี้)" ออก; ตัดประโยคเคมีบำบัดออกจากข้อนี้ (มีตัวเลือก `tx_chemo` สอนอยู่แล้ว) — quote_en ใหม่ (19 คำ): "may be used … recommended only when the DCIS is positive for ER … most likely to benefit from tamoxifen … comedonecrosis"
4. **Q7 ปิด:** `delay_outcomes` = [{"ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม", 838}] (838 "If not treated, DCIS can transform into an invasive cancer")

**ข้อแก้ที่ผู้ตรวจบังคับ**
5. `od_staging_ct_bone`: ตัด "และยังไม่ได้รับการวินิจฉัยว่าเป็นมะเร็ง" (ผิดเมื่อผู้เล่นสั่งหลัง CNB พบ DCIS ซึ่งเป็นมะเร็งเต้านม 853/854) → ใช้ข้อความของผู้ตรวจ: ไม่มีข้อใดเข้าเกณฑ์ 843 "จากข้อมูลที่มี" + DCIS ที่ไม่พบการลุกลามแพร่กระจายต่ำมาก (<1%, **855 = หลักฐานรอง**); source_page คง 843 — **แก้ต่อ (ผู้ประสานงาน 2026-11-02):** ตัดวลี "และ DCIS ที่ไม่พบการลุกลาม…(น้อยกว่า 1%)" ออกจาก result_th เพราะถ้าผู้เล่นสั่งก่อน CNB จะบอกใบ้การวินิจฉัย — เหตุผลเหลือเกณฑ์ 843 อย่างเดียว ("ไม่มีข้อใดเข้าเกณฑ์จากข้อมูลที่มี") ซึ่งถูกทั้งก่อนและหลังผลชิ้นเนื้อ
6. ตัดข้อความอ้างอิงในบันทึกที่ยาวเกิน 20 คำ (hx_symptoms 823, dx_idc 854, dx_lcis 831, แถว MRI 828 ในข้อ 3.2) ให้ ≤20 คำ ด้วย "…"

**ค่าเริ่มต้นของ Claude (เจ้าของเปลี่ยนได้)**
- Q3: ไม่ใส่ตัวเลือกอัลตราซาวนด์ (และ US-guided CNB)
- Q4: FNA คง not_indicated (ตำรา 828 ชัดเจน)
- Q5: `hx_metastatic` คง acceptable
- Q8: งบ 10
- Q9: ป้ายวินิจฉัยคงตามร่าง
- Q10: ไม่ใส่ตัวเลือก MRI
- Q11: **เขียนเหตุผล `tx_bcs_alone` ใหม่** ไม่อ้างข้อมูล E5194 high grade ≤1 ซม. แล้ว — อิง 854 เท่านั้น: ฉายรังสีแนะนำในผู้ป่วยส่วนใหญ่ และกลุ่มเดียวที่ดูเหมือนได้ผลดีโดยไม่ฉายรังสีคือรอยโรคเล็ก grade ต่ำ/ปานกลาง ผู้ป่วยรายนี้เป็น high grade

**ตัวเลขฉบับแก้ 2 (ไม่เปลี่ยน):** ตัวเลือก 23; required 7 (1/2/2/1/1); acceptable 6; not_indicated 10; summary 10; งบ 10; `requires_before` 1; delay_outcomes **1**

**จำลองใหม่ (CaseSession + `public/data/tuning.json`):** required 7 → **+100** เหลืองบ 3; diagnostic mammography ก่อนตรวจร่างกาย → **−20** "ทำผิดลำดับ"; CNB ก่อน diagnostic mammography → **−20** "ลำดับขั้นตอนไม่ถูกต้อง"; mastectomy + SLNB → **+100**; ตัวหลอกการรักษาแต่ละข้อ → −40 และ delay 1 แสดงข้อความ delay_outcomes "ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม"

> ข้อ 1–9 ด้านล่างเป็นร่างแรก (แก้แถวที่เปลี่ยนแล้ว) ส่วนที่ขัดกับข้อ 0 ให้ถือข้อ 0

ไฟล์เคส: `docs/drafts/cases/dcis.json`
เอกสารตรวจ: `docs/review/dcis.md` (สร้างด้วย `npm run review -- dcis --draft`)
แหล่งอ้างอิง: Sabiston 22nd ed., Ch.68 "Diseases of the breast" — เลขหน้าในเคสคือ **เลขหน้าพิมพ์** (หน้า PDF = หน้าพิมพ์ − 818)
หน้าที่ใช้: 823–825 (ซักประวัติ/ตรวจร่างกาย), 826 (diagnostic mammography), 827 (Fig 68.7B หินปูนของ DCIS — หลักฐานรอง), 828 (Table 68.2 BI-RADS; FNA), 829 (CNB / stereotactic / clip; excisional biopsy), 831 (LCIS), 838 (พยาธิของ DCIS, comedo, ถ้าไม่รักษา), 843 (CT/bone scan), 846 (BCS, การระบุตำแหน่งรอยโรคที่คลำไม่ได้, margin 2 มม.), **853–855 (หัวข้อ "Treatment of Ductal Carcinoma In Situ" — เนื้อหาหลักของเคส)**, 863 (Paget)
วิธีตรวจ: อ่านข้อความ pdftotext ของทุกหน้าข้างต้น; quote_en ของ summary ทั้ง 10 ข้อและวลีสำคัญในผลตัวเลือกตรวจด้วยสคริปต์เทียบข้อความหน้า (ผ่านทั้งหมด)

**ตัวเลข:** ตัวเลือก **23**; required **7** (ซักประวัติ 1, ตรวจร่างกาย 2, สั่งตรวจ 2, วินิจฉัย 1, รักษา 1); acceptable 6 (ซักประวัติ 4, ตรวจร่างกาย 1, รักษา 1); not_indicated 10 (ซักประวัติ **0**, ตรวจร่างกาย 1, สั่งตรวจ 3, วินิจฉัย 3, รักษา 3); summary **10**; งบ **10** (required 7 + เผื่อ 3); `requires_before` 1 ที่

---

## ข้อจำกัดสำคัญของตำราสำหรับเคสนี้ (อ่านก่อน)

ตำรา (853) ระบุ:
- DCIS ประมาณ 20% ของมะเร็งเต้านมที่วินิจฉัยใหม่; **ส่วนใหญ่พบจากแมมโมแกรมคัดกรองเป็นกลุ่มหินปูนโดยคลำไม่พบสิ่งผิดปกติ**; น้อยครั้งมาด้วยก้อนหรือน้ำออกจากหัวนมท่อเดียว
- แมมโมแกรม: หินปูนเป็นกลุ่มไม่มี density ร่วม 75%, หินปูน + density 15%, density อย่างเดียว 10%; หินปูนอยู่ชิดกัน pleomorphic อาจเป็นเส้นหรือแตกกิ่ง
- DCIS เป็นตัวตั้งต้นของ IDC (ลุกลาม 10%–64%); รอยโรคใหญ่ คลำได้ก้อน high grade และวัยก่อนหมดประจำเดือน upgrade มากกว่า
- การรักษา (853–855): ตัดสินตามขนาด grade ER microinvasion อายุ และความต้องการของผู้ป่วย; ทางเลือก = mastectomy, BCS + RT, BCS อย่างเดียว เพื่อเอาออกด้วย negative margin (ไม่มีเนื้องอกภายใน 2 มม.); กลับเป็นซ้ำ 1–2%/ปี (BCT) vs 1–2% ตลอดชีวิต (mastectomy) อัตรารอดเท่ากัน 98–99%; **ควรฉายรังสีหลัง BCS ในผู้ป่วยส่วนใหญ่** ยกเว้นกลุ่มเล็ก grade ต่ำ/ปานกลาง; SLNB แนะนำเมื่อทำ mastectomy, ส่วน BCS "may be considered" ในกลุ่มเสี่ยง upgrade (ใหญ่ คลำได้ก้อน high grade สงสัย microinvasion); ไม่ต้องให้เคมีบำบัด (<1%); ยาต้านฮอร์โมน "may be used" และแนะนำเฉพาะ ER positive

**ตำราไม่ได้ระบุ** (จึงไม่เขียนเป็นข้อความตำรา): อายุที่พบบ่อยของ DCIS, หมวด BI-RADS ของ DCIS, ลักษณะอัลตราซาวนด์ของ DCIS, ขนาดพื้นที่หินปูน "ทั่วไป", ผลเสียของการรักษาล่าช้า (มีเพียงประโยค "ถ้าไม่รักษา" 838)

## 1. รายละเอียดที่แต่งขึ้นเอง (ไม่ใช่ข้อมูลทางการแพทย์)
- ชื่อ "คุณวิไลวรรณ (นามสมมติ)" อายุ 52 ปี ครูโรงเรียนประถม; ถ้อยคำผู้ป่วยทั้งหมด
- ชื่อเคส "ผลแมมโมแกรมคัดกรองผิดปกติที่เต้านมขวา" — ไม่บอกคำวินิจฉัย และ vignette **ไม่บอกว่าเป็นหินปูน** และไม่บอกว่าไม่มีอาการ (ให้ `hx_symptoms` และ `od_diag_mammo` มีความหมาย)
- ข้าง = ขวา (ตรงกับข้างเริ่มต้นของฉาก 3 มิติ); ผู้ป่วยอยู่ในชุดคลุม ผลเป็นข้อความเท่านั้น ไม่มีภาพ

## 2. รายละเอียดทางคลินิกที่ผู้สร้างเลือก (ขออนุมัติทีละข้อ)

| รายละเอียด | ค่าที่เลือก | เหตุผล / หน้า |
|---|---|---|
| รูปแบบโรค | ไม่มีอาการ พบจากแมมโมแกรมคัดกรอง เป็นกลุ่มหินปูน คลำไม่พบสิ่งผิดปกติ | 853 "Most cases of DCIS are detected during screening mammograms as an area of clustered calcifications without an associated palpable abnormality."; 823 "Some patients may be asymptomatic, arriving … as a result of findings on screening imaging." |
| อายุ / ประจำเดือน | **52 ปี หมดประจำเดือนตอน 50** | **ตำราไม่ระบุอายุของ DCIS** — เลือกอายุในช่วงคัดกรอง (826 "screening mammography should be recommended from the age of 40 and continued annually"); หมดประจำเดือนแล้วเพื่อเลี่ยงประเด็น "premenopausal upgrade มากกว่า" (853) |
| ผลคัดกรองใน vignette | **BI-RADS 0** (เจ้าของ 2026-11-02; vignette ระบุเฉพาะหมวด ไม่มีวลีการดูแล) | ความหมายจาก 828 เท่านั้น ("Incomplete assessment … Obtain additional mammogram views") — เข้าคู่กับ 826 ที่ให้ทำ diagnostic mammography — **การตัดสินของเจ้าของ (Q2)** |
| ซักประวัติ | ไม่มีอาการ; แมมโมแกรมปกติทุกปีตั้งแต่ 45; ไม่เคยเจาะชิ้นเนื้อ; ประจำเดือน 13–50 ปี ลูก 2 คน (คนแรกอายุ 27) ให้นม ไม่ใช้ฮอร์โมน; ไม่มีประวัติครอบครัว; ไม่มีอาการแพร่กระจาย | ผลที่แต่ง ตามหัวข้อที่ตำราให้ถาม (823–824); เลือกให้ไม่มีปัจจัยเสี่ยงสูง เพื่อไม่ให้เคสเบี่ยงไปเรื่อง high-risk/genetic |
| ตรวจร่างกาย | ปกติทั้งหมด คลำไม่พบก้อน ต่อมน้ำเหลืองไม่โต | 853 "without an associated palpable abnormality"; การไม่มีก้อนสำคัญต่อ 846 (ต้องระบุตำแหน่งก่อน BCS) |
| Diagnostic mammography | กลุ่มหินปูนขนาดเล็กอยู่ชิดกัน pleomorphic บางส่วนเป็นเส้นและแตกกิ่ง พื้นที่ ~1.5 ซม. เต้านมขวาส่วนบนด้านนอก ไม่มีก้อน/density ร่วม — **BI-RADS 4C** (เจ้าของ 2026-11-02) | คำบรรยายจาก 853 ("cluster closely together, are pleomorphic, and may be linear or branching") + Fig 68.7B 827; ขนาด 1.5 ซม. และตำแหน่ง = ผู้สร้างเลือก; BI-RADS = การตัดสินของเจ้าของ (ข้อ 5, Q2) |
| ผล stereotactic CNB | DCIS ชนิด comedo, high grade มี necrosis และหินปูนกลางท่อ อยู่ภายใน basement membrane ไม่พบการลุกลาม; ER positive | **ผลที่แต่ง** — คำบรรยายอิง 838 (Fig 68.8C comedo: "malignant cells in the center undergo necrosis, coagulation, and calcification"; "The solid and comedo types of DCIS are generally higher-grade lesions"; "The grade and ER status of DCIS are … much more important"); ตำราไม่ได้บอกว่าผล CNB ต้องรายงาน ER — 855 พูดถึง "ER on immunohistochemistry" (Q12) |
| **เกรด = high** | **เลือกเพื่อให้ตัวหลอก "BCS อย่างเดียว" มีหลักฐานว่าผิด** | 854 "The one subgroup that appears to have favorable outcomes without radiation is patients with small, low-grade, or intermediate-grade lesions." ถ้าเลือก grade ต่ำ/ปานกลาง ขนาดเล็ก → BCS อย่างเดียวกลายเป็นทางเลือกที่ตำรารับรอง (ตั้ง not_indicated ไม่ได้ และถ้าตั้ง acceptable จะจบเคสเป็น "ถูก") — ผลเสียของ high grade: 854 ให้ "SLND may be considered" ใน BCS (ข้อ 3 `tx_bcs_rt`, Q6) |
| **ER = positive** | ยาต้านฮอร์โมนเป็นทางเลือก ("may be used", 855) — **ไม่ใส่ในป้ายการรักษา** ใส่ใน summary ข้อ 10 | ถ้า ER negative ยาต้านฮอร์โมนจะเป็นตัวหลอกที่ชัด (855 "generally recommended only when the DCIS is positive for ER") แต่ ER positive พบบ่อยกว่าในทางปฏิบัติ — ตำราไม่ได้ให้สัดส่วน ER ของ DCIS (Q1) |

## 3. ตัวเลือกทั้งหมด (23 ข้อ) — ป้าย หน้า ข้อความต้นฉบับ (≤20 คำ)

| id | ขั้น | ป้าย | หน้า | ข้อความต้นฉบับ / เหตุผล |
|---|---|---|---|---|
| hx_symptoms | history | **required** | 823 | "asked about the history of a mass, breast pain, nipple discharge, swelling of the breast, and any skin changes" (ฉบับแก้ 2: 19 คำ) — required เพราะ 853 ระบุว่า DCIS บางรายมาด้วยก้อนหรือน้ำออกจากหัวนม ซึ่งเปลี่ยนการดูแล (SLNB/upgrade 853–854) |
| hx_prior_breast | history | acceptable | 823 | "prior breast conditions, including prior breast imaging and biopsies performed and their pathologic findings" |
| hx_reproductive | history | acceptable | 823 | "age at menarche; age at menopause; history of pregnancies, including age at first full-term pregnancy; lactation" |
| hx_family | history | acceptable | 824 | "any cancer, but especially of the breast and ovaries" |
| hx_metastatic | history | acceptable (**ต่างจาก fibroadenoma ที่เป็น not_indicated**) | 823 | "If a cancer diagnosis is suspected, inquiries about constitutional symptoms, bone pain, headaches, weight loss" — ผู้ป่วยรายนี้มีผลคัดกรองผิดปกติ จึงมีเหตุสงสัยมะเร็ง (Q5) |
| ex_inspection | exam | **required** | 824 | "The breasts are visually inspected for obvious masses, asymmetries, and skin changes" + nipples "retraction, nipple inversion, or excoriation" (ใช้ตัด Paget) |
| ex_palpation | exam | **required** | 825 | "systematic palpation of each quadrant and the tissue under the NAC" — คลำไม่พบก้อนเป็นข้อมูลสำคัญ (853 "without an associated palpable abnormality"; 846 ต้องระบุตำแหน่ง) |
| ex_nodes | exam | acceptable | 825 | "palpates each axilla … The supraclavicular and infraclavicular spaces are similarly palpated" (เหมือน 3 เคสที่อนุมัติแล้ว) |
| ex_sitting_only | exam | not_indicated | 825 | "Palpation of the breast is always done with the patient lying supine on a solid examining surface" (ตัวหลอกเดียวกับ 3 เคสก่อน) |
| od_diag_mammo | order | **required** | 826 | "For further evaluation of abnormalities identified on the two views of screening mammogram … diagnostic mammography is indicated." + "additional views … magnification views" — **BI-RADS 4C** (เจ้าของ 2026-11-02) |
| od_stereo_cnb | order | **required** (วิธีเจาะ "ตามตำรา") | 829 | "calcifications and densities that are best seen on mammography are sampled under stereotactic guidance" + "A clip should be placed to mark the site of the lesion" — `requires_before: ["od_diag_mammo"]`; ผู้ร่วมทีม pathologist |
| od_fna | order | not_indicated | 828 | "cytologic evaluation does not differentiate noninvasive lesions from invasive lesions if malignant cells are identified" + "a core-needle biopsy (CNB) is still required" — **ข้อสังเกต: เคส papilloma ใช้ FNA เป็น required ตามแนวทางผู้สอน** (Q4) |
| od_excisional_dx | order | not_indicated | 829 | "The use of a minimally invasive procedure, such as CNB, is the preferred approach" + excisional biopsy "increases costs and results in delays of definitive surgery" (ข้อความผลเดียวกับเคส fibroadenoma) |
| od_staging_ct_bone | order | not_indicated | 843 | "CT scans, bone scans, and other imaging studies are generally reserved for patients with clinically positive nodes" — **ฉบับแก้ 2 (ผู้ตรวจบังคับ):** เหตุผล = ไม่มีข้อใดเข้าเกณฑ์ 843 จากข้อมูลที่มี; ตัด "ยังไม่ได้รับการวินิจฉัยว่าเป็นมะเร็ง"; **rev 2b:** ตัดวลี <1% (855) ออกด้วย เพราะบอกใบ้การวินิจฉัยถ้าสั่งก่อน CNB |
| dx_dcis | diagnosis | **required** | 853 | "DCIS, or intraductal cancer, accounts for approximately 20% of all newly diagnosed breast cancers" + ประโยค screening/calcifications |
| dx_idc | diagnosis | not_indicated | 854 | "20% to 30% of patients with DCIS on a diagnostic CNB are found to have invasive cancer" (ฉบับแก้ 2: 17 คำ) — เหตุผลเขียนว่า **ผล CNB ไม่พบการลุกลาม** ไม่อ้างว่าตัดการลุกลามได้ (Q9) |
| dx_lcis | diagnosis | not_indicated | 831 | "Classic LCIS is typically an incidental finding … does not manifest as a palpable mass or suspicious microcalcifications" (ฉบับแก้ 2: 16 คำ) |
| dx_paget | diagnosis | not_indicated | 863 | "nipple erythema and irritation with associated pruritus and may progress to crusting and ulceration" + "originates on the nipple and secondarily involves the areola" — หัวนมปกติ (ex_inspection) |
| tx_bcs_rt | treatment | **required** | 854 | "adjuvant radiation should be recommended for most patients with DCIS undergoing BCS" + "The one subgroup that appears to have favorable outcomes without radiation is … small, low-grade, or intermediate-grade lesions" — ป้ายมี "หลังระบุตำแหน่งรอยโรค" (846 "Nonpalpable malignancies … require localization before BCS"; อยู่ใน summary ข้อ 7); margin 2 มม. (853/846) อยู่ใน summary ข้อ 8 |
| tx_mastectomy_slnb | treatment | acceptable | 854 | "Sentinel node surgery is currently recommended in patients undergoing mastectomy for DCIS because 20% to 30% …" — 853 mastectomy เป็นทางเลือก อัตรารอดเท่ากัน (หลักฐานรอง) |
| tx_bcs_alone | treatment | not_indicated | 854 | "The one subgroup that appears to have favorable outcomes without radiation is patients with small, low-grade, or intermediate-grade lesions." (19 คำ) — **ฉบับแก้ 2 (ค่าเริ่มต้นของ Claude, Q11):** เหตุผลไม่อ้างข้อมูล E5194 high grade ≤1 ซม. (15.3%/24.6%) แล้ว อิงเฉพาะประโยคนี้ + "should be recommended for most patients" (854); ผู้ป่วยเป็น high grade |
| tx_chemo | treatment | not_indicated | 855 | "Because the prevalence of lymphatic spread or metastatic disease … is low (<1%), systemic chemotherapy is not required." |
| tx_observe | treatment | not_indicated | 838 | "If not treated, DCIS can transform into an invasive cancer" — (854 COMET เป็นการศึกษาการไม่ผ่าตัดใน DCIS ความเสี่ยงต่ำ ยังไม่รายงานผล; รายนี้เป็น high grade) |

### 3.1 ทำไมขั้นซักประวัติไม่มีตัวหลอก
ผู้ป่วยมีผลคัดกรองผิดปกติ จึงสงสัยมะเร็ง — ตำรา 823 ให้ถามอาการแพร่กระจายเมื่อสงสัยมะเร็ง (`hx_metastatic` จึงเป็น acceptable ไม่ใช่ตัวหลอกแบบเคส fibroadenoma) ค้นหัวข้อซักประวัติอื่นที่ตำราว่า "ไม่ควรถาม" แล้ว ไม่พบ

### 3.2 ตัวเลือกที่พิจารณาแล้วปฏิเสธ
| ตัวเลือก | เหตุผล |
|---|---|
| อัลตราซาวนด์เต้านม (acceptable) | 826 "US is useful in determining whether a lesion detected by mammography is solid or cystic" — เป็นเรื่องรอยโรคที่เป็นก้อน/density ไม่ใช่หินปูน ตำราไม่ได้บอกว่าควรหรือไม่ควรทำ US สำหรับหินปูน; ถ้าใส่ต้อง **แต่งผล** ("ไม่พบรอยโรคที่ตรงกับหินปูน") และต้องให้ BI-RADS (เช่น 1 หรือ 2) ซึ่งอาจทำให้ผู้เรียนสับสนว่ารอยโรคปกติ — ไม่ใส่ (Q3) |
| เจาะชิ้นเนื้อด้วยเข็มแกนนำทางด้วยอัลตราซาวนด์ (US-guided CNB) | 829 บอกวิธีที่ถูก ("Mass lesions that are visualized by US can be sampled under US guidance; calcifications … under stereotactic guidance") แต่ไม่ได้บอกว่าวิธี US "ผิด" → ไม่มีหลักฐานพอสำหรับ not_indicated; ตาม brief ห้ามใส่วิธีเจาะที่สองเป็น acceptable → ไม่ใส่ (Q3) |
| MRI เต้านม | 828 "only 60% or less for the detection of DCIS" และ "no high-level data show that the use of MRI to guide decision-making about local therapy improves …" (ฉบับแก้ 2: ≤20 คำ) แต่ตำรายังระบุการใช้ MRI ประเมินขอบเขตรอยโรคในบางกลุ่ม → ไม่ชัดพอสำหรับ not_indicated; ต้องแต่งผล → ไม่ใส่ (Q10) |
| ยาต้านฮอร์โมนอย่างเดียว / tamoxifen | ER positive → 855 "may be used" = ทางเลือกเสริมหลังผ่าตัด ไม่ใช่การรักษาหลัก; ถ้าตั้ง acceptable จะจบเคสเป็น "ถูก" ทั้งที่ไม่ผ่าตัด → ไม่ใส่ เขียนใน summary ข้อ 10 แทน |
| BCS + SLNB + RT | 854 "SLND may be considered" สำหรับ BCS ในกลุ่มเสี่ยง upgrade (รวม high grade) = ทางเลือก ไม่ใช่ข้อบังคับ; engine รับการรักษา required ได้ข้อเดียว → ไม่แยกเป็นตัวเลือก (Q6) |
| Mastectomy + axillary lymph node dissection (ALND) | 854 บอกว่า SLNB "avoids the need for ALND if invasive cancer is identified" แต่ไม่มีประโยคตรงว่า ALND ผิดสำหรับ DCIS → ไม่มีหลักฐานพอสำหรับ not_indicated → ไม่ใส่ |
| Mastectomy โดยไม่ทำ SLNB | 854 "Sentinel node surgery is currently recommended in patients undergoing mastectomy for DCIS" — อาจเป็นตัวหลอกได้ แต่ป้ายจะคล้าย `tx_mastectomy_slnb` มากจนสับสน (บทเรียน papilloma Q13) → ไม่ใส่ |
| ตัวหลอก "มะเร็งเต้านม (breast carcinoma)" แบบรวม | **ห้ามใส่**: DCIS เป็นมะเร็งเต้านมชนิดหนึ่ง (853 "20% of all newly diagnosed breast cancers") ตัวเลือกนี้จะไม่ผิด → ใช้ชื่อเฉพาะ IDC / LCIS / Paget แทน |
| Atypical ductal hyperplasia (ADH) เป็นตัวหลอกวินิจฉัย | 831 พูดถึง ADH เป็นปัจจัยเสี่ยง (upgrade >20%) แต่ไม่บรรยายลักษณะที่ใช้แยกจาก DCIS → เหตุผลจะเหลือแค่ "ผลชิ้นเนื้อเป็น DCIS" → ไม่ใส่ |
| FNA ต่อมน้ำเหลืองรักแร้ | 828 ใช้กับต่อมน้ำเหลืองที่สงสัย — ผู้ป่วยไม่มีต่อมน้ำเหลืองโต และเป็นตัวเลือกที่ป้ายซ้อนกับ `od_fna` → ไม่ใส่ |

## 4. จุดที่ตำราไม่ชัด/เงียบ
- อายุ, ขนาดหินปูน, BI-RADS ของ DCIS — ไม่มีในตำรา (ข้อ 2, 5)
- ใส่หน้าได้หน้าเดียวต่อตัวเลือก: `tx_bcs_rt` ใส่ 854 (คำแนะนำฉายรังสี) — การระบุตำแหน่งก่อนผ่าตัด (846) และ margin 2 มม. (853/846) อยู่ใน summary; `od_staging_ct_bone` ใส่ 843 (855 "<1%" หลักฐานรอง); `dx_dcis` ใส่ 853 (คำจำกัดความ basement membrane อยู่ใน summary ข้อ 6 หน้า 854; 821 เป็นหลักฐานรอง)
- ตำราไม่ได้บอกว่าผล CNB มีการรายงาน ER (บอกเพียงว่าใช้ ER จาก immunohistochemistry ในการตัดสินยาต้านฮอร์โมน 855)

## 5. BI-RADS (การตัดสินของเจ้าของ)
ตำรา **ไม่ได้กำหนดหมวด BI-RADS ให้ DCIS** (853–855 ไม่มีคำว่า BI-RADS; Fig 68.7B 827 บอกเพียงว่าหินปูน fine pleomorphic linear "suggest the diagnosis of ductal carcinoma in situ"; ดู `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/birads-ch68.md`) หน้า 828 (Table 68.2) ใช้อธิบายความหมายเท่านั้น

**ปัจจุบัน (เจ้าของ 2026-11-02): Diagnostic mammography = BI-RADS 4C** (828 "Suspicious abnormality" / "4c (50%–95% malignant)" → "Perform biopsy"); แมมโมแกรมคัดกรองใน vignette = BI-RADS 0 (ไม่มีวลีการดูแลใน vignette); summary ข้อ 4 อธิบายหมวด 0 และ 4C

> ข้อเสนอร่างแรก (ถูกแทนที่): **Diagnostic mammography — เสนอ BI-RADS 4 (ไม่แบ่งย่อย)** (828 "Suspicious abnormality" → "Perform biopsy") ตามแนวทางเคส papilloma ที่เจ้าของเลือกหมวดไม่แบ่งย่อย
| ทางเลือก | ผลต่อเคส |
|---|---|
| 4 (ข้อเสนอร่างแรก — ไม่ใช้) | ตรงกับ `od_stereo_cnb` = required; ไม่ต้องอ้างตัวเลข % ที่ตำราไม่ได้ผูกกับหินปูนแบบนี้ |
| **4C (50%–95%) — เจ้าของเลือก** | การดูแลเหมือนกัน (เจาะชิ้นเนื้อ) — ตำราไม่มีข้อความที่ผูกหินปูนแบบนี้กับ 4C (การตัดสินของเจ้าของ) |
| 5 (>95%) | การดูแลเหมือนกัน (Perform biopsy) — "suggest" (827) ไม่ได้หมายถึง >95% |
| 3 | ตาราง = ติดตาม 6 เดือน → ขัดกับ CNB ที่เป็น required → ต้องเปลี่ยนโครงเคส |

**แมมโมแกรมคัดกรองใน vignette — BI-RADS 0** (828 "Incomplete assessment—need additional imaging evaluation" → "Obtain additional mammogram views") ไม่ใช่ตัวเลือก (อยู่ใน vignette) — **เจ้าของคงไว้ (2026-11-02)** แต่ vignette ระบุเฉพาะหมวด ความหมายอยู่ใน summary ข้อ 4
- `od_staging_ct_bone` ผลเป็นข้อความ "ไม่มีข้อบ่งชี้" จึงไม่ใส่ BI-RADS (เหมือนเคสก่อน)
- ผลตรวจภาพเขียนเฉพาะสิ่งที่พบ + หมวด BI-RADS ไม่มีประโยคหัตถการ (กฎเจ้าของ 2026-11-02)
- summary ข้อ 4 ใช้คำชี้แจงเดียวกับเคสที่อนุมัติ ("หมวด BI-RADS เป็นการประเมินของรังสีแพทย์ต่อรอยโรคแต่ละจุด ไม่ใช่หมวดตายตัวของโรคใดโรคหนึ่ง") และอธิบายหมวด 0 และ 4C (ฉบับแก้ 2)

## 6. `requires_before` (การตัดสินของเจ้าของ)
- **`od_stereo_cnb` → `requires_before: ["od_diag_mammo"]`** — stereotactic CNB อาศัยภาพแมมโมแกรมในการหาตำแหน่ง (829 "positioned based on computed analysis of mammographic images to triangulate the location of the lesion") — ใช้ที่เดียว
- ไม่ใส่ `tx_bcs_rt` ← `od_stereo_cnb` (engine บังคับ required ขั้นสั่งตรวจก่อนวินิจฉัย/รักษาอยู่แล้ว)

## 7. ผลของความล่าช้า (delay_outcomes)
**ปัจจุบัน (เจ้าของ 2026-11-02, Q7):** 1 ข้อ — "ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม" (source_page 838) — เกมแสดงข้อความนี้เมื่อมี delay ≥1

> ร่างแรก: **ว่าง** — ตำราไม่ได้ระบุผลเสียของการรักษา DCIS ล่าช้า; มีเพียง 838 "If not treated, DCIS can transform into an invasive cancer" (ไม่รักษา ≠ ล่าช้า) และ 853 ลุกลาม 10%–64% ในการติดตามระยะยาว — เจ้าของต้องการใช้ประโยค 838 เป็นข้อความความล่าช้าหรือไม่ (Q7)

## 8. action_budget = 10 (required 7 + เผื่อ 3) และผลจำลอง
จำลองด้วย CaseSession + `public/data/tuning.json` (สคริปต์ชั่วคราว `/private/tmp/claude-501/-Users-chagkrit/f0c444b9-7998-419a-a834-cde66b091242/scratchpad/sim_dcis.ts` — สร้างใหม่ได้ด้วย tsx + loadCase/CaseSession/parseTuning):
- required 7 ข้อตามลำดับ → **+100** delay 0 เหลืองบ 3
- required + acceptable 3 (10) → **+100** งบหมดพอดีที่การรักษา
- required + acceptable 4 (11) → งบหมดก่อนรักษา XP 0 delay 1
- ข้ามขั้น: diagnostic mammography ก่อนตรวจร่างกาย → **−20** "ทำผิดลำดับ: ส่งตรวจ diagnostic mammography … (ต้องทำ ตรวจดูเต้านมในท่านั่ง… ก่อน)"
- `requires_before`: CNB ก่อน diagnostic mammography → **−20** "ลำดับขั้นตอนไม่ถูกต้อง: ต้องทำ ส่งตรวจ diagnostic mammography … ก่อน แล้วจึงทำ เจาะชิ้นเนื้อ…"
- mastectomy + SLNB (acceptable) → **+100**
- BCS อย่างเดียว / เคมีบำบัด / ติดตาม → **−40** แต่ละข้อ
- FNA เพิ่ม (หลัง CNB) → −20; **FNA แทน CNB → −90** (FNA −20 + ผิดลำดับตอนวินิจฉัย −20 + ตอนรักษา −20 + ขาด CNB −30)
- เลือก IDC ก่อนแล้วเลือก DCIS → −40

## 9. คำถามค้างถึงเจ้าของ
*(ฉบับแก้ 2, 2026-11-02: เจ้าของตอบ Q1, Q2, Q6, Q7, Q12; Q3–Q5, Q8–Q11 = ค่าเริ่มต้นของ Claude ที่เจ้าของเปลี่ยนได้ — ดูข้อ 0)*

1. ~~**Q1 ผู้ป่วยและรูปแบบโรค:** หญิง 52 ปี หมดประจำเดือน ไม่มีอาการ หินปูนจากการคัดกรอง ~1.5 ซม. เต้านมขวาส่วนบนด้านนอก, **DCIS high grade (comedo), ER positive** — ยอมรับหรือไม่? (high grade เลือกเพื่อให้ "BCS อย่างเดียว" เป็นตัวหลอกที่มีหลักฐาน 854; ER positive ทำให้ยาต้านฮอร์โมนเป็นทางเลือก ไม่ใช่ตัวหลอก)~~ (ปิด: คงตามร่าง (เจ้าของ 2026-11-02))
2. ~~**Q2 BI-RADS:** diagnostic mammography = **4** (ไม่แบ่งย่อย) หรือ 4C / 5? และให้ vignette ระบุผลคัดกรองเป็น **BI-RADS 0** หรือไม่?~~ (ปิด: vignette = BI-RADS 0 ไม่มีวลีการดูแล; diagnostic mammography = BI-RADS 4C (เจ้าของ 2026-11-02))
3. ~~**Q3 อัลตราซาวนด์:** ไม่ใส่ US และ US-guided CNB (ตำราให้เจาะหินปูนด้วย stereotactic, 829) — ต้องการเพิ่ม US เป็น acceptable พร้อมผลที่แต่ง ("ไม่พบรอยโรคที่ตรงกับหินปูน" + BI-RADS ที่เจ้าของกำหนด) หรือไม่?~~ (ค่าเริ่มต้นของ Claude: ไม่ใส่ US)
4. ~~**Q4 FNA:** เคสนี้ตั้ง FNA เป็น **not_indicated** ตามตำรา 828 (cytology แยก DCIS กับมะเร็งลุกลามไม่ได้) ขณะที่เคส papilloma ใช้ FNA เป็น required ตามแนวทางผู้สอน — ยอมรับความต่างนี้หรือไม่?~~ (ค่าเริ่มต้นของ Claude: FNA คง not_indicated)
5. ~~**Q5 `hx_metastatic` = acceptable** (เคส fibroadenoma = not_indicated เพราะยังไม่สงสัยมะเร็ง) — ยอมรับหรือไม่?~~ (ค่าเริ่มต้นของ Claude: คง acceptable)
6. ~~**Q6 การรักษา required = BCS (หลังระบุตำแหน่ง) + ฉายรังสีทั้งเต้า**; ไม่ใส่ SLNB ในป้าย (854 "may be considered" ใน high grade ที่ทำ BCS); ยาต้านฮอร์โมนอยู่ใน summary เท่านั้น; mastectomy + SLNB = acceptable — ยอมรับหรือไม่?~~ (ปิด: ป้ายคง BCS + RT; summary ข้อ 10 เขียนใหม่ (comedonecrosis → พิจารณายาต้านฮอร์โมน, 855) (เจ้าของ 2026-11-02))
7. ~~**Q7 delay_outcomes:** ว่าง หรือใช้ประโยค 838 "ถ้าไม่รักษา DCIS อาจเปลี่ยนเป็นมะเร็งชนิดลุกลาม"?~~ (ปิด: ใช้ประโยค 838 (เจ้าของ 2026-11-02))
8. ~~**Q8 งบ = 10** (required 7 + 3) ยอมรับหรือไม่?~~ (ค่าเริ่มต้นของ Claude: งบ 10)
9. ~~**Q9 `dx_idc` = not_indicated (−40):** เหตุผล = ผล CNB ไม่พบการลุกลาม พร้อมคำเตือน 854 (20%–30% upgrade ตอนผ่าตัด) — ยอมรับหรือไม่? และป้าย "มะเร็งท่อน้ำนมชนิดไม่ลุกลาม" (DCIS) กับ "มะเร็งท่อน้ำนมชนิดลุกลาม" (IDC) ต่างกันพอหรือไม่?~~ (ค่าเริ่มต้นของ Claude: ป้ายคงตามร่าง)
10. ~~**Q10 MRI:** ไม่ใส่ (ตำรา 828 ความไว MRI ต่อ DCIS ≤60% แต่ไม่ได้ห้าม) — ต้องการเป็นตัวหลอกหรือไม่?~~ (ค่าเริ่มต้นของ Claude: ไม่ใส่ MRI)
11. ~~**Q11 `tx_bcs_alone`:** เหตุผลอ้างข้อมูล ECOG E5194 ของ high grade ≤1 ซม. (15.3%/24.6%) ขณะที่ผู้ป่วย 1.5 ซม. — ยอมรับหรือไม่?~~ (ค่าเริ่มต้นของ Claude: เขียนเหตุผลใหม่ อิง 854 กลุ่มเล็ก grade ต่ำ/ปานกลาง ไม่อ้าง E5194 ≤1 ซม.)
12. ~~**Q12 ผลพยาธิ:** คำบรรยาย comedo/necrosis/ER positive แต่งขึ้นโดยอิง 838 และ 855 — ยอมรับหรือไม่?~~ (ปิด: ยอมรับ (เจ้าของ 2026-11-02))

*ไม่มีคำถามค้าง (ฉบับแก้ 2) — รอเจ้าของอนุมัติขั้นสุดท้าย*
