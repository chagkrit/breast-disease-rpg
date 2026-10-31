"""Build public/models/patient.glb — adult woman in a hospital gown, seated on
the edge of the exam bed facing +Z (towards the player). See common.py for the
coordinate contract.

Modesty rule (binding): the gown covers the whole torso, shoulders and upper
arms; the chest is one smooth gown surface — no anatomical detail.

Nodes: Patient (root empty) -> Patient_Body (mesh), Cue_* empties.
Materials looked up by the scene: Gown, Skin, Hair.
Budget: <= 4,000 triangles.
"""

from __future__ import annotations

import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
from common import Builder, mat, srgb  # noqa: E402

# --- proportions (T-space, metres) -------------------------------------------
Z0 = C.SEAT_Z                       # torso centre line
SEAT = C.BED_TOP                    # buttocks rest on mattress top
HEAD_C = (0.0, 1.36, Z0 + 0.01)    # head centre
HEAD_R = (0.078, 0.102, 0.088)      # head half-sizes (x, y, z)
SHOULDER_Y = 1.185


def head_front_z(x: float, y: float, inset: float = 0.0) -> float:
    """z of the head ellipsoid's front surface at (x, y)."""
    rx, ry, rz = HEAD_R
    u = 1.0 - (x / rx) ** 2 - ((y - HEAD_C[1]) / ry) ** 2
    return HEAD_C[2] + rz * math.sqrt(max(u, 0.0)) - inset


def head_shape(p):
    """Unit-sphere deform: soft jaw that narrows towards the chin."""
    from mathutils import Vector
    if p.y < 0:
        t = -p.y
        return Vector((p.x * (1 - 0.30 * t * t), p.y, p.z * (1 - 0.12 * t * t)))
    return p


def head_front_z_shaped(x: float, y: float, inset: float = 0.0) -> float:
    return head_front_z(x, y, inset)


def build() -> int:
    C.reset_scene()
    gown = mat("Gown", srgb("#8db6d6"), rough=0.9)
    trim = mat("GownTrim", srgb("#5f8fb8"), rough=0.9)
    skin = mat("Skin", srgb("#e6b996"), rough=0.7)
    hair = mat("Hair", srgb("#3b2a22"), rough=0.8)
    eye = mat("Eye", srgb("#2a211d"), rough=0.4)
    lips = mat("Lips", srgb("#c5786f"), rough=0.6)
    blush = mat("Blush", srgb("#eaa596"), rough=0.7)
    shoe = mat("Slipper", srgb("#ece7de"), rough=0.85)

    b = Builder("Patient_Body")

    # ---- torso: one smooth gown loft (hips -> shoulders) ------------------
    # rings: (y, cz, rx, rz_front, rz_back)
    b.loft([
        (SEAT + 0.000, Z0, 0.150, 0.110, 0.115),
        (SEAT + 0.050, Z0, 0.168, 0.125, 0.125),
        (SEAT + 0.110, Z0, 0.160, 0.115, 0.115),
        (SEAT + 0.190, Z0, 0.136, 0.098, 0.095),   # waist
        (SEAT + 0.290, Z0, 0.146, 0.106, 0.098),
        (SEAT + 0.390, Z0, 0.160, 0.112, 0.100),   # chest: plain, loose gown
        (SEAT + 0.460, Z0, 0.170, 0.104, 0.098),
        (SHOULDER_Y - 0.025, Z0, 0.170, 0.088, 0.088),
        (SHOULDER_Y + 0.005, Z0, 0.140, 0.074, 0.074),
        (SHOULDER_Y + 0.030, Z0, 0.095, 0.062, 0.062),
        (SHOULDER_Y + 0.048, Z0, 0.052, 0.048, 0.050),
    ], gown, segs=18, smooth=True)
    # neckline band
    b.seg((0, SHOULDER_Y + 0.036, Z0), (0, SHOULDER_Y + 0.052, Z0), 0.062, 0.050, trim,
          segs=18, caps=False)

    # ---- neck + head -------------------------------------------------------
    b.seg((0, SHOULDER_Y + 0.02, Z0), (0, HEAD_C[1] - 0.06, Z0 + 0.005), 0.038, 0.036, skin,
          segs=10, caps=False)
    b.sphere(HEAD_C, HEAD_R, skin, segs=(18, 12), deform=head_shape)
    # ears
    for sx in (-1, 1):
        b.sphere((sx * 0.077, HEAD_C[1] - 0.005, HEAD_C[2] - 0.005), (0.011, 0.02, 0.015), skin,
                 segs=(8, 5))

    # face features (soft, simple)
    eye_y = HEAD_C[1] + 0.005
    for sx in (-1, 1):
        ex = sx * 0.029
        b.sphere((ex, eye_y, head_front_z(ex, eye_y, 0.004)), (0.0085, 0.011, 0.005), eye,
                 segs=(8, 6))
        # brow: short gentle arc
        by = eye_y + 0.026
        pts = [(sx * 0.017, by + 0.0005), (sx * 0.030, by + 0.0025), (sx * 0.042, by - 0.0015)]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            b.seg((x0, y0, head_front_z(x0, y0, -0.001)), (x1, y1, head_front_z(x1, y1, -0.001)),
                  0.0019, 0.0019, hair, segs=5, caps=True)
        # cheeks
        cx, cy = sx * 0.045, HEAD_C[1] - 0.03
        b.sphere((cx, cy, head_front_z(cx, cy, 0.006)), (0.011, 0.0075, 0.004), blush, segs=(8, 5))
    # nose
    ny = HEAD_C[1] - 0.020
    b.sphere((0, ny, head_front_z(0, ny, 0.002)), (0.0075, 0.010, 0.007), skin, segs=(8, 6))
    # mouth: small closed smile
    my = HEAD_C[1] - 0.048
    smile = [(-0.017, my + 0.004), (-0.008, my - 0.0005), (0.0, my - 0.0015),
             (0.008, my - 0.0005), (0.017, my + 0.004)]
    for (x0, y0), (x1, y1) in zip(smile, smile[1:]):
        b.seg((x0, y0, head_front_z(x0, y0, 0.0)), (x1, y1, head_front_z(x1, y1, 0.0)),
              0.0028, 0.0028, lips, segs=5, caps=True)

    # ---- hair: cap with face opening + shoulder-length bob + side fringe ---
    def face_hole(p) -> bool:
        # p is on the unit sphere (T-space): remove the face area below the hairline
        if p.z > 0.25 and p.y < 0.42 and abs(p.x) < 0.80:
            return True
        return p.y < -0.25   # open underneath (hidden by bob/neck)
    hc = (HEAD_C[0], HEAD_C[1] + 0.006, HEAD_C[2] - 0.004)
    b.sphere(hc, (HEAD_R[0] + 0.008, HEAD_R[1] + 0.008, HEAD_R[2] + 0.008), hair,
             segs=(18, 12), cut=face_hole)
    # back/sides volume down to the jaw line
    b.sphere((0, HEAD_C[1] - 0.04, HEAD_C[2] - 0.035), (0.092, 0.085, 0.072), hair, segs=(14, 8),
             cut=lambda p: p.z > 0.55)
    # side-swept fringe
    b.sphere((0.018, HEAD_C[1] + 0.066, head_front_z(0.018, HEAD_C[1] + 0.066) - 0.016),
             (0.062, 0.018, 0.026), hair, segs=(12, 6), rot3=C.rot_t((0, 0, 1), -14))

    # ---- arms: gown sleeves cover shoulders and upper arms ---------------
    for sx in (-1, 1):
        sh = (sx * 0.152, SHOULDER_Y - 0.048, Z0)
        sleeve_end = (sx * 0.205, 0.985, Z0 + 0.025)
        elbow = (sx * 0.212, 0.915, Z0 + 0.06)
        wrist = (sx * 0.135, 0.83, Z0 + 0.235)
        b.seg(sh, sleeve_end, 0.052, 0.053, gown, segs=10, caps=False, round0=True,
              round_segs=(10, 6))
        b.seg(sleeve_end, (sleeve_end[0] + sx * 0.002, sleeve_end[1] - 0.012, sleeve_end[2]),
              0.058, 0.058, trim, segs=10, caps=True)
        b.seg(sleeve_end, elbow, 0.042, 0.038, skin, segs=8, caps=False, round1=True,
              round_segs=(8, 5))
        b.seg(elbow, wrist, 0.036, 0.027, skin, segs=8, caps=False)
        # hand resting on the thigh: palm + mitten fingers + thumb
        hand_c = (sx * 0.118, 0.818, Z0 + 0.285)
        b.sphere(hand_c, (0.034, 0.016, 0.05), skin, segs=(10, 6), rot3=C.rot_t((0, 1, 0), sx * 12))
        b.sphere((sx * 0.105, 0.822, Z0 + 0.255), (0.012, 0.012, 0.028), skin, segs=(6, 4),
                 rot3=C.rot_t((0, 1, 0), sx * 35))

    # ---- lap: gown over thighs, hem at the knee ---------------------------
    for sx in (-1, 1):
        hip = (sx * 0.083, SEAT + 0.085, Z0 + 0.0)
        knee = (sx * 0.095, SEAT + 0.075, Z0 + 0.39)
        b.seg(hip, knee, 0.085, 0.072, gown, segs=12, caps=False)
        b.seg(knee, (knee[0], knee[1] - 0.006, knee[2] + 0.028), 0.073, 0.079, gown, segs=12,
              caps=True)
        # lower legs hang over the bed edge, feet on the step
        k2 = (sx * 0.095, SEAT + 0.065, Z0 + 0.415)
        ankle = (sx * 0.1, 0.30, Z0 + 0.46)
        b.seg(k2, ankle, 0.050, 0.036, skin, segs=8, caps=False, round0=True, round_segs=(8, 5))
        b.sphere((sx * 0.1, 0.262, Z0 + 0.5), (0.042, 0.032, 0.085), shoe, segs=(10, 6))
    # gown drapes over the whole lap (reads as a gown, not shorts)
    b.sphere((0, SEAT + 0.085, Z0 + 0.17), (0.172, 0.068, 0.235), gown, segs=(14, 8))
    # fabric between the thighs so the lap reads as one gown, not trousers
    b.seg((0, SEAT + 0.105, Z0 + 0.0), (0, SEAT + 0.09, Z0 + 0.37), 0.07, 0.06, gown, segs=10,
          caps=True, squash=1.4)

    root = C.empty("Patient", (0, 0, 0), size=0.2)
    body = b.to_object(parent=root)
    print(f"[patient] Patient_Body tris={b.tri_count()}")

    # ---- cue anchors (T-space) ---------------------------------------------
    chest_y = SEAT + 0.40
    front = Z0 + 0.112 + 0.006           # just proud of the gown surface
    cues = {
        "Cue_Talk": (0.0, HEAD_C[1], HEAD_C[2] + 0.22),
        "Cue_Inspect": (0.0, chest_y, front + 0.20),
        "Cue_Breast_L": (0.085, chest_y, front - 0.004),   # patient's left = +X
        "Cue_Breast_R": (-0.085, chest_y, front - 0.004),
        "Cue_Axilla_L": (0.152, SHOULDER_Y - 0.075, Z0 + 0.075),
        "Cue_Axilla_R": (-0.152, SHOULDER_Y - 0.075, Z0 + 0.075),
    }
    for name, p in cues.items():
        C.empty(name, p, parent=root, size=0.03)
    _ = body
    return b.tri_count()


if __name__ == "__main__":
    build()
    C.export_glb("patient.glb")
