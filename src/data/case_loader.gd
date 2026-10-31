class_name CaseLoader
extends RefCounted
## Loads and validates case JSON. Every medical fact needs source_page in
## PAGE_MIN..PAGE_MAX (Sabiston Ch.68). All errors are accumulated in one pass.

const PAGE_MIN: int = 819
const PAGE_MAX: int = 865
const STAGES: Array[StringName] = [&"history", &"exam", &"order", &"diagnosis", &"treatment"]
const TAGS: Array[StringName] = [&"required", &"acceptable", &"not_indicated"]
const TEAMMATES: Array[StringName] = [&"", &"radiologist", &"pathologist"]


class CaseLoadResult extends RefCounted:
	var ok: bool = false
	var errors: Array[String] = []
	var data: CaseData = null


static func load_file(path: String) -> CaseLoadResult:
	var result := CaseLoadResult.new()
	if not FileAccess.file_exists(path):
		result.errors.append("[%s] file not found" % path)
		return result
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not (parsed is Dictionary):
		result.errors.append("[%s] file is not a valid JSON object" % path)
		return result
	return load_dict(parsed as Dictionary)


static func load_dict(d: Dictionary) -> CaseLoadResult:
	var result := CaseLoadResult.new()
	var errors: Array[String] = result.errors
	var data := CaseData.new()
	var case_id: String = ""
	if d.get("id") is String and not (d["id"] as String).is_empty():
		case_id = d["id"] as String
	else:
		errors.append("[<no id>] id: missing or not a non-empty string")
	data.id = case_id
	var ctx: String = case_id if not case_id.is_empty() else "<no id>"

	data.title_th = _req_string(d, "title_th", ctx, errors)
	data.vignette_th = _req_string(d, "vignette_th", ctx, errors)
	if _is_whole_number(d.get("action_budget")) and int(d["action_budget"]) > 0:
		data.action_budget = int(d["action_budget"])
	else:
		errors.append("[%s] action_budget: must be a positive integer" % ctx)

	_load_options(d, data, ctx, errors)
	_check_correct_id(d, "correct_diagnosis_id", &"diagnosis", data, ctx, errors)
	_check_correct_id(d, "correct_treatment_id", &"treatment", data, ctx, errors)
	_load_pages(d, "delay_outcomes", ["text_th"], data.delay_outcomes, ctx, errors, true)
	_load_pages(d, "summary_points", ["text_th", "quote_en"], data.summary_points, ctx, errors, false)

	result.ok = errors.is_empty()
	result.data = data if result.ok else null
	return result


static func _load_options(d: Dictionary, data: CaseData, ctx: String, errors: Array[String]) -> void:
	var raw: Variant = d.get("options")
	if not (raw is Array) or (raw as Array).is_empty():
		errors.append("[%s] options: must be a non-empty array" % ctx)
		return
	var seen: Dictionary = {}
	var index: int = 0
	for item: Variant in raw as Array:
		var where: String = "[%s] options[%d]" % [ctx, index]
		index += 1
		if not (item is Dictionary):
			errors.append("%s: must be an object" % where)
			continue
		var o: Dictionary = item as Dictionary
		var opt := CaseOption.new()
		opt.id = _req_string(o, "id", where, errors)
		if not opt.id.is_empty():
			where = "[%s] options[%s]" % [ctx, opt.id]
			if seen.has(opt.id):
				errors.append("%s id: duplicate option id" % where)
			seen[opt.id] = true
		var stage := StringName(str(o.get("stage", "")))
		if not (o.get("stage") is String) or not STAGES.has(stage):
			errors.append("%s stage: unknown stage '%s' (allowed: %s)" % [where, str(o.get("stage")), STAGES])
		opt.stage = stage
		var tag := StringName(str(o.get("tag", "")))
		if not (o.get("tag") is String) or not TAGS.has(tag):
			errors.append("%s tag: unknown tag '%s' (allowed: %s)" % [where, str(o.get("tag")), TAGS])
		opt.tag = tag
		opt.label_th = _req_string(o, "label_th", where, errors)
		opt.result_th = _req_string(o, "result_th", where, errors)
		var mate := StringName(str(o.get("teammate", "")))
		if not (o.get("teammate", "") is String) or not TEAMMATES.has(mate):
			errors.append("%s teammate: unknown teammate '%s'" % [where, str(o.get("teammate"))])
		opt.teammate = mate
		opt.source_page = _check_page(o, where, errors)
		data.options.append(opt)


static func _check_correct_id(d: Dictionary, field: String, stage: StringName, data: CaseData, ctx: String, errors: Array[String]) -> void:
	var value: Variant = d.get(field)
	if not (value is String) or (value as String).is_empty():
		errors.append("[%s] %s: missing or not a string" % [ctx, field])
		return
	var id: String = value as String
	if field == "correct_diagnosis_id":
		data.correct_diagnosis_id = id
	else:
		data.correct_treatment_id = id
	for opt: CaseOption in data.options:
		if opt.id == id:
			if opt.stage != stage:
				errors.append("[%s] %s: option '%s' has stage '%s', expected '%s'" % [ctx, field, id, opt.stage, stage])
			return
	errors.append("[%s] %s: '%s' does not reference any option" % [ctx, field, id])


static func _load_pages(d: Dictionary, field: String, text_fields: Array[String], out: Array[Dictionary], ctx: String, errors: Array[String], allow_empty: bool) -> void:
	var raw: Variant = d.get(field)
	if allow_empty and not d.has(field):
		return
	if not (raw is Array):
		errors.append("[%s] %s: must be an array" % [ctx, field])
		return
	if (raw as Array).is_empty():
		if not allow_empty:
			errors.append("[%s] %s: must be a non-empty array" % [ctx, field])
		return
	var index: int = 0
	for item: Variant in raw as Array:
		var where: String = "[%s] %s[%d]" % [ctx, field, index]
		index += 1
		if not (item is Dictionary):
			errors.append("%s: must be an object" % where)
			continue
		var e: Dictionary = item as Dictionary
		var entry: Dictionary = {}
		for tf: String in text_fields:
			entry[tf] = _req_string(e, tf, where, errors)
		entry["source_page"] = _check_page(e, where, errors)
		out.append(entry)


## Returns the page as int, or 0 after recording an error.
static func _check_page(o: Dictionary, where: String, errors: Array[String]) -> int:
	if not o.has("source_page"):
		errors.append("%s source_page: missing" % where)
		return 0
	var v: Variant = o["source_page"]
	if not _is_whole_number(v):
		errors.append("%s source_page: must be an integer, got '%s'" % [where, str(v)])
		return 0
	var page: int = int(v)
	if page < PAGE_MIN or page > PAGE_MAX:
		errors.append("%s source_page: %d is outside %d..%d" % [where, page, PAGE_MIN, PAGE_MAX])
		return 0
	return page


static func _req_string(o: Dictionary, field: String, where: String, errors: Array[String]) -> String:
	var v: Variant = o.get(field)
	if v is String and not (v as String).is_empty():
		return v as String
	errors.append("%s %s: missing or not a non-empty string" % [where, field])
	return ""


## JSON numbers arrive as float; accept ints and integral floats, never strings/bools.
static func _is_whole_number(v: Variant) -> bool:
	if v is int:
		return true
	if v is float:
		return is_equal_approx(floorf(v as float), v as float)
	return false
