class_name ProgressStore
extends RefCounted
## Saves/loads Progress with ConfigFile. On the web build user:// is browser storage (IndexedDB).
## XP is only written when a case ends (the game flow calls apply_outcome then save).

const SECTION: String = "progress"

var _path: String


func _init(path: String = "user://progress.cfg") -> void:
	_path = path


## Missing/corrupt file or bad values -> fresh or sanitised Progress; never crashes.
func load() -> Progress:
	var p := Progress.new()
	var cfg := ConfigFile.new()
	if cfg.load(_path) != OK:
		return p
	var xp_v: Variant = cfg.get_value(SECTION, "xp", 0)
	if xp_v is int:
		p.xp = maxi(xp_v as int, 0)
	var comp_v: Variant = cfg.get_value(SECTION, "completed", {})
	if comp_v is Dictionary:
		var src: Dictionary = comp_v as Dictionary
		for k: Variant in src:
			var n: Variant = src[k]
			if k is String and (n is int or n is float) and int(n) > 0:
				p.completed[k] = int(n)
	return p


func save(p: Progress) -> void:
	var cfg := ConfigFile.new()
	cfg.set_value(SECTION, "xp", p.xp)
	cfg.set_value(SECTION, "completed", p.completed)
	var err: Error = cfg.save(_path)
	if err != OK:
		push_error("ProgressStore: could not save %s (error %d)" % [_path, err])


## Call once when a case ends. xp_delta may be negative; total XP never goes below 0.
func apply_outcome(p: Progress, case_id: String, xp_delta: int) -> void:
	p.xp = maxi(p.xp + xp_delta, 0)
	p.completed[case_id] = int(p.completed.get(case_id, 0)) + 1
