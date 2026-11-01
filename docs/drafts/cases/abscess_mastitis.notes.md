# บันทึกสำหรับเจ้าของ: ร่างเคส Breast abscess / Lactational mastitis (ร่างแรก — ยังไม่อนุมัติ)

ไฟล์เคส: `docs/drafts/cases/abscess_mastitis.json` (ร่าง เกมโหลดไม่ได้จนกว่าเจ้าของอนุมัติและย้ายไป `public/data/cases/` + ใส่ชื่อใน `public/data/cases/index.json`)
เอกสารตรวจ: `docs/review/abscess_mastitis.md` (สร้างด้วย `npm run review -- abscess_mastitis --draft`)
แหล่งอ้างอิง: Sabiston 22nd ed., Ch.68 "Diseases of the breast" — เลขหน้าในเคสคือ **เลขหน้าพิมพ์** (หน้า PDF = หน้าพิมพ์ − 818)
หน้าที่ใช้: 823–825 (ซักประวัติ/ตรวจร่างกาย), 828 (Table 68.2 BI-RADS), **835 (ส่วน "Breast Infections and Abscess" — เนื้อหาหลักทั้งหมดของเคสนี้อยู่ในหน้านี้ ~1 ย่อหน้าครึ่ง)**, 836 (subareolar infection ต่อ, IGM, nipple discharge/prolactin, galactocele), 843 (CT/bone scan), 862 (inflammatory breast cancer)
ตรวจข้อความกับภาพหน้า PDF แล้ว (Read tool): หน้า PDF 6 (824), 10 (828), 17 (835), 18 (836), 44–45 (862–863) + ข้อความ pdftotext ของ 823, 825, 826, 837, 864

---

## 0. ข้อจำกัดสำคัญของตำราสำหรับเคสนี้ (อ่านก่อน)

ส่วน "Breast Infections and Abscess" (835) สั้นมาก ระบุเพียง: 2 กลุ่ม (lactational / chronic subareolar), กลไกเชื้อเข้าทางหัวนม, ไข้–เม็ดเลือดขาวสูง–ผิวแดง–กดเจ็บ, เชื้อ S. aureus/streptococci, mastitis ± abscess, US ช่วยบอกลักษณะฝีและนำทางการเจาะดูด, ยาปฏิชีวนะ (ตามความเสี่ยง MRSA) + ระบายน้ำนมสม่ำเสมอ, ฝีจริงต้องระบาย เริ่มด้วยเจาะดูด, I&D สงวนไว้เมื่อไม่หาย (มักเป็นฝีหลายช่อง)

**ตำราไม่ได้ระบุ** (จึงไม่เขียนเป็นข้อความตำราในเคส — ดูข้อ 4): ชื่อยาปฏิชีวนะ, การส่งหนองเพาะเชื้อในฝีจากการให้นม, ให้นมต่อจากข้างที่เป็นหรือไม่ (ตำราว่าแค่ "regular emptying of the breast"), การเจาะดูดซ้ำ, การ biopsy เมื่อไม่หายเพื่อแยกมะเร็ง, ลักษณะ US ของฝี, การติดตามภาพหลังรักษา, อาการ "ร้อน" ของ mastitis (ตำราใช้คำว่า warmth กับ IBC เท่านั้น หน้า 862), ภาวะแทรกซ้อนเมื่อรักษาช้า

## 1. รายละเอียดที่แต่งขึ้นเอง (ไม่ใช่ข้อมูลทางการแพทย์)
- ชื่อ "คุณนภัสสร (นามสมมติ)" อายุ 29 ปี; ถ้อยคำผู้ป่วยทั้งหมด
- ชื่อเคส "เต้านมขวาปวด บวม แดง" — ตั้งใจไม่บอกคำวินิจฉัย และ **vignette ไม่บอกเรื่องการให้นม/ไข้** เพื่อให้ข้อ required `hx_pregnancy_lactation` และ `ex_vitals` มีความหมาย
- ข้าง = ขวา (ตรงกับข้างเริ่มต้นของฉาก 3 มิติ ไม่มีเหตุผลทางการแพทย์)

## 2. รายละเอียดทางคลินิกที่ผู้สร้างเลือก (ขออนุมัติทีละข้อ)

| รายละเอียด | ค่าที่เลือก | เหตุผล / หน้า |
|---|---|---|
| ชนิดโรค | lactational mastitis + abscess (ไม่ใช่ periductal) | ชนิดหลักใน 835; การจัดการชัดที่สุดในตำรา |
| อายุ / หลังคลอด | 29 ปี, คลอดบุตรคนแรก 4 สัปดาห์ | ตำราไม่ระบุอายุ/ช่วงเวลา — ผู้สร้างเลือก |
| การให้นม | ทั้งสองข้างทุก 2–3 ชม. (ไม่ได้ลดความถี่) | ตั้งใจไม่ให้ลดความถี่ เพราะ galactocele เกิดเมื่อ "feeding frequency has declined significantly" (837) — กัน dx_galactocele ให้ผิดชัดเจน |
| หัวนมขวาแตก | มีรอยแตกเล็กน้อยก่อนเริ่มปวด | สอดคล้องกับกลไกเชื้อเข้าทางหัวนม (835) และ "nipple injury" (837) แต่ **รายละเอียดนี้ผู้สร้างแต่ง** |
| ระยะเวลา | ปวด แดง บวม 5 วัน ไข้ 2 วัน | ผู้สร้างเลือก |
| ไข้ | 38.6 °C | ตำราว่า "fever" (835) ตัวเลขผู้สร้างแต่ง |
| ตรวจดู | เต้านมขวาบวม ผิวแดงด้านนอก **ไม่มี peau d'orange** | ผิวแดง/บวม 835; ตั้งใจไม่ใส่ peau d'orange เพื่อไม่ให้ IBC เป็นตัวเลือกที่ "ถูกครึ่งหนึ่ง" — เจ้าของอาจต้องการใส่เพื่อสอนการแยกโรค (คำถาม Q5) |
| คลำ | บวม กดเจ็บมาก ก้อนกดเจ็บ ~4 ซม. | tenderness/swelling 835; **ไม่ใส่ "ร้อน" และ "fluctuant"** (ตำราไม่ได้บรรยาย) |
| ต่อมน้ำเหลือง | ไม่โต | ผลปกติที่แต่ง |
| US | ลักษณะเข้าได้กับฝี ~3.5 ซม. + อักเสบรอบ ๆ, นำทางเจาะดูดได้, **BI-RADS 3** | 835 (US characterizes abscess, guides aspiration); ขนาด/BI-RADS ผู้สร้างเสนอ (ข้อ 5) ไม่ใส่ echo descriptor เพราะตำราไม่บรรยาย |
| เจาะดูด | หนองข้น ~10 มล. ก้อนยุบ **ส่งเพาะเชื้อ → S. aureus** | 835 (needle aspiration; S. aureus พบบ่อยสุด) — **การส่งเพาะเชื้อตำราไม่ได้เขียนสำหรับฝีจากการให้นม** (คำถาม Q3) ไม่ใส่ผล MRSA |
| CBC | เม็ดเลือดขาวสูง (ไม่ใส่ตัวเลข) | 835 "leukocytosis" |

## 3. ตัวเลือกทั้งหมด (24 ข้อ) — ป้าย หน้า ข้อความต้นฉบับ (≤20 คำ ตรวจกับภาพหน้า PDF)

| id | ขั้น | ป้าย | หน้า | ข้อความต้นฉบับ / เหตุผล |
|---|---|---|---|---|
| hx_symptom_course | history | required | 835 | "characterized by fever, leukocytosis, erythema, and tenderness" (หัวข้อคำถาม 823: "history of a mass, breast pain, nipple discharge, swelling of the breast") |
| hx_pregnancy_lactation | history | required | 823 | "In premenopausal females, a recent history of pregnancy and lactation should be" [noted — คำสุดท้ายอยู่หน้า 824] — required เพราะแยก lactational กับ periductal (835) |
| hx_smoking_diabetes | history | acceptable | 835 | "This condition appears to be associated with smoking and diabetes." (ใช้แยก periductal mastitis) |
| hx_prior_breast | history | acceptable | 823 | "asked about any prior breast conditions, including prior breast imaging and biopsies" |
| hx_family | history | acceptable | 824 | "The family history should detail any known genetic abnormalities as well as any cancer" |
| ex_vitals | exam | required | 835 | "fever" (835) — **ส่วนตรวจร่างกาย 824–825 ไม่ได้พูดถึงสัญญาณชีพ การตั้งเป็น required เป็นการออกแบบของผู้สร้าง** (Q6); scene_cue = `inspect` (ไม่มี cue เฉพาะสำหรับวัดไข้) |
| ex_inspection | exam | required | 824 | "The breasts are visually inspected for obvious masses, asymmetries, and skin changes" |
| ex_palpation | exam | required | 835 | ผล: tenderness/swelling (835); เทคนิคท่านอนหงาย 825 |
| ex_nodes | exam | acceptable | 825 | "palpates each axilla … The supraclavicular and infraclavicular spaces are similarly palpated" |
| ex_sitting_only | exam | not_indicated | 825 | "Palpation of the breast is always done with the patient lying supine on a solid examining surface" (ตัวหลอกเดียวกับเคส fibroadenoma ที่เจ้าของอนุมัติ) |
| od_us | order | required | 835 | "US evaluation can assist in characterizing a breast abscess and help to guide needle aspiration." |
| od_aspiration | order | required | 835 | "True abscesses require drainage. Initial attempts at drainage should include needle aspiration" — teammate radiologist, cue `biopsy` |
| od_cbc | order | acceptable | 835 | "leukocytosis" (835) |
| od_prolactin | order | not_indicated | 836 | "In the absence of lactation or a history of recent lactation, galactorrhea may be associated with increased production of prolactin" — ผู้ป่วยกำลังให้นม และไม่มี galactorrhea (Q4: ยืนยัน not_indicated หรือเอาออก) |
| od_staging_ct_bone | order | not_indicated | 843 | "CT scans, bone scans, and other imaging studies are generally reserved for patients with clinically positive nodes" (ข้อความผลเดียวกับเคส fibroadenoma ที่เจ้าของยืนยัน; ตัดท้าย "ไม่มีข้อใดเลย" ออก เพราะ "inflammatory" อยู่ในรายการ — เขียนเพียงว่ายังไม่ได้วินิจฉัยมะเร็ง) |
| dx_lactational_abscess | diagnosis | required | 835 | "Lactational infections are thought to arise from the entry of bacteria through the nipple into the duct system" |
| dx_periductal | diagnosis | not_indicated | 835 | "In females who are not lactating, a chronic relapsing form of infection may develop in the subareolar ducts" |
| dx_galactocele | diagnosis | not_indicated | 836 | "A galactocele is a milk retention cyst that is round, well circumscribed, and easily movable" — **ข้อควรระวัง:** 837 มี "infected galactoceles" และ "Although it appears purulent, the fluid is sterile" (Q7) |
| dx_igm | diagnosis | not_indicated | 836 | "IGM can easily be mistaken for either an infectious process or an aggressive carcinoma." / "although cultures rarely grow anything" — ผิดเพราะผู้ป่วยให้นม มีไข้ เพาะเชื้อขึ้น S. aureus (Q7) |
| dx_inflammatory_cancer | diagnosis | not_indicated | 862 | "manifests clinically as erythema, edema, and warmth of the breast as a result of lymphatic obstruction" — ผิดเพราะให้นม มีไข้ US พบฝีเจาะได้หนอง (835) ตำราไม่ได้มีประโยค "แยก IBC จาก mastitis อย่างไร" ตรง ๆ (Q5) |
| tx_antibiotics_emptying | treatment | required | 835 | "Treatment requires antibiotics (depending on the risk for methicillin-resistant S. aureus [MRSA] colonization) and regular emptying of the breast." (>20 คำ — ตัดเป็น "Treatment requires antibiotics … and regular emptying of the breast.") |
| tx_incision_drainage | treatment | not_indicated | 835 | "surgical incision and drainage should be reserved for abscesses that do not resolve after aspiration and treatment with antibiotics" |
| tx_stop_emptying | treatment | not_indicated | 835 | "… and regular emptying of the breast" |
| tx_duct_excision | treatment | not_indicated | 836 | "Repeated infections are treated by excision of the entire subareolar duct complex after the acute infection has resolved completely" (บริบท subareolar/periductal ในผู้ไม่ได้ให้นม) |

**not_indicated ต่อขั้น:** ซักประวัติ **0**, ตรวจร่างกาย 1, สั่งตรวจ 2, วินิจฉัย 4, รักษา 3 (รวม 10); required 9; acceptable 5

### 3.1 ทำไมขั้นซักประวัติไม่มีตัวหลอก
ค้นทั้งบทแล้ว ไม่พบหัวข้อซักประวัติที่ตำราบอกว่า "ไม่ควรถาม" สำหรับผู้ป่วยแบบนี้ ตัวเลือกที่พิจารณา: ถามอาการแพร่กระจาย (`hx_metastatic` แบบเคส fibroadenoma) — ตำรา 823 ให้ถาม "If a cancer diagnosis is suspected" และในเคสนี้ inflammatory carcinoma เป็นโรคที่ต้องแยก (824, 862) จึง **ไม่มีหลักฐานชัดว่าผิด** ไม่ใส่ — ขอเจ้าของตัดสิน (Q2)

### 3.2 ตัวหลอกที่พิจารณาแล้วปฏิเสธ
| ตัวเลือก | เหตุผล |
|---|---|
| Mammography = not_indicated | 826 "of clinical findings or symptoms, diagnostic mammography is indicated"; 864 (ตั้งครรภ์) "Mammography is not contraindicated" → ไม่มีหลักฐานว่าผิด; ถ้าใส่เป็น acceptable ต้องแต่งผล+BI-RADS → ไม่ใส่ (เจ้าของตัดสินทางคลินิกได้แบบ fibroadenoma — Q8) |
| MRI | 864 ห้าม gadolinium เฉพาะ **ระหว่างตั้งครรภ์** ผู้ป่วยหลังคลอดแล้ว ไม่ตรง; ตำราไม่บรรยาย MRI ของฝี |
| CNB/excisional biopsy เป็นขั้นแรก | ตำราไม่ได้พูดถึง biopsy ในฝีจากการให้นม (biopsy+culture พูดถึงเฉพาะ IGM 836) |
| ถามอาการแพร่กระจาย | ดู 3.1 |
| Warm soaks + oral antibiotics อย่างเดียว | 836 เป็นการรักษา subareolar infection ระยะแรก "If an abscess has developed, needle aspiration is required in addition" — ซ้ำซ้อนกับ od_aspiration และอาจสับสน ไม่ใส่ |
| Steroid / methotrexate (การรักษา IGM) | อาจใส่เป็นตัวหลอกขั้นรักษาได้ (836) แต่จำนวนตัวหลอกพอแล้ว — เจ้าของเพิ่มได้ |

## 4. จุดที่ตำราไม่ชัด/เงียบ
- ไม่ระบุชื่อยาปฏิชีวนะ → ใช้ "เลือกยาตามความเสี่ยงเชื้อ MRSA" ตามตำรา (Q1)
- ไม่ระบุให้ "ให้นมลูกต่อจากข้างที่เป็น" → ใช้ "ระบายน้ำนมออกจากเต้านมอย่างสม่ำเสมอ" ตามตำรา (Q1)
- ไม่ระบุการส่งหนองเพาะเชื้อ (Q3), การเจาะซ้ำ, การติดตามภาพหลังรักษา, การ biopsy เมื่อไม่หาย
- แต่ละตัวเลือกใส่หน้าได้หน้าเดียว: `hx_symptom_course` ใส่ 835 (คำตอบ) หัวข้อคำถามอยู่ 823; `ex_palpation` ใส่ 835 เทคนิคอยู่ 825; `od_us` ใส่ 835 ความหมาย BI-RADS อยู่ 828

## 5. BI-RADS (กฎเจ้าของ 2026-11-01: ผลตรวจภาพทุกตัวเลือกต้องมีหมวด BI-RADS)
- ตำรา **ไม่ได้กำหนดหมวด BI-RADS ให้ฝี/mastitis** (835–836 ไม่มีคำว่า BI-RADS; ดู `.superpowers/sdd/2026-10-31-breast-disease-rpg-threejs-plan/birads-ch68.md`) — หมวดในเคสเป็น **ข้อเสนอของผู้สร้าง รอเจ้าของตัดสิน**
- ผลตรวจภาพในเคสมี 2 ตัวเลือก: `od_us` (ใส่ BI-RADS 3) และ `od_staging_ct_bone` (ไม่ใช่การตรวจภาพเต้านม ผลเป็นข้อความ "ไม่มีข้อบ่งชี้" ไม่ใส่ BI-RADS — เหมือนเคส fibroadenoma)
- **ปัญหา:** ช่องการดูแลของทุกหมวดใน Table 68.2 (828) ไม่ตรงกับการรักษาฝี — 2 = "Annual screening", 3 = "Short-interval follow-up (6 months)", 4 = "Perform biopsy". จึงเขียนในผลว่า "การเจาะดูดหนองทำเพื่อรักษาฝี ไม่ได้ทำเพราะหมวด BI-RADS" (การเจาะดูดอิง 835)

| ตัวเลือก | ข้อดี | ข้อเสีย |
|---|---|---|
| **3 (ข้อเสนอ)** | สื่อว่า "น่าจะไม่ร้ายแต่ต้องติดตาม" เหมาะกับฝีที่ต้องดูว่าหายจริง | ตาราง = ติดตาม 6 เดือน ซึ่งไม่ใช่ระยะติดตามฝีทั่วไป; ใน result_th เขียนเพียง "ตรวจติดตามระยะสั้น" ไม่ระบุ 6 เดือน (summary ข้อ 7 อธิบายตารางตามจริง) |
| 2 | ลักษณะชัดว่าเป็นฝีไม่ร้าย | ตาราง = คัดกรองปีละครั้ง ไม่สอนให้ติดตามจนหาย |
| 4A | สอดคล้องแนวคิด "ถ้าสงสัยมะเร็งต้อง biopsy" | ตาราง = ต้อง biopsy ซึ่งตำราไม่ได้แนะนำสำหรับฝีจากการให้นม; จะทำให้ต้องเพิ่ม CNB เป็น required |

- summary ข้อ 7 (828) ใช้คำชี้แจงเดียวกับเคส fibroadenoma: "หมวด BI-RADS เป็นการประเมินของรังสีแพทย์ต่อรอยโรคแต่ละก้อน ไม่ใช่หมวดตายตัวของโรคใดโรคหนึ่ง"; quote_en "Probably benign finding (<2% malignant) … Short-interval follow-up (6 months)" (ตรวจกับภาพหน้า PDF 10: แสดงเป็น "<2%")
- ถ้าเจ้าของเลือก 2 หรือ 4A ต้องแก้ `od_us` result_th + summary ข้อ 7 (และถ้า 4A ต้องพิจารณาเพิ่มตัวเลือก CNB)

## 6. ผลของความล่าช้า (delay_outcomes)
**ว่าง** — ตำราไม่ได้ระบุผลเสียของการรักษาฝี/mastitis ช้าหรือผิด ประโยคใกล้เคียงที่สุด: ฝีที่ไม่หายหลังเจาะดูด+ยาปฏิชีวนะต้องผ่าตัดเปิดระบาย "In such cases, abscesses are generally multiloculated." (835) — ตำรา **ไม่ได้** บอกว่าเกิดจากความล่าช้า จึงไม่ใช้ (Q9) ส่วน fistula (835) เป็นของ periductal mastitis ที่เป็นซ้ำ ไม่ใช่ lactational

## 7. action_budget = 12
- required 9 ข้อ (hx_symptom_course, hx_pregnancy_lactation, ex_vitals, ex_inspection, ex_palpation, od_us, od_aspiration, dx_lactational_abscess, tx_antibiotics_emptying) → เผื่อ **3**
- จำลองด้วย CaseSession + `public/data/tuning.json` (สคริปต์ชั่วคราวในสแครชแพด สร้างใหม่ได้ด้วย tsx + loadCase/CaseSession/parseTuning):
  - required 9 ข้อ (วินิจฉัยก่อนรักษา) → เหลืองบ 3, XP **+100**, delay 0
  - required + acceptable 3 ข้อ = 12 → งบหมดพอดีที่การรักษา, XP **+100**
  - required + acceptable 4 ข้อ → งบหมดก่อนรักษา: tx ไม่ถูก, delay 1, XP 0 (ตามกฎ R13)
  - required + ตัวหลอก 1 ข้อ (od_prolactin) → XP −20, delay 1

## 8. ภาษา quote_en
ทุก summary point มี quote_en ตรงตัวจากภาพหน้า PDF ≤20 คำ อยู่ในหน้าเดียว ("Peau d’orange" ใช้ ’ ตามต้นฉบับ)

## 9. คำถามค้างถึงเจ้าของ
1. **Q1 การรักษา:** ใช้ถ้อยคำตามตำรา "ยาปฏิชีวนะ (ตามความเสี่ยง MRSA) + ระบายน้ำนมสม่ำเสมอ" พอไหม หรือต้องการเพิ่ม (นอกตำรา) ชื่อยา / "ให้นมลูกต่อได้ รวมถึงข้างที่เป็น" / การเจาะดูดซ้ำ / นัดติดตาม
2. **Q2:** ขั้นซักประวัติไม่มีตัวหลอก — ยอมรับ หรือให้ใส่ `hx_metastatic` เป็น not_indicated/acceptable ตามดุลยพินิจเจ้าของ
3. **Q3:** คงการ "ส่งหนองเพาะเชื้อ → S. aureus" ในผลเจาะดูดไหม (ตำราไม่ได้เขียนสำหรับฝีจากการให้นม; ใช้เป็นข้อมูลแยก IGM)
4. **Q4:** `od_prolactin` = not_indicated ใช้ได้ไหม (อนุมานจาก 836)
5. **Q5:** ใส่ peau d'orange ในผลตรวจดูเพื่อสอนแยก IBC ไหม (824: เป็นลักษณะของทั้ง IBC และ acute mastitis) — ถ้าใส่ ต้องปรับข้อความ dx_inflammatory_cancer
6. **Q6:** `ex_vitals` เป็น required ได้ไหม (ส่วนตรวจร่างกายในตำราไม่พูดถึงสัญญาณชีพ แต่ไข้เป็นลักษณะเด่นใน 835)
7. **Q7:** dx_galactocele และ dx_igm เป็น not_indicated ได้ไหม (มีข้อควรระวังจาก 837 "infected galactoceles" และ 836 "IGM can easily be mistaken for … an infectious process")
8. **Q8:** mammography ไม่ใส่ (ตำราไม่รองรับว่าผิด) — ต้องการใส่เป็นตัวหลอกตามดุลยพินิจทางคลินิกไหม
9. **Q9:** delay_outcomes คงว่างไหม
10. **Q10 BI-RADS:** เลือก 3 (ข้อเสนอ) / 2 / 4A (ข้อ 5)
