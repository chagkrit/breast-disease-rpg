class_name Progress
extends RefCounted
## Player progress: total XP and how many times each case was finished.

var xp: int = 0
## case_id (String) -> number of times finished (int).
var completed: Dictionary = {}


## Level starts at 1 and rises by 1 every xp_per_level XP. xp_per_level < 1 is treated as 1.
func level(xp_per_level: int) -> int:
	return 1 + maxi(xp, 0) / maxi(xp_per_level, 1)
