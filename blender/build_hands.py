"""Build public/models/hands_male.glb and hands_female.glb — first-person white
coat sleeves + simple stylised hands.

Authored in CAMERA-LOCAL three.js space (see common.py): the root ``Hands`` is
parented to the three.js camera at the origin looking down -Z (+Y up). Hand_L
sits lower-left, Hand_R lower-right, palms slightly down/forward, so that with
a 55 deg vertical FOV the fingers show just above a menu bar covering the
bottom ~19% of the screen (at 16:10). Both files have identical node names;
male vs female differ only visually (hand size, sleeve/cuff detail, a small
watch vs a thin bracelet). Budget: <= 1,500 triangles per file.
"""

from __future__ import annotations

import os
import sys

from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402
from common import Builder, mat, srgb  # noqa: E402

VARIANTS = {
    "male": dict(
        file="hands_male.glb", scale=1.0, skin="#d6a37f", sleeve_r=(0.066, 0.060),
        cuff_r=0.064, shirt_cuff="#a9c4e0", accessory="watch",
    ),
    "female": dict(
        file="hands_female.glb", scale=0.86, skin="#ebc3a3", sleeve_r=(0.058, 0.052),
        cuff_r=0.057, shirt_cuff=None, accessory="bracelet",
    ),
}


def V(*a: float) -> Vector:
    return Vector(a)


def frame_rot(s: Vector, u: Vector, f: Vector) -> Matrix:
    """Blender rotation taking a sphere's local T-axes (x, y, z) to (s, u, f)."""
    return Matrix((C.tb(s), C.tb(-f), C.tb(u))).transposed()


def add_arm(b: Builder, sx: int, cfg: dict, mats: dict) -> None:
    k = cfg["scale"]
    elbow = V(sx * 0.39, -0.32, 0.0)
    wrist = V(sx * 0.245, -0.118, -0.42)
    d = (wrist - elbow).normalized()

    # hand frame: forward f (slightly inward + down), back-of-hand normal u, side s
    f = V(-sx * 0.22, -0.16, -1.0).normalized()
    u0 = V(sx * 0.30, 1.0, -0.12)
    s = u0.cross(f).normalized()
    u = f.cross(s).normalized()
    s = u.cross(f).normalized()
    s_in = s if s.x * sx < 0 else -s          # side towards the screen centre

    # --- white coat sleeve + cuff -----------------------------------------
    r0, r1 = cfg["sleeve_r"]
    b.seg(elbow - d * 0.2, wrist - d * 0.03, r0, r1, mats["coat"], segs=12, caps=False)
    b.seg(wrist - d * 0.065, wrist - d * 0.012, cfg["cuff_r"], cfg["cuff_r"], mats["cuff"],
          segs=12, caps=True)
    if cfg["shirt_cuff"]:
        b.seg(wrist - d * 0.02, wrist + d * 0.012, 0.045, 0.044, mats["shirt"], segs=10, caps=True)
    else:
        # female coat: narrow turned-back cuff edge
        b.seg(wrist - d * 0.016, wrist - d * 0.004, cfg["cuff_r"] + 0.004, cfg["cuff_r"] + 0.004,
              mats["coat"], segs=12, caps=True)

    # --- wrist + hand ------------------------------------------------------
    palm = wrist + f * (0.05 * k) - u * 0.004
    b.seg(wrist - d * 0.01, palm - f * 0.02 * k, 0.029 * k, 0.033 * k, mats["skin"], segs=8,
          caps=False)
    b.sphere(palm, (0.041 * k, 0.017 * k, 0.047 * k), mats["skin"], segs=(10, 7),
             rot3=frame_rot(s, u, f))
    lengths = (0.060, 0.068, 0.064, 0.050)
    offsets = (0.027, 0.009, -0.009, -0.026)
    for ln, off in zip(lengths, offsets):
        base = palm + f * (0.036 * k) + s_in * (off * k)
        tip = base + f * (ln * k) - u * (0.014 * k) - s_in * (off * 0.15 * k)
        b.seg(base, tip, 0.0095 * k, 0.0082 * k, mats["skin"], segs=6, caps=False,
              round1=True, round_segs=(6, 4))
    t0 = palm + s_in * (0.033 * k) - f * (0.012 * k) - u * 0.004
    t1 = t0 + s_in * (0.018 * k) + f * (0.042 * k) - u * (0.012 * k)
    b.seg(t0, t1, 0.012 * k, 0.0095 * k, mats["skin"], segs=6, caps=False, round1=True,
          round_segs=(6, 4))

    # --- accessory -----------------------------------------------------------
    # accessories sit on the wrist segment (axis w), just past the cuff
    w = (palm - f * 0.02 * k - (wrist - d * 0.01)).normalized()
    if cfg["accessory"] == "watch" and sx < 0:
        c = wrist + w * 0.018
        b.seg(c - w * 0.007, c + w * 0.007, 0.0315, 0.0315, mats["strap"], segs=10, caps=True)
        face = c + u * 0.028
        b.seg(face - u * 0.004, face + u * 0.004, 0.0135, 0.0135, mats["metal"], segs=10,
              caps=True, twist_up_t=tuple(w))
        b.seg(face + u * 0.004, face + u * 0.0055, 0.0108, 0.0108, mats["dial"], segs=10,
              caps=True, twist_up_t=tuple(w))
    if cfg["accessory"] == "bracelet" and sx > 0:
        c = wrist + w * 0.016
        b.seg(c - w * 0.0025, c + w * 0.0025, 0.0275, 0.0275, mats["gold"], segs=12, caps=True)


def build(variant: str) -> str:
    cfg = VARIANTS[variant]
    C.reset_scene()
    mats = {
        "coat": mat("Coat", srgb("#f4f5f2"), rough=0.85),
        "cuff": mat("CoatCuff", srgb("#e3e6e4"), rough=0.85),
        "skin": mat("PlayerSkin", srgb(cfg["skin"]), rough=0.7),
        "shirt": mat("ShirtCuff", srgb(cfg["shirt_cuff"] or "#ffffff"), rough=0.8),
        "strap": mat("WatchStrap", srgb("#3a3532"), rough=0.6),
        "metal": mat("WatchCase", srgb("#b9bec4"), rough=0.35, metal=0.6),
        "dial": mat("WatchDial", srgb("#f2efe6"), rough=0.4),
        "gold": mat("Bracelet", srgb("#d8b25a"), rough=0.3, metal=0.7),
    }
    root = C.empty("Hands", (0, 0, 0), size=0.1)
    total = 0
    for name, sx in (("Hand_L", -1), ("Hand_R", 1)):
        b = Builder(name)
        add_arm(b, sx, cfg, mats)
        b.to_object(parent=root)
        total += b.tri_count()
    print(f"[hands:{variant}] tris={total}")
    return C.export_glb(cfg["file"])


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for v in (argv or list(VARIANTS)):
        build(v)
