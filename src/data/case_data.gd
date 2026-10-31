class_name CaseData
extends RefCounted
## A validated case. Build it only through CaseLoader.

var id: String = ""
var title_th: String = ""
var vignette_th: String = ""
var action_budget: int = 0
var options: Array[CaseOption] = []
var correct_diagnosis_id: String = ""
var correct_treatment_id: String = ""
## Each entry: {text_th: String, source_page: int}, ordered by increasing delay.
var delay_outcomes: Array[Dictionary] = []
## Each entry: {text_th: String, source_page: int, quote_en: String}.
var summary_points: Array[Dictionary] = []
