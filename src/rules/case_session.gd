class_name CaseSession
extends RefCounted
## Rules for one case. Pure logic, no UI. See Task 4 brief + controller rulings R12-R18.
## Only `not_indicated` options are ever penalized, in every stage.
## Authoring rule: the correct diagnosis/treatment is tagged `required`, textbook-valid
## alternatives `acceptable` (no penalty, no delay; an acceptable diagnosis gives no credit and the
## case continues; an acceptable treatment ends the case as correct), wrong ones `not_indicated`.

const BUDGET_OUT_REASON_PREFIX_TH: String = "ยังไม่ได้เลือกการรักษาที่ถูกต้องภายในงบการกระทำ: "
const DEFAULT_DELAY_TEXT_TH: String = "ล่าช้า"
const REQUIRED_STAGES: Array[StringName] = [&"history", &"exam", &"order"]

var _data: CaseData
var _tuning: Tuning
var _budget_left: int
var _finished: bool = false
var _chosen: Array[String] = []
var _delay_steps: int = 0
var _xp_penalty: int = 0
var _diagnosis_correct: bool = false
var _treatment_correct: bool = false
var _reasons: Array[Dictionary] = []
var _outcome: CaseOutcome = null


func _init(data: CaseData, tuning: Tuning) -> void:
	_data = data
	_tuning = tuning
	_budget_left = data.action_budget


func is_finished() -> bool:
	return _finished


func remaining_budget() -> int:
	return _budget_left


func choose(option_id: String) -> ChoiceResult:
	var result := ChoiceResult.new()
	var opt: CaseOption = _find(option_id)
	if opt == null:
		result.finished = _finished
		return result
	result.result_th = opt.result_th
	if _finished:
		result.finished = true
		return result
	if _chosen.has(option_id):
		return result
	_chosen.append(option_id)
	_budget_left -= 1
	result.penalized = _apply(opt)
	if not _finished and _budget_left <= 0:
		# Budget out before a treatment: case ends as a delay (R13).
		_treatment_correct = false
		_add_budget_out_delay()
		_finish()
	result.finished = _finished
	return result


func outcome() -> CaseOutcome:
	if _outcome != null:
		return _outcome
	var o := CaseOutcome.new()
	o.diagnosis_correct = _diagnosis_correct
	o.treatment_correct = _treatment_correct
	o.delay_steps = _delay_steps
	o.stability = maxi(0, _tuning.stability_start - _delay_steps * _tuning.stability_drop_per_delay)
	var gain: int = 0
	if _diagnosis_correct and _treatment_correct and _delay_steps == 0:
		gain = _tuning.xp_correct
	o.xp_delta = gain - _xp_penalty
	o.delay_text_th = _delay_text()
	o.reasons = _reasons.duplicate(true)
	if _finished:
		_outcome = o
	return o


func _apply(opt: CaseOption) -> bool:
	var wrong: bool = opt.tag == &"not_indicated"
	match opt.stage:
		&"diagnosis":
			if opt.id == _data.correct_diagnosis_id:
				_diagnosis_correct = true
				return false
			if wrong:
				_penalize(opt, _tuning.xp_penalty_wrong_diagnosis)
			return wrong
		&"treatment":
			_treatment_correct = opt.id == _data.correct_treatment_id or opt.tag == &"acceptable"
			if wrong:
				_penalize(opt, _tuning.xp_penalty_wrong_treatment)
			_finish()
			return wrong
		_:
			if wrong:
				_penalize(opt, _tuning.xp_penalty_not_indicated)
			return wrong


func _penalize(opt: CaseOption, xp: int) -> void:
	_xp_penalty += xp
	_delay_steps += 1
	_reasons.append({"text_th": opt.label_th, "source_page": opt.source_page})


func _add_budget_out_delay() -> void:
	_delay_steps += 1
	var tx: CaseOption = _find(_data.correct_treatment_id)
	var label: String = tx.label_th if tx != null else ""
	var page: int = tx.source_page if tx != null else 0
	_reasons.append({"text_th": BUDGET_OUT_REASON_PREFIX_TH + label, "source_page": page})


func _finish() -> void:
	if _finished:
		return
	for opt: CaseOption in _data.options:
		if opt.tag == &"required" and REQUIRED_STAGES.has(opt.stage) and not _chosen.has(opt.id):
			_penalize(opt, _tuning.xp_penalty_missing_required)
	_finished = true


func _delay_text() -> String:
	if _delay_steps == 0:
		return ""
	var outs: Array[Dictionary] = _data.delay_outcomes
	if outs.is_empty():
		return DEFAULT_DELAY_TEXT_TH
	var text: String = str(outs[mini(_delay_steps, outs.size()) - 1].get("text_th", ""))
	return text if not text.is_empty() else DEFAULT_DELAY_TEXT_TH


func _find(option_id: String) -> CaseOption:
	for opt: CaseOption in _data.options:
		if opt.id == option_id:
			return opt
	return null
