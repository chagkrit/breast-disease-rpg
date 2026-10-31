extends GdUnitTestSuite

const CASE_PATH: String = "res://tests/fixtures/case_session.json"
const TUNING_PATH: String = "res://assets/data/tuning.json"


func _data() -> CaseData:
	return CaseLoader.load_file(CASE_PATH).data


func _tuning() -> Tuning:
	return Tuning.load_file(TUNING_PATH)


func _session(mutate: Callable = Callable()) -> CaseSession:
	var d: CaseData = _data()
	if mutate.is_valid():
		mutate.call(d)
	return CaseSession.new(d, _tuning())


func _run(s: CaseSession, ids: Array[String]) -> void:
	for id: String in ids:
		s.choose(id)


func test_tuning_defaults_from_json() -> void:
	var t: Tuning = _tuning()
	assert_int(t.xp_correct).is_equal(100)
	assert_int(t.xp_penalty_not_indicated).is_equal(20)
	assert_int(t.xp_penalty_missing_required).is_equal(30)
	assert_int(t.xp_penalty_wrong_diagnosis).is_equal(40)
	assert_int(t.xp_penalty_wrong_treatment).is_equal(40)
	assert_int(t.stability_start).is_equal(100)
	assert_int(t.stability_drop_per_delay).is_equal(25)
	assert_int(t.xp_per_level).is_equal(300)


func test_perfect_run_gives_xp_correct_and_zero_delay() -> void:
	var s := _session()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	assert_bool(s.is_finished()).is_true()
	var o: CaseOutcome = s.outcome()
	assert_bool(o.diagnosis_correct).is_true()
	assert_bool(o.treatment_correct).is_true()
	assert_int(o.xp_delta).is_equal(100)
	assert_int(o.delay_steps).is_equal(0)
	assert_int(o.stability).is_equal(100)
	assert_str(o.delay_text_th).is_empty()
	assert_array(o.reasons).is_empty()


func test_not_indicated_option_penalizes_xp_and_delays() -> void:
	var s := _session()
	var r: ChoiceResult = s.choose("od_bad")
	assert_bool(r.penalized).is_true()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_int(o.xp_delta).is_equal(-20)
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.stability).is_equal(75)
	assert_str(o.delay_text_th).is_equal("ล่าช้าเล็กน้อย")
	assert_int(o.reasons.size()).is_equal(1)
	assert_int(o.reasons[0]["source_page"]).is_equal(840)
	assert_str(o.reasons[0]["text_th"]).is_equal("สั่งตรวจที่ไม่จำเป็น")


func test_acceptable_option_never_penalized() -> void:
	var s := _session()
	var r: ChoiceResult = s.choose("od_ok")
	assert_bool(r.penalized).is_false()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_int(o.delay_steps).is_equal(0)
	assert_int(o.xp_delta).is_equal(100)
	assert_array(o.reasons).is_empty()


func test_option_not_in_textbook_is_never_penalized() -> void:
	# A choice the textbook does not list is authored as `acceptable`: no XP cost, no delay.
	var s := _session(func(d: CaseData) -> void:
		for opt: CaseOption in d.options:
			if opt.id == "od_bad":
				opt.tag = &"acceptable"
	)
	var r: ChoiceResult = s.choose("od_bad")
	assert_bool(r.penalized).is_false()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_int(o.xp_delta).is_equal(100)
	assert_int(o.delay_steps).is_equal(0)
	assert_int(o.stability).is_equal(100)


func test_budget_exhausted_before_treatment_ends_case_as_delay() -> void:
	var s := _session(func(d: CaseData) -> void: d.action_budget = 3)
	_run(s, ["hx_1", "ex_1", "od_ok"])
	assert_bool(s.is_finished()).is_true()
	assert_int(s.remaining_budget()).is_equal(0)
	var o: CaseOutcome = s.outcome()
	assert_bool(o.treatment_correct).is_false()
	assert_int(o.delay_steps).is_greater_equal(1)
	assert_str(o.delay_text_th).is_not_empty()
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.xp_delta).is_equal(0)


func test_budget_exhausted_applies_missing_required_penalties() -> void:
	var s := _session(func(d: CaseData) -> void: d.action_budget = 2)
	_run(s, ["od_ok", "dx_1"])
	assert_bool(s.is_finished()).is_true()
	var o: CaseOutcome = s.outcome()
	# 2 missing required (hx_1, ex_1) + 1 for no treatment
	assert_int(o.delay_steps).is_equal(3)
	assert_int(o.xp_delta).is_equal(-60)
	assert_bool(o.diagnosis_correct).is_true()
	assert_str(o.delay_text_th).is_equal("ล่าช้ามาก")


func test_missing_required_penalized_at_finish() -> void:
	var s := _session()
	_run(s, ["hx_1", "dx_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.xp_delta).is_equal(-30)
	assert_int(o.stability).is_equal(75)
	assert_int(o.reasons.size()).is_equal(1)
	assert_int(o.reasons[0]["source_page"]).is_equal(830)
	assert_str(o.reasons[0]["text_th"]).is_equal("ตรวจร่างกายสมมติ")


func test_wrong_diagnosis_penalized() -> void:
	var s := _session()
	var r: ChoiceResult = s.choose("dx_2")
	assert_bool(r.penalized).is_true()
	assert_bool(r.finished).is_false()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_bool(o.diagnosis_correct).is_true()
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.xp_delta).is_equal(-40)
	assert_int(o.reasons.size()).is_equal(1)


func test_diagnosis_never_chosen_is_incorrect() -> void:
	var s := _session()
	_run(s, ["hx_1", "ex_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_bool(o.diagnosis_correct).is_false()
	assert_bool(o.treatment_correct).is_true()
	assert_int(o.xp_delta).is_equal(0)


func test_wrong_treatment_ends_case() -> void:
	var s := _session()
	_run(s, ["hx_1", "ex_1", "dx_1"])
	var r: ChoiceResult = s.choose("tx_2")
	assert_bool(r.finished).is_true()
	assert_bool(s.is_finished()).is_true()
	var o: CaseOutcome = s.outcome()
	assert_bool(o.treatment_correct).is_false()
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.xp_delta).is_equal(-40)
	assert_int(o.reasons.size()).is_equal(1)
	assert_int(o.reasons[0]["source_page"]).is_equal(861)


func test_repeat_choice_is_ignored() -> void:
	var s := _session()
	s.choose("od_bad")
	var budget: int = s.remaining_budget()
	var r: ChoiceResult = s.choose("od_bad")
	assert_bool(r.penalized).is_false()
	assert_str(r.result_th).is_equal("ผลตรวจที่ไม่จำเป็น")
	assert_int(s.remaining_budget()).is_equal(budget)
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	assert_int(s.outcome().delay_steps).is_equal(1)
	assert_int(s.outcome().xp_delta).is_equal(-20)


func test_unknown_option_is_ignored() -> void:
	var s := _session()
	var budget: int = s.remaining_budget()
	var r: ChoiceResult = s.choose("nope")
	assert_bool(r.penalized).is_false()
	assert_bool(r.finished).is_false()
	assert_str(r.result_th).is_empty()
	assert_int(s.remaining_budget()).is_equal(budget)
	assert_bool(s.is_finished()).is_false()


func test_repeat_wrong_diagnosis_is_not_penalized_twice() -> void:
	var s := _session()
	s.choose("dx_2")
	var r: ChoiceResult = s.choose("dx_2")
	assert_bool(r.penalized).is_false()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	assert_int(s.outcome().xp_delta).is_equal(-40)


func test_stability_never_below_zero() -> void:
	var s := _session()
	_run(s, ["od_bad", "dx_2", "tx_2"])
	# 3 delays so far from not_indicated/wrong dx/wrong tx + 2 missing required = 5 -> 100-125
	var o: CaseOutcome = s.outcome()
	assert_int(o.delay_steps).is_equal(5)
	assert_int(o.stability).is_equal(0)
	assert_str(o.delay_text_th).is_equal("ล่าช้ามาก")


func test_choose_after_finish_is_ignored() -> void:
	var s := _session()
	_run(s, ["hx_1", "ex_1", "dx_1", "tx_1"])
	var before: int = s.outcome().xp_delta
	var budget: int = s.remaining_budget()
	var r: ChoiceResult = s.choose("od_bad")
	assert_bool(r.penalized).is_false()
	assert_bool(r.finished).is_true()
	assert_int(s.remaining_budget()).is_equal(budget)
	assert_int(s.outcome().xp_delta).is_equal(before)
	assert_int(s.outcome().delay_steps).is_equal(0)


func test_empty_delay_outcomes_uses_literal_text() -> void:
	var s := _session(func(d: CaseData) -> void: d.delay_outcomes.clear())
	_run(s, ["od_bad", "hx_1", "ex_1", "dx_1", "tx_1"])
	assert_str(s.outcome().delay_text_th).is_equal("ล่าช้า")


func test_delay_text_clamps_to_last_outcome() -> void:
	var s := _session()
	_run(s, ["od_bad", "dx_2", "hx_1", "ex_1", "dx_1", "tx_1"])
	assert_int(s.outcome().delay_steps).is_equal(2)
	assert_str(s.outcome().delay_text_th).is_equal("ล่าช้ามาก")
	var s2 := _session()
	_run(s2, ["od_bad", "dx_2", "tx_2"])
	assert_str(s2.outcome().delay_text_th).is_equal("ล่าช้ามาก")


func test_remaining_budget_decrements_per_accepted_choice() -> void:
	var s := _session()
	assert_int(s.remaining_budget()).is_equal(8)
	s.choose("hx_1")
	assert_int(s.remaining_budget()).is_equal(7)


func _retag(id: String, tag: StringName) -> Callable:
	return func(d: CaseData) -> void:
		for opt: CaseOption in d.options:
			if opt.id == id:
				opt.tag = tag


func test_empty_delay_text_falls_back_to_literal() -> void:
	var s := _session(func(d: CaseData) -> void: d.delay_outcomes[0]["text_th"] = "")
	_run(s, ["od_bad", "hx_1", "ex_1", "dx_1", "tx_1"])
	assert_str(s.outcome().delay_text_th).is_equal("ล่าช้า")


func test_missing_delay_text_key_falls_back_to_literal() -> void:
	var s := _session(func(d: CaseData) -> void: d.delay_outcomes[0].erase("text_th"))
	_run(s, ["od_bad", "hx_1", "ex_1", "dx_1", "tx_1"])
	assert_str(s.outcome().delay_text_th).is_equal("ล่าช้า")


func test_acceptable_diagnosis_no_penalty_no_credit_case_continues() -> void:
	var s := _session(_retag("dx_2", &"acceptable"))
	var r: ChoiceResult = s.choose("dx_2")
	assert_bool(r.penalized).is_false()
	assert_bool(r.finished).is_false()
	_run(s, ["hx_1", "ex_1", "tx_1"])
	var o: CaseOutcome = s.outcome()
	assert_bool(o.diagnosis_correct).is_false()
	assert_int(o.delay_steps).is_equal(0)
	assert_int(o.xp_delta).is_equal(0)
	assert_array(o.reasons).is_empty()


func test_acceptable_treatment_ends_case_as_correct() -> void:
	var s := _session(_retag("tx_2", &"acceptable"))
	_run(s, ["hx_1", "ex_1", "dx_1"])
	var r: ChoiceResult = s.choose("tx_2")
	assert_bool(r.penalized).is_false()
	assert_bool(r.finished).is_true()
	var o: CaseOutcome = s.outcome()
	assert_bool(o.treatment_correct).is_true()
	assert_int(o.delay_steps).is_equal(0)
	assert_int(o.xp_delta).is_equal(100)
	assert_array(o.reasons).is_empty()


func test_not_indicated_diagnosis_and_treatment_penalized() -> void:
	var s := _session()
	assert_bool(s.choose("dx_2").penalized).is_true()
	assert_bool(s.choose("tx_2").penalized).is_true()
	assert_bool(s.is_finished()).is_true()


func test_budget_out_has_reason_entry() -> void:
	var s := _session(func(d: CaseData) -> void: d.action_budget = 3)
	_run(s, ["hx_1", "ex_1", "od_ok"])
	var o: CaseOutcome = s.outcome()
	assert_int(o.delay_steps).is_equal(1)
	assert_int(o.reasons.size()).is_equal(o.delay_steps)
	assert_str(o.reasons[0]["text_th"]).is_equal(CaseSession.BUDGET_OUT_REASON_PREFIX_TH + "รักษาถูกสมมติ")
	assert_int(o.reasons[0]["source_page"]).is_equal(860)
