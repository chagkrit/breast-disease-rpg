// Clinical Investigation RPG enrichment mapped 1-to-1 to the real case JSONs in public/data/cases/*.json.
// IMPORTANT: Keep play-time text free of textbook names or page numbers (those belong on the summary screen).

export interface PatientLook {
  gownColor: string;
  hairColor: string;
  skinColor: string;
}

export type ExamZone = 'RUQ' | 'RLQ' | 'Subareolar' | 'Axilla';

export type OrderDiagramKind =
  | 'us_fibroadenoma'
  | 'us_abscess'
  | 'us_papilloma'
  | 'us_idc'
  | 'mammo_dcis'
  | 'mammo_idc_diffuse'
  | 'mammo_normal'
  | 'path_fibroadenoma'
  | 'path_abscess'
  | 'path_papilloma'
  | 'path_dcis'
  | 'path_idc';

export interface ConfrontationPrompt {
  speaker: 'attending' | 'patient';
  speakerName: string;
  question: string;
  /** Real CaseOption ids from the case JSON that must be selected as evidence. */
  requiredOptionIds: string[];
  hint: string;
  successText: string;
  failureText: string;
}

export interface CaseInvestigationConfig {
  patientLook: PatientLook;
  empathyInsight: string;
  examDiagram: {
    targetZone: ExamZone;
    zoneFindings: Record<ExamZone, string>;
  };
  orderDiagrams: Record<string, OrderDiagramKind>;
  confrontations: ConfrontationPrompt[];
}

export const INVESTIGATION_BY_CASE: Record<string, CaseInvestigationConfig> = {
  fibroadenoma: {
    patientLook: { gownColor: '#7eb7d9', hairColor: '#242024', skinColor: '#f1c7a6' },
    empathyInsight: 'ผู้ป่วยอายุน้อยและกังวลเรื่องแผลผ่าตัด หากผลตรวจยืนยันเนื้องอกไม่ร้าย การอธิบายให้มั่นใจว่าไม่ต้องผ่าตัดจะช่วยลดความเครียดได้มาก',
    examDiagram: {
      targetZone: 'RUQ',
      zoneFindings: {
        RUQ: 'คลำเต้านมขวาในท่านอนหงายพบก้อนแข็ง (firm) ขนาดประมาณ 2 ซม. ผิวเรียบ เลื่อนไปมาได้ง่ายใต้นิ้ว ไม่ติดผิวหนัง',
        RLQ: 'เนื้อเต้านมส่วนล่างด้านนอกสม่ำเสมอ ไม่พบก้อนผิดปกติ',
        Subareolar: 'หัวนมไม่บุ๋ม ไม่มีผื่นหรือแผล ไม่มีน้ำออกจากหัวนม',
        Axilla: 'ไม่คลำพบต่อมน้ำเหลืองโตที่รักแร้ เหนือไหปลาร้า และใต้ไหปลาร้าทั้งสองข้าง',
      },
    },
    orderDiagrams: {
      od_us: 'us_fibroadenoma',
      od_cnb: 'path_fibroadenoma',
    },
    confrontations: [
      {
        speaker: 'patient',
        speakerName: 'คุณแก้วตา (ผู้ป่วย)',
        question: '“คุณหมอคะ ทำไมไม่ส่งหนูทำแมมโมแกรมเลยล่ะคะ แค่อัลตราซาวนด์จะแยกได้จริงเหรอว่าเป็นก้อนเนื้อหรือถุงน้ำ?”',
        requiredOptionIds: ['hx_mass_course', 'od_us'],
        hint: 'จับคู่เบาะแส “ประวัติก้อนในผู้ป่วยอายุน้อย” กับ “ผลตรวจอัลตราซาวนด์เต้านม”',
        successText: '“เข้าใจแล้วค่ะ! ในคนอายุน้อยเนื้อเต้านมยังหนาแน่น อัลตราซาวนด์จึงแยกถุงน้ำกับก้อนเนื้อตันได้ชัดกว่าแมมโมแกรม”',
        failureText: 'อาจารย์แพทย์แนะ: ลองเลือกเบาะแสประวัติก้อนคู่กับผลอัลตราซาวนด์ (BI-RADS 4A solid mass) เพื่ออธิบายเหตุผลครับ',
      },
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“เมื่อผลชิ้นเนื้อออกมาแล้ว คุณจะใช้หลักฐานคู่ใดยืนยันว่าผู้ป่วยรายนี้ติดตามอาการได้โดยไม่ต้องผ่าตัด?”',
        requiredOptionIds: ['od_us', 'od_cnb'],
        hint: 'ใช้ความสอดคล้อง (Concordance) ระหว่าง “ผลอัลตราซาวนด์” และ “ผลเจาะชิ้นเนื้อ CNB”',
        successText: '“ยอดเยี่ยมครับ! เมื่อผลตรวจร่างกาย ภาพอัลตราซาวนด์ และผล CNB สอดคล้องกันว่าเป็น fibroadenoma จึงให้ความมั่นใจได้โดยไม่จำเป็นต้องผ่าตัด”',
        failureText: 'อาจารย์แพทย์แนะ: ต้องยืนยันความสอดคล้องของภาพอัลตราซาวนด์คู่กับผลชิ้นเนื้อ CNB ครับ',
      },
    ],
  },

  abscess_mastitis: {
    patientLook: { gownColor: '#d8929b', hairColor: '#2d1e18', skinColor: '#efc09e' },
    empathyInsight: 'คุณแม่หลังคลอดกังวลว่าจะต้องหยุดให้นมบุตรและต้องผ่าแผลใหญ่ การอธิบายว่าเจาะดูดหนองและให้นมต่อได้จะช่วยเพิ่มความร่วมมือในการรักษา',
    examDiagram: {
      targetZone: 'RLQ',
      zoneFindings: {
        RUQ: 'ผิวหนังเต้านมขวาด้านบนอุ่นและบวมเล็กน้อย ไม่มีก้อนชัดเจน',
        RLQ: 'เต้านมขวาด้านนอกบวมแดงและกดเจ็บมาก คลำได้ก้อนกดเจ็บขนาดประมาณ 4 ซม. ไม่มีผิวบวมแบบเปลือกส้ม (peau d’orange)',
        Subareolar: 'หัวนมขวามีรอยแตกเป็นแผลเล็กน้อย หัวนมไม่บุ๋ม',
        Axilla: 'ไม่คลำพบต่อมน้ำเหลืองโตทั้งสองข้าง',
      },
    },
    orderDiagrams: {
      od_us: 'us_abscess',
      od_aspiration: 'path_abscess',
    },
    confrontations: [
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“เต้านมขวาบวมแดงและกดเจ็บมาก ทำไมเราจึงมั่นใจว่านี่คือ lactational mastitis with abscess ไม่ใช่ periductal mastitis หรือ inflammatory breast cancer?”',
        requiredOptionIds: ['hx_pregnancy_lactation', 'od_us'],
        hint: 'จับคู่ “ประวัติหลังคลอด/ให้นมบุตร” กับ “ผลอัลตราซาวนด์ที่พบโพรงฝี”',
        successText: '“แม่นยำครับ! ประวัติคลอด 4 สัปดาห์ หัวนมแตก ไข้สูง และภาพอัลตราซาวนด์ที่พบโพรงฝีชัดเจน ชี้ไปที่การติดเชื้อจากการให้นมบุตร”',
        failureText: 'อาจารย์แพทย์แนะ: ลองหยิบประวัติการให้นมบุตรคู่กับผลอัลตราซาวนด์ที่ยืนยันโพรงฝีครับ',
      },
      {
        speaker: 'patient',
        speakerName: 'คุณนภัสสร (ผู้ป่วย)',
        question: '“แล้วหนูต้องผ่ากรีดแผลใหญ่และหยุดให้นมลูกเลยไหมคะคุณหมอ?”',
        requiredOptionIds: ['od_us', 'od_aspiration'],
        hint: 'ใช้ “ผลอัลตราซาวนด์” คู่กับ “ผลการเจาะดูดหนองด้วยเข็มนำทางด้วยอัลตราซาวนด์”',
        successText: '“โล่งใจมากค่ะ! เจาะดูดหนองออกแล้วก้อนยุบลง กินยาปฏิชีวนะและระบายน้ำนมต่อเนื่องโดยให้นมลูกต่อได้เลย”',
        failureText: 'อาจารย์แพทย์แนะ: ใช้หลักฐานภาพอัลตราซาวนด์คู่กับการเจาะดูดหนอง (US-guided aspiration) ซึ่งเพาะเชื้อขึ้น S. aureus ครับ',
      },
    ],
  },

  papilloma_nipple_discharge: {
    patientLook: { gownColor: '#a68cc9', hairColor: '#25212a', skinColor: '#f0c5a3' },
    empathyInsight: 'ผู้ป่วยตกใจมากเมื่อเห็นคราบเลือดและกลัวมะเร็ง การชี้แจงว่าสาเหตุพบบ่อยที่สุดของน้ำปนเลือดออกท่อเดียวคือติ่งเนื้อไม่ร้ายในท่อน้ำนมแต่ต้องตรวจยืนยัน จะช่วยลดความวิตกได้มาก',
    examDiagram: {
      targetZone: 'Subareolar',
      zoneFindings: {
        RUQ: 'คลำไม่พบก้อนในเนื้อเต้านมส่วนบนด้านนอก',
        RLQ: 'คลำไม่พบก้อนในเนื้อเต้านมส่วนล่างด้านนอก',
        Subareolar: 'มีน้ำสีแดงคล้ำคล้ายเลือดออกจากรูท่อน้ำนมรูเดียวที่หัวนมขวา ไม่มีผื่น สะเก็ด หรือรอยถลอกที่หัวนม',
        Axilla: 'ไม่คลำพบต่อมน้ำเหลืองโตทั้งสองข้าง',
      },
    },
    orderDiagrams: {
      od_mammo: 'mammo_normal',
      od_us: 'us_papilloma',
      od_fna: 'path_papilloma',
    },
    confrontations: [
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“หลักฐานใดที่ยืนยันว่านี่คือ pathologic nipple discharge ที่ต้องส่งตรวจภาพ ไม่ใช่ physiologic discharge หรือ galactorrhea?”',
        requiredOptionIds: ['hx_discharge_character', 'ex_nipple_duct'],
        hint: 'จับคู่ “ประวัติลักษณะน้ำที่ออกเองข้างเดียวปนเลือด” กับ “การตรวจพบน้ำเลือดออกจากรูท่อเดียว”',
        successText: '“ถูกต้องครับ! น้ำปนเลือดที่ออกเองจากเต้านมข้างเดียวและออกจากรูท่อน้ำนมรูเดียว ต้องตรวจภาพหาพยาธิสภาพในท่อนั้นเสมอ”',
        failureText: 'อาจารย์แพทย์แนะ: เลือกเบาะแสประวัติลักษณะน้ำจากหัวนมคู่กับการตรวจหัวนม (รูท่อเดียว) ครับ',
      },
      {
        speaker: 'patient',
        speakerName: 'คุณสุดารัตน์ (ผู้ป่วย)',
        question: '“สรุปแล้วเลือดที่ออกเกิดจากอะไรคะ แล้วทำไมหมอถึงแนะนำให้ผ่าตัดเอาท่อน้ำนมนั้นออก?”',
        requiredOptionIds: ['od_us', 'od_fna'],
        hint: 'ใช้ “ผลอัลตราซาวนด์พบรอยโรคในท่อน้ำนมใหญ่” คู่กับ “ผลตรวจเซลล์เข้าได้กับ papilloma”',
        successText: '“เข้าใจแล้วค่ะ เป็นติ่งเนื้อ intraductal papilloma ในท่อน้ำนมใต้หัวนม การผ่าตัดเลาะท่อที่มีรอยโรคจะช่วยหยุดอาการเลือดออกและตรวจชิ้นเนื้อได้ครบถ้วน”',
        failureText: 'อาจารย์แพทย์แนะ: จับคู่ผลอัลตราซาวนด์ใต้หัวนมกับผล FNA ที่เข้าได้กับ papilloma ครับ',
      },
    ],
  },

  dcis: {
    patientLook: { gownColor: '#6db59c', hairColor: '#3a3b42', skinColor: '#ecc09d' },
    empathyInsight: 'ผู้ป่วยไม่มีอาการและมาตรวจคัดกรองประจำปี การอธิบายความหมายของ BI-RADS 0 → 4C และมะเร็งระยะไม่ลุกลาม (DCIS) อย่างเป็นขั้นเป็นตอนช่วยให้ตัดสินใจรักษาได้ดีขึ้น',
    examDiagram: {
      targetZone: 'RUQ',
      zoneFindings: {
        RUQ: 'คลำไม่พบก้อนในเต้านมขวา (Non-palpable lesion) ผิวหนังและหัวนมปกติทั้งหมด',
        RLQ: 'ไม่พบก้อนผิดปกติ',
        Subareolar: 'หัวนมและลานนมปกติ ไม่มีผื่นหรือสะเก็ด',
        Axilla: 'ไม่คลำพบต่อมน้ำเหลืองโตทั้งสองข้าง',
      },
    },
    orderDiagrams: {
      od_diag_mammo: 'mammo_dcis',
      od_stereo_cnb: 'path_dcis',
    },
    confrontations: [
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“ทำไมเคสนี้เราจึงต้องทำ diagnostic mammography แล้วต่อด้วย stereotactic CNB พร้อมวาง clip แทนการเจาะด้วยมือเปล่าหรือ FNA?”',
        requiredOptionIds: ['ex_palpation', 'od_diag_mammo'],
        hint: 'จับคู่ “การคลำไม่พบก้อน (Non-palpable)” กับ “ผล diagnostic mammography ที่พบหินปูน pleomorphic BI-RADS 4C”',
        successText: '“ยอดเยี่ยมครับ! รอยโรคที่คลำไม่ได้และเห็นเป็นกลุ่มหินปูนบนแมมโมแกรมต้องเจาะด้วย stereotactic CNB และวาง clip เพื่อระบุตำแหน่งก่อนผ่าตัด”',
        failureText: 'อาจารย์แพทย์แนะ: ลองจับคู่ผลการคลำไม่พบก้อนกับผล diagnostic mammography (กลุ่มหินปูน BI-RADS 4C) ครับ',
      },
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“เมื่อผลชิ้นเนื้อเป็น DCIS high grade ชนิด comedo เหตุใดการผ่าตัดสงวนเต้า (BCS) อย่างเดียวโดยไม่ฉายรังสีจึงไม่เพียงพอ?”',
        requiredOptionIds: ['od_diag_mammo', 'od_stereo_cnb'],
        hint: 'ใช้ “ขอบเขตหินปูน 1.5 ซม.” คู่กับ “ผลพยาธิ DCIS comedo, high grade”',
        successText: '“ถูกต้องครับ! DCIS high grade ต้องฉายรังสีทั้งเต้าหลัง BCS เพื่อลดการกลับเป็นซ้ำ (หรือเลือก mastectomy + SLNB)”',
        failureText: 'อาจารย์แพทย์แนะ: จับคู่ผล diagnostic mammography กับผลชิ้นเนื้อ stereotactic CNB (high-grade DCIS) ครับ',
      },
    ],
  },

  hr_positive_early: {
    patientLook: { gownColor: '#d9a45b', hairColor: '#5c6470', skinColor: '#e8bc99' },
    empathyInsight: 'ผู้ป่วยอายุ 58 ปี กังวลเรื่องมะเร็งเต้านม การสื่อสารผลชิ้นเนื้อ ER/PR/HER2 และเหตุผลที่ต้องผ่าตัดเต้านมออกทั้งเต้าอย่างตรงไปตรงมาจะช่วยสร้างความเชื่อมั่น',
    examDiagram: {
      targetZone: 'RUQ',
      zoneFindings: {
        RUQ: 'เต้านมขวาส่วนบนด้านนอก (10 นาฬิกา) พบ ก้อนแข็ง ขนาดประมาณ 3 ซม. ขอบไม่ชัด เมื่อขยับก้อนเนื้อเยื่อรอบข้างถูกดึงตามไปด้วย ไม่ติดผิวหนังหรือกล้ามเนื้อหน้าอก',
        RLQ: 'ไม่พบก้อนเพิ่มเติมในเต้านมขวาด้านล่าง',
        Subareolar: 'หัวนมทั้งสองข้างไม่บุ๋ม ไม่มีผื่นหรือสะเก็ด',
        Axilla: 'ไม่คลำพบต่อมน้ำเหลืองโตทั้งสองข้าง (Clinically node-negative)',
      },
    },
    orderDiagrams: {
      od_diag_mammo: 'mammo_idc_diffuse',
      od_us: 'us_idc',
      od_us_cnb: 'path_idc',
    },
    confrontations: [
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“ผู้ป่วยก้อนขนาด 3 ซม. และไม่มีโรคประจำตัวที่เป็นข้อห้ามฉายรังสี ทำไมเคสนี้จึงห้ามผ่าตัดสงวนเต้า (BCS) และต้องผ่าตัดเต้านมออกทั้งเต้า (mastectomy)?”',
        requiredOptionIds: ['od_diag_mammo', 'od_us_cnb'],
        hint: 'สังเกตผล “diagnostic mammography (หินปูนกระจายทั่วเต้านมขวา)” คู่กับ “ผลชิ้นเนื้อ IDC”',
        successText: '“เฉียบขาดครับ! หินปูน fine pleomorphic microcalcifications ที่กระจายทั่วเต้านมขวา (diffuse) ทำให้ตัดออกให้ขอบปลอดมะเร็งโดยยังสวยไม่ได้ เป็นข้อห้ามสำคัญของ BCS!”',
        failureText: 'อาจารย์แพทย์แนะ: อ่านผล diagnostic mammography ให้ละเอียด (diffuse microcalcifications ทั่วเต้านมขวา) แล้วจับคู่กับผลชิ้นเนื้อ CNB ครับ',
      },
      {
        speaker: 'attending',
        speakerName: 'อาจารย์แพทย์ศัลยกรรม',
        question: '“แล้วการประเมินต่อมน้ำเหลืองรักแร้และยาเสริมหลังผ่าตัดควรเลือกอะไร จากหลักฐานที่มี?”',
        requiredOptionIds: ['ex_nodes', 'od_us_cnb'],
        hint: 'จับคู่ “ผลคลำต่อมน้ำเหลืองไม่โต (cN0)” กับ “ผลชิ้นเนื้อ ER+/PR+/HER2-”',
        successText: '“สมบูรณ์แบบ! ต่อมน้ำเหลืองไม่โตทางคลินิกและภาพใช้ Sentinel Node Biopsy (ไม่ต้องทำ ALND) และ ER/PR บวกให้ยาต้านฮอร์โมนหลังผ่าตัด”',
        failureText: 'อาจารย์แพทย์แนะ: จับคู่ผลตรวจต่อมน้ำเหลืองรักแร้ (ไม่โต) กับผล CNB (ER/PR บวก HER2 ลบ) ครับ',
      },
    ],
  },
};
