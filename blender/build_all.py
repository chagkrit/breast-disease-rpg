"""Build every GLB in public/models/.  Run:  blender -b -P blender/build_all.py

Each builder starts from an empty factory scene, so names never get .001
suffixes. See common.py for the coordinate contract.
"""

from __future__ import annotations

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
import build_hands  # noqa: E402
import build_patient  # noqa: E402
import build_room  # noqa: E402

build_room.build()
C.export_glb("room.glb")
build_patient.build()
C.export_glb("patient.glb")
for v in build_hands.VARIANTS:
    build_hands.build(v)
print("[build_all] done")
