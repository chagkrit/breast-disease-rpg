extends GdUnitTestSuite
## Every case file must pass CaseLoader: approved cases in assets/data/cases/ and
## unapproved drafts in docs/drafts/cases/ (Ruling 20: drafts are never loadable by the game).

const CASE_DIRS: Array[String] = ["res://assets/data/cases", "res://docs/drafts/cases"]
## Draft location first, then the approved location (the file moves there after owner approval).
const FIBROADENOMA_PATHS: Array[String] = [
	"res://docs/drafts/cases/fibroadenoma.json",
	"res://assets/data/cases/fibroadenoma.json",
]


## Every .json file in CASE_DIRS; a missing directory is skipped.
static func case_files() -> Array[String]:
	var out: Array[String] = []
	for dir: String in CASE_DIRS:
		if not DirAccess.dir_exists_absolute(dir):
			continue
		for f: String in DirAccess.get_files_at(dir):
			if f.get_extension().to_lower() == "json":
				out.append("%s/%s" % [dir, f])
	return out


func _assert_loads(path: String) -> void:
	var r := CaseLoader.load_file(path)
	assert_bool(r.ok) \
		.override_failure_message("%s failed to load:\n%s" % [path, "\n".join(r.errors)]) \
		.is_true()


func test_every_case_file_loads() -> void:
	for path: String in case_files():
		_assert_loads(path)


func test_fibroadenoma_case_loads() -> void:
	var found: String = ""
	for p: String in FIBROADENOMA_PATHS:
		if FileAccess.file_exists(p):
			found = p
			break
	assert_str(found) \
		.override_failure_message("fibroadenoma.json not found in %s" % [FIBROADENOMA_PATHS]) \
		.is_not_empty()
	if found.is_empty():
		return
	_assert_loads(found)
	var r := CaseLoader.load_file(found)
	if r.ok:
		assert_str(r.data.id).is_equal("fibroadenoma")
