extends GdUnitTestSuite

const VALID_PATH: String = "res://tests/fixtures/case_valid.json"


func _data() -> CaseData:
	return CaseLoader.load_file(VALID_PATH).data


func test_render_lists_every_option_with_tag_and_page() -> void:
	var data := _data()
	var md: String = ReviewSheet.render(data)
	for o: CaseOption in data.options:
		assert_str(md).contains(o.label_th)
		assert_str(md).contains("หน้า %d" % o.source_page)
	assert_str(md).contains("required")
	assert_str(md).contains("acceptable")
	assert_str(md).contains("not_indicated")


func test_render_shows_answer_key_first() -> void:
	var md: String = ReviewSheet.render(_data())
	var key_pos: int = md.find("เฉลย")
	var table_pos: int = md.find("| ขั้น")
	assert_int(key_pos).is_greater_equal(0)
	assert_int(table_pos).is_greater(key_pos)
	assert_int(md.find("เฉลย")).is_less(md.find("ข้อความสมมติสำหรับทดสอบ"))
	# answer key names the correct diagnosis and treatment by their Thai label
	assert_str(md).contains("วินิจฉัยสมมติ")
	assert_str(md).contains("รักษาสมมติ")


func test_render_lists_delay_outcomes_and_summary_points_with_pages() -> void:
	var md: String = ReviewSheet.render(_data())
	assert_str(md).contains("ล่าช้าเล็กน้อย")
	assert_str(md).contains("หน้า 845")
	assert_str(md).contains("ล่าช้ามาก")
	assert_str(md).contains("หน้า 846")
	assert_str(md).contains("ประเด็นสมมติ")
	assert_str(md).contains("หน้า 860")
	assert_str(md).contains("placeholder quote")
	assert_int(md.find("ผลของความล่าช้า")).is_less(md.find("สรุปที่ผู้เล่นจะเห็น"))


func test_render_says_plainly_when_no_delay_outcomes() -> void:
	var data := _data()
	data.delay_outcomes.clear()
	var md: String = ReviewSheet.render(data)
	assert_str(md).contains("ตำราไม่ได้ระบุผลของความล่าช้าสำหรับเคสนี้")
	assert_str(md).contains("\"ล่าช้า\"")
	assert_str(md).not_contains("ล่าช้าเล็กน้อย")


func test_case_id_guard_rejects_path_characters() -> void:
	for bad: String in ["../x", "a/b", "a\\b", "", "x.json", "a b", "..", "fibro adenoma", "abc\n"]:
		assert_bool(ReviewSheet.is_valid_case_id(bad)) \
			.override_failure_message("id '%s' should be rejected" % bad).is_false()
	for good: String in ["fibroadenoma", "case_01", "Case-2"]:
		assert_bool(ReviewSheet.is_valid_case_id(good)) \
			.override_failure_message("id '%s' should be accepted" % good).is_true()


func test_run_rejects_bad_case_id_before_reading() -> void:
	assert_int(ReviewSheet._run("../x")).is_equal(ReviewSheet.EXIT_BAD_ID)
	assert_int(ReviewSheet._run("a/b", true)).is_equal(ReviewSheet.EXIT_BAD_ID)
	assert_bool(FileAccess.file_exists("res://docs/review/../x.md")).is_false()


func test_case_path_switches_to_drafts_dir() -> void:
	assert_str(ReviewSheet.case_path("fibroadenoma", false)) \
		.is_equal("res://assets/data/cases/fibroadenoma.json")
	assert_str(ReviewSheet.case_path("fibroadenoma", true)) \
		.is_equal("res://docs/drafts/cases/fibroadenoma.json")
