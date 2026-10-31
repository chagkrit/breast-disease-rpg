class_name CaseOutcome
extends RefCounted
## Final score of a case. xp_delta may be negative (ProgressStore clamps total XP).

var diagnosis_correct: bool = false
var treatment_correct: bool = false
var delay_steps: int = 0
var stability: int = 0
var xp_delta: int = 0
var delay_text_th: String = ""
## Each entry: {text_th: String, source_page: int}.
var reasons: Array[Dictionary] = []
