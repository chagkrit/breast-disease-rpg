extends GdUnitTestSuite

var _path: String = ""


func before_test() -> void:
	_path = "user://test_progress_%d.cfg" % Time.get_ticks_usec()


func after_test() -> void:
	if FileAccess.file_exists(_path):
		DirAccess.remove_absolute(_path)


func _write_raw(text: String) -> void:
	var f: FileAccess = FileAccess.open(_path, FileAccess.WRITE)
	f.store_string(text)
	f.close()


func test_missing_file_gives_fresh_progress() -> void:
	var p: Progress = ProgressStore.new(_path).load()
	assert_int(p.xp).is_equal(0)
	assert_int(p.level(300)).is_equal(1)
	assert_dict(p.completed).is_empty()


func test_corrupt_file_gives_fresh_progress_without_error() -> void:
	_write_raw("\u0001\u0002 not a config [[[ = = {{{ garbage")
	var p: Progress = ProgressStore.new(_path).load()
	assert_int(p.xp).is_equal(0)
	assert_int(p.level(300)).is_equal(1)
	assert_dict(p.completed).is_empty()


func test_wrong_typed_or_negative_values_are_sanitised() -> void:
	_write_raw('[progress]\nxp=-50\ncompleted=[1, 2]\n')
	var p: Progress = ProgressStore.new(_path).load()
	assert_int(p.xp).is_equal(0)
	assert_dict(p.completed).is_empty()
	_write_raw('[progress]\nxp="lots"\ncompleted={"a": 2, "b": "x", "c": -3, "d": 1.0}\n')
	p = ProgressStore.new(_path).load()
	assert_int(p.xp).is_equal(0)
	assert_dict(p.completed).is_equal({"a": 2, "d": 1})


func test_apply_outcome_clamps_xp_at_zero() -> void:
	var store := ProgressStore.new(_path)
	var p := Progress.new()
	p.xp = 50
	store.apply_outcome(p, "c1", -200)
	assert_int(p.xp).is_equal(0)
	store.apply_outcome(p, "c1", 120)
	assert_int(p.xp).is_equal(120)
	assert_int(p.completed["c1"]).is_equal(2)


func test_save_then_load_roundtrip() -> void:
	var store := ProgressStore.new(_path)
	var p := Progress.new()
	store.apply_outcome(p, "case_a", 100)
	store.apply_outcome(p, "case_a", 40)
	store.apply_outcome(p, "case_b", 70)
	store.save(p)
	var q: Progress = ProgressStore.new(_path).load()
	assert_int(q.xp).is_equal(210)
	assert_dict(q.completed).is_equal({"case_a": 2, "case_b": 1})


func test_level_rises_at_xp_per_level() -> void:
	var p := Progress.new()
	p.xp = 299
	assert_int(p.level(300)).is_equal(1)
	p.xp = 300
	assert_int(p.level(300)).is_equal(2)
	p.xp = 650
	assert_int(p.level(300)).is_equal(3)


func test_level_guards_non_positive_xp_per_level() -> void:
	var p := Progress.new()
	p.xp = 5
	assert_int(p.level(0)).is_equal(6)
	assert_int(p.level(-10)).is_equal(6)
