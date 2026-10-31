class_name ReviewSheet
extends SceneTree
## Owner review sheet: renders a case as Thai Markdown so the owner can check
## every fact against the textbook without reading code.
## CLI: godot --headless -s tools/review_sheet.gd -- <case_id> [draft]
##   reads res://assets/data/cases/<case_id>.json (or, with `draft`,
##   res://docs/drafts/cases/<case_id>.json), writes res://docs/review/<case_id>.md
## Exit codes: 0 ok, 1 load/write error, 2 usage error, 3 invalid case id.

const CASES_DIR: String = "res://assets/data/cases"
const DRAFTS_DIR: String = "res://docs/drafts/cases"
const REVIEW_DIR: String = "res://docs/review"
const DRAFT_FLAG: String = "draft"
const EXIT_USAGE: int = 2
const EXIT_BAD_ID: int = 3
const USAGE: String = "usage: godot --headless -s tools/review_sheet.gd -- <case_id> [draft]"

const STAGE_TH: Dictionary = {
	&"history": "ซักประวัติ",
	&"exam": "ตรวจร่างกาย",
	&"order": "สั่งตรวจ",
	&"diagnosis": "วินิจฉัย",
	&"treatment": "รักษา",
}
const TAG_TH: Dictionary = {
	&"required": "จำเป็น (required)",
	&"acceptable": "ยอมรับได้ (acceptable)",
	&"not_indicated": "ไม่มีข้อบ่งชี้ (not_indicated)",
}


func _init() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	if args.is_empty() or args.size() > 2 or (args.size() == 2 and args[1] != DRAFT_FLAG):
		push_error(USAGE)
		quit(EXIT_USAGE)
		return
	quit(_run(args[0], args.size() == 2))


## True when the id is safe to use as a file name: only A-Z a-z 0-9 _ -.
static func is_valid_case_id(case_id: String) -> bool:
	var re := RegEx.create_from_string("^[A-Za-z0-9_-]+$")
	var m: RegExMatch = re.search(case_id)
	# `$` also matches before a trailing newline, so require the match to cover the whole id.
	return m != null and m.get_string() == case_id


## Path of the case JSON: the approved cases dir, or the drafts dir when `draft`.
static func case_path(case_id: String, draft: bool) -> String:
	return "%s/%s.json" % [DRAFTS_DIR if draft else CASES_DIR, case_id]


static func _run(case_id: String, draft: bool = false) -> int:
	if not is_valid_case_id(case_id):
		push_error("invalid case id '%s' (allowed: ^[A-Za-z0-9_-]+$)" % case_id)
		return EXIT_BAD_ID
	var r := CaseLoader.load_file(case_path(case_id, draft))
	if not r.ok:
		for e: String in r.errors:
			push_error(e)
		return 1
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(REVIEW_DIR))
	var out_path: String = "%s/%s.md" % [REVIEW_DIR, case_id]
	var f := FileAccess.open(out_path, FileAccess.WRITE)
	if f == null:
		push_error("cannot write %s (error %d)" % [out_path, FileAccess.get_open_error()])
		return 1
	f.store_string(render(r.data))
	f.close()
	print("wrote %s" % out_path)
	return 0


static func render(data: CaseData) -> String:
	var lines: PackedStringArray = []
	lines.append("# เอกสารตรวจเคส: %s" % data.title_th)
	lines.append("")
	lines.append("รหัสเคส: `%s`  |  จำนวนการกระทำที่ผู้เล่นทำได้: %d" % [data.id, data.action_budget])
	lines.append("")
	lines.append("> วิธีตรวจ: เทียบแต่ละบรรทัดกับหน้าตำราที่ระบุ หากไม่ตรงให้ทำเครื่องหมายและแจ้งผู้พัฒนา")
	lines.append("")
	lines.append("## เฉลย (คำตอบที่ถูกต้องของเคสนี้)")
	lines.append("")
	lines.append("- การวินิจฉัยที่ถูกต้อง: %s" % _label_of(data, data.correct_diagnosis_id))
	lines.append("- การรักษาที่ถูกต้อง: %s" % _label_of(data, data.correct_treatment_id))
	lines.append("")
	lines.append("## เรื่องราวผู้ป่วย (ข้อความที่ผู้เล่นเห็นตอนเริ่ม)")
	lines.append("")
	lines.append(data.vignette_th)
	lines.append("")
	lines.append("## ตารางตัวเลือกทั้งหมด")
	lines.append("")
	lines.append("| ขั้น | ตัวเลือก | ป้าย | ผลที่ผู้เล่นได้รับ | หน้าตำรา |")
	lines.append("|---|---|---|---|---|")
	for o: CaseOption in data.options:
		lines.append("| %s | %s | %s | %s | หน้า %d |" % [
			STAGE_TH.get(o.stage, String(o.stage)),
			_cell(o.label_th),
			TAG_TH.get(o.tag, String(o.tag)),
			_cell(o.result_th),
			o.source_page,
		])
	lines.append("")
	lines.append("## ผลของความล่าช้า (เรียงจากน้อยไปมาก)")
	lines.append("")
	if data.delay_outcomes.is_empty():
		lines.append("ตำราไม่ได้ระบุผลของความล่าช้าสำหรับเคสนี้ เกมจะแสดงเพียงคำว่า \"ล่าช้า\" เท่านั้น")
	else:
		var i: int = 1
		for d: Dictionary in data.delay_outcomes:
			lines.append("%d. %s (หน้า %d)" % [i, d["text_th"], d["source_page"]])
			i += 1
	lines.append("")
	lines.append("## สรุปที่ผู้เล่นจะเห็น")
	lines.append("")
	var j: int = 1
	for s: Dictionary in data.summary_points:
		lines.append("%d. %s (หน้า %d)" % [j, s["text_th"], s["source_page"]])
		lines.append("   - ข้อความอ้างอิงจากตำรา: \"%s\"" % s["quote_en"])
		j += 1
	lines.append("")
	return "\n".join(lines)


static func _label_of(data: CaseData, option_id: String) -> String:
	for o: CaseOption in data.options:
		if o.id == option_id:
			return "%s (หน้า %d)" % [o.label_th, o.source_page]
	return option_id


static func _cell(text: String) -> String:
	return text.replace("|", "\\|").replace("\n", " ")
