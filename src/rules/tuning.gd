class_name Tuning
extends RefCounted
## Game-balance numbers (creator's choice, adjustable in assets/data/tuning.json).

const DEFAULT_PATH: String = "res://assets/data/tuning.json"
const FIELDS: Array[String] = [
	"xp_correct", "xp_penalty_not_indicated", "xp_penalty_missing_required",
	"xp_penalty_wrong_diagnosis", "xp_penalty_wrong_treatment",
	"stability_start", "stability_drop_per_delay", "xp_per_level",
]

var xp_correct: int = 100
var xp_penalty_not_indicated: int = 20
var xp_penalty_missing_required: int = 30
var xp_penalty_wrong_diagnosis: int = 40
var xp_penalty_wrong_treatment: int = 40
var stability_start: int = 100
var stability_drop_per_delay: int = 25
var xp_per_level: int = 300


## Missing file / bad JSON / missing or non-numeric field: keep the default and push_error.
static func load_file(path: String = DEFAULT_PATH) -> Tuning:
	var t := Tuning.new()
	if not FileAccess.file_exists(path):
		push_error("Tuning: file not found: %s" % path)
		return t
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(path))
	if not (parsed is Dictionary):
		push_error("Tuning: not a JSON object: %s" % path)
		return t
	var d: Dictionary = parsed as Dictionary
	for f: String in FIELDS:
		var v: Variant = d.get(f)
		if v is int or v is float:
			t.set(f, int(v))
		else:
			push_error("Tuning: field '%s' missing or not a number in %s" % [f, path])
	return t
