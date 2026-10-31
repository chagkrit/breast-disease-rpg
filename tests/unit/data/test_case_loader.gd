extends GdUnitTestSuite

const VALID_PATH: String = "res://tests/fixtures/case_valid.json"
const MISSING_PAGE_PATH: String = "res://tests/fixtures/case_missing_page.json"


func _valid_dict() -> Dictionary:
	var text: String = FileAccess.get_file_as_string(VALID_PATH)
	return JSON.parse_string(text) as Dictionary


func _has_error(errors: Array[String], needle_a: String, needle_b: String) -> bool:
	for e: String in errors:
		if e.contains(needle_a) and e.contains(needle_b):
			return true
	return false


func test_valid_case_loads() -> void:
	var r := CaseLoader.load_file(VALID_PATH)
	assert_bool(r.ok).is_true()
	assert_array(r.errors).is_empty()
	assert_int(r.data.options.size()).is_greater(0)
	assert_str(r.data.id).is_equal("case_fixture_01")
	assert_int(r.data.options[0].source_page).is_equal(819)
	assert_bool(r.data.options[2].stage == &"order").is_true()
	assert_bool(r.data.options[2].teammate == &"radiologist").is_true()
	assert_int(r.data.delay_outcomes.size()).is_equal(2)
	assert_int(r.data.summary_points.size()).is_equal(1)


func test_missing_source_page_is_rejected() -> void:
	var r := CaseLoader.load_file(MISSING_PAGE_PATH)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "source_page")).is_true()


func test_page_outside_819_865_is_rejected() -> void:
	var cases: Dictionary = {818: false, 819: true, 865: true, 866: false}
	for page: int in cases:
		var d: Dictionary = _valid_dict()
		(d["options"] as Array)[0]["source_page"] = page
		var r := CaseLoader.load_dict(d)
		assert_bool(r.ok).override_failure_message("page %d expected ok=%s" % [page, cases[page]]).is_equal(cases[page])
		if not cases[page]:
			assert_bool(_has_error(r.errors, "case_fixture_01", "source_page")).is_true()


func test_non_integer_page_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["source_page"] = "830"
	assert_bool(CaseLoader.load_dict(d).ok).is_false()
	d = _valid_dict()
	(d["options"] as Array)[0]["source_page"] = 830.5
	assert_bool(CaseLoader.load_dict(d).ok).is_false()


func test_unknown_tag_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["tag"] = "maybe"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "tag")).is_true()


func test_unknown_stage_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["stage"] = "surgery"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "stage")).is_true()


func test_correct_ids_must_reference_options() -> void:
	# unknown id
	var d: Dictionary = _valid_dict()
	d["correct_diagnosis_id"] = "nope"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "correct_diagnosis_id")).is_true()
	# existing id but wrong stage (treatment option used as diagnosis)
	d = _valid_dict()
	d["correct_diagnosis_id"] = "tx_1"
	r = CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "correct_diagnosis_id")).is_true()
	# treatment id pointing at a diagnosis option
	d = _valid_dict()
	d["correct_treatment_id"] = "dx_1"
	r = CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "correct_treatment_id")).is_true()


func test_delay_and_summary_pages_are_enforced() -> void:
	var d: Dictionary = _valid_dict()
	(d["delay_outcomes"] as Array)[0]["source_page"] = 100
	(d["summary_points"] as Array)[0].erase("source_page")
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "delay_outcomes")).is_true()
	assert_bool(_has_error(r.errors, "case_fixture_01", "summary_points")).is_true()


func test_all_errors_are_accumulated() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["source_page"] = 1
	(d["options"] as Array)[1]["tag"] = "bad"
	d["correct_treatment_id"] = "zzz"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_int(r.errors.size()).is_greater_equal(3)


func test_missing_file_reports_error() -> void:
	var r := CaseLoader.load_file("res://tests/fixtures/does_not_exist.json")
	assert_bool(r.ok).is_false()
	assert_int(r.errors.size()).is_greater(0)


func test_empty_delay_outcomes_loads() -> void:
	var d: Dictionary = _valid_dict()
	d["delay_outcomes"] = []
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_true()
	assert_int(r.data.delay_outcomes.size()).is_equal(0)


func test_missing_delay_outcomes_loads() -> void:
	var d: Dictionary = _valid_dict()
	d.erase("delay_outcomes")
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_true()
	assert_int(r.data.delay_outcomes.size()).is_equal(0)


func test_non_array_delay_outcomes_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	d["delay_outcomes"] = "none"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "delay_outcomes")).is_true()


func test_empty_summary_points_still_rejected() -> void:
	var d: Dictionary = _valid_dict()
	d["summary_points"] = []
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "summary_points")).is_true()


func test_duplicate_option_id_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[1]["id"] = "hx_1"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "duplicate")).is_true()


func test_empty_label_and_result_are_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["label_th"] = ""
	(d["options"] as Array)[0]["result_th"] = ""
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "label_th")).is_true()
	assert_bool(_has_error(r.errors, "case_fixture_01", "result_th")).is_true()


func test_unknown_teammate_is_rejected() -> void:
	var d: Dictionary = _valid_dict()
	(d["options"] as Array)[0]["teammate"] = "surgeon"
	var r := CaseLoader.load_dict(d)
	assert_bool(r.ok).is_false()
	assert_bool(_has_error(r.errors, "case_fixture_01", "teammate")).is_true()
