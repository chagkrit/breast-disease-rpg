"""Build public/models/room.glb — a calm OPD exam room.

Nodes (scene looks these up): Room (root empty) -> Bed, Desk, LightBox,
Curtain (meshes), Room_Shell (floor/walls/ceiling/trim), Camera_POV (empty).
Same space as patient.glb (see common.py): bed centred at x = 0 under the
patient, its long side facing +Z (the player).

Camera_POV: player's eye at (0, 1.5, 1.8). Its rotation makes its local -Z
(three.js) look at the intended target (0, 1.15, 0) — the patient's chest —
with +Y up. The target and FOV are also stored as glTF extras on the node
(``target``, ``vfov_deg``).

The LightBox is a BLANK wall-mounted film viewer: frame + plain pale panel,
no medical image of any kind.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
from common import Builder, mat, srgb  # noqa: E402

ROOM_X = (-2.4, 2.4)
ROOM_Z = (-1.05, 3.0)     # back wall behind the bed .. behind the player
ROOM_H = 2.8
BED_FRONT_Z = 0.03        # front (patient-side) edge of the mattress
BED_BACK_Z = -0.62


def build() -> int:
    C.reset_scene()
    wall = mat("Wall", srgb("#e9ece4"), rough=0.95)
    wall_lo = mat("WallLower", srgb("#cfdcd6"), rough=0.95)
    floor = mat("Floor", srgb("#b9c3c6"), rough=0.9)
    ceiling = mat("Ceiling", srgb("#f3f3ef"), rough=0.95)
    trim = mat("Trim", srgb("#9aaab0"), rough=0.8)
    vinyl = mat("BedVinyl", srgb("#5e9c9a"), rough=0.6)
    paper = mat("BedPaper", srgb("#f5f3ee"), rough=0.95)
    frame = mat("Frame", srgb("#c4c9cc"), rough=0.4, metal=0.5)
    dark = mat("DarkGrey", srgb("#4b5358"), rough=0.6)
    wood = mat("DeskTop", srgb("#c9ad8a"), rough=0.7)
    desk_body = mat("DeskBody", srgb("#e4e2dc"), rough=0.8)
    screen = mat("MonitorScreen", srgb("#2c3338"), rough=0.3)
    panel = mat("LightBoxPanel", srgb("#e4eaee"), rough=0.5, emission=0.12)
    curtain = mat("CurtainFabric", srgb("#9cc2cc"), rough=0.95)
    chair = mat("Chair", srgb("#5a7d8c"), rough=0.7)

    root = C.empty("Room", (0, 0, 0), size=0.3)
    x0, x1 = ROOM_X
    z0, z1 = ROOM_Z
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    w, dpt = x1 - x0, z1 - z0

    # ---- shell: floor, ceiling, walls with a lower wainscot band ----------
    sh = Builder("Room_Shell")
    t = 0.05
    sh.box((cx, -t / 2, cz), (w, t, dpt), floor)
    sh.box((cx, ROOM_H + t / 2, cz), (w, t, dpt), ceiling)
    for (x, sz) in ((x0 - t / 2, dpt), (x1 + t / 2, dpt)):
        sh.box((x, ROOM_H / 2, cz), (t, ROOM_H, sz), wall)
        sh.box((x + (0.012 if x < 0 else -0.012), 0.5, cz), (0.01, 1.0, sz), wall_lo)
    sh.box((cx, ROOM_H / 2, z0 - t / 2), (w, ROOM_H, t), wall)
    sh.box((cx, 0.5, z0 + 0.006), (w, 1.0, 0.01), wall_lo)
    sh.box((cx, ROOM_H / 2, z1 + t / 2), (w, ROOM_H, t), wall)
    # dado rail + skirting on the back wall and side walls
    sh.box((cx, 1.0, z0 + 0.015), (w, 0.03, 0.03), trim)
    sh.box((cx, 0.05, z0 + 0.012), (w, 0.1, 0.024), trim)
    for x in (x0 + 0.015, x1 - 0.015):
        sh.box((x, 1.0, cz), (0.03, 0.03, dpt), trim)
        sh.box((x, 0.05, cz), (0.024, 0.1, dpt), trim)
    # ceiling light panel
    sh.box((0, ROOM_H - 0.01, 0.6), (1.2, 0.02, 0.6), panel)
    sh.to_object(parent=root)

    # ---- exam bed (long side faces the player) ----------------------------
    bed = Builder("Bed")
    top = C.BED_TOP
    bz = (BED_FRONT_Z + BED_BACK_Z) / 2
    bdepth = BED_FRONT_Z - BED_BACK_Z
    blen = 1.9
    bed.box((0, top - 0.06, bz), (blen, 0.12, bdepth), vinyl, bevel=0.03)
    bed.box((0.15, top + 0.002, bz), (0.95, 0.006, bdepth - 0.04), paper)   # paper sheet
    # raised head section on the patient's right (-X) end
    bed.box((-0.82, top + 0.14, bz), (0.26, 0.10, bdepth - 0.02), vinyl, bevel=0.03,
            rot3=C.rot_t((0, 0, 1), -28))
    bed.box((0, top - 0.17, bz), (blen - 0.1, 0.1, bdepth - 0.1), frame)
    for x in (-0.85, 0.85):
        for z in (BED_BACK_Z + 0.06, BED_FRONT_Z - 0.06):
            bed.box((x, (top - 0.22) / 2, z), (0.05, top - 0.22, 0.05), frame)
    bed.box((0, 0.15, bz), (blen - 0.1, 0.03, 0.05), frame)               # stretcher bar
    # two-step stool in front of the bed (patient's feet rest on it)
    bed.box((0, 0.205, 0.38), (0.55, 0.03, 0.3), dark, bevel=0.01)
    bed.box((0, 0.1, 0.38), (0.5, 0.2, 0.26), frame)
    bed.to_object(parent=root)

    # ---- desk (back-left corner, facing the player) ------------------------
    desk = Builder("Desk")
    dx, dz = -1.6, z0 + 0.36
    desk.box((dx, 0.75, dz), (1.2, 0.04, 0.66), wood, bevel=0.01)
    desk.box((dx + 0.38, 0.37, dz), (0.4, 0.73, 0.6), desk_body)          # drawer unit
    for i in range(3):
        desk.box((dx + 0.38, 0.6 - i * 0.22, dz + 0.302), (0.34, 0.17, 0.01), trim)
    desk.box((dx - 0.57, 0.37, dz), (0.04, 0.73, 0.6), desk_body)          # side panel
    # monitor (blank dark screen) + keyboard
    desk.box((dx - 0.15, 1.04, dz - 0.12), (0.52, 0.32, 0.04), dark, bevel=0.008)
    desk.box((dx - 0.15, 1.04, dz - 0.096), (0.48, 0.28, 0.008), screen)
    desk.box((dx - 0.15, 0.83, dz - 0.14), (0.04, 0.14, 0.04), dark)
    desk.box((dx - 0.15, 0.775, dz - 0.14), (0.22, 0.015, 0.18), dark)
    desk.box((dx - 0.15, 0.78, dz + 0.12), (0.42, 0.02, 0.15), trim)
    # doctor's stool
    sx_, sz_ = dx - 0.1, dz + 0.62
    desk.box((sx_, 0.5, sz_), (0.42, 0.06, 0.42), chair, bevel=0.02)
    desk.seg((sx_, 0.47, sz_), (sx_, 0.08, sz_), 0.03, 0.03, frame, segs=8)
    desk.box((sx_, 0.04, sz_), (0.4, 0.04, 0.06), frame)
    desk.box((sx_, 0.04, sz_), (0.06, 0.04, 0.4), frame)
    desk.to_object(parent=root)

    # ---- light box (BLANK film viewer) on the back wall, camera-right ------
    lb = Builder("LightBox")
    lx, ly = 1.05, 1.62
    lb.box((lx, ly, z0 + 0.05), (0.92, 0.62, 0.08), frame, bevel=0.01)
    lb.box((lx, ly, z0 + 0.092), (0.82, 0.52, 0.01), panel)                 # plain panel
    lb.box((lx, ly - 0.36, z0 + 0.06), (0.92, 0.08, 0.1), dark, bevel=0.01)  # base/switch
    lb.to_object(parent=root)

    # ---- privacy curtain on a ceiling track, camera-right, half drawn ------
    cu = Builder("Curtain")
    tx = 1.55
    cu.box((tx, ROOM_H - 0.04, 0.4), (0.03, 0.03, 2.6), frame)              # track
    folds = 10
    za, zb = -0.95, 0.45
    top_pts, bot_pts = [], []
    for i in range(folds + 1):
        f = i / folds
        z = za + (zb - za) * f
        x = tx + 0.08 * math.sin(f * folds * math.pi)
        top_pts.append((x, ROOM_H - 0.06, z))
        bot_pts.append((x, 0.25, z))
    cu.quad_strip(top_pts, bot_pts, curtain, smooth=False)
    cu.to_object(parent=root)

    # ---- player eye ----------------------------------------------------------
    pov = C.empty("Camera_POV", C.CAMERA_POV, parent=root, size=0.15)
    # Intended target: the patient's chest at C.CAMERA_TARGET = (0, 1.15, 0).
    pov.rotation_mode = "QUATERNION"
    pov.rotation_quaternion = C.look_rotation_for_empty(C.CAMERA_POV, C.CAMERA_TARGET)
    pov["target"] = list(C.CAMERA_TARGET)
    pov["vfov_deg"] = C.CAMERA_VFOV_DEG

    tris = C.scene_tri_count()
    print(f"[room] tris={tris}")
    return tris


if __name__ == "__main__":
    build()
    C.export_glb("room.glb")
