"""Shared helpers for the Blender model scripts (Task 6, three.js build).

COORDINATE CONTRACT (read this before touching any build_*.py)
================================================================
All authoring in these scripts is done in **three.js / glTF space** ("T-space"):

* units are metres;
* +Y is up and the floor is at y = 0;
* the patient sits on the exam bed centred at x = 0 and faces +Z (towards the
  player); the bed is under her (mattress top at y = BED_TOP);
* the patient's LEFT is +X, which is the camera's RIGHT;
* the player's eye (empty ``Camera_POV`` in room.glb) is at about
  (0, 1.5, 1.8) and looks at the patient's chest at about (0, 1.15, 0).

room.glb and patient.glb share this space, so the scene task loads both with
no offset. hands_*.glb is authored in **camera-local** T-space: its root
``Hands`` is meant to be parented to the three.js camera (camera at origin,
looking down -Z, +Y up), so Hand_L sits at -X/-Y/-Z and Hand_R at +X/-Y/-Z.

Blender itself is Z-up. The glTF exporter (export_yup=True) maps Blender
(x, y, z) -> glTF (x, z, -y). The helper ``tb()`` does the inverse so a
T-space point (x, y, z) is created at Blender (x, -z, y). Rotations survive the
mapping unchanged (it is a proper rotation, det = +1).

Empties: an empty's Blender local +Y becomes its glTF local -Z and its local +Z
becomes glTF +Y. ``Camera_POV`` is therefore oriented in Blender with local +Y
pointing at the target and local +Z up, so that in three.js
``camera.position/quaternion = Camera_POV world position/quaternion`` works.

Materials: one flat colour per part (Principled BSDF base colour only, also
copied to the viewport/Workbench colour). No image textures, ever.
"""

from __future__ import annotations

import math
import os
from typing import Callable, Iterable, Sequence

import bmesh
import bpy
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
MODELS_DIR = os.path.join(ROOT, "public", "models")
EVIDENCE_DIR = os.path.join(ROOT, "production", "qa", "evidence", "models")

# Shared layout numbers (T-space, metres) used by room + patient.
BED_TOP = 0.66            # mattress top surface
SEAT_Z = -0.15            # patient's torso centre line (z)
CAMERA_POV = (0.0, 1.5, 1.8)
CAMERA_TARGET = (0.0, 1.15, 0.0)   # patient's chest; Camera_POV looks here
CAMERA_VFOV_DEG = 55.0

Vec3 = Sequence[float]


def tb(v: Vec3) -> Vector:
    """T-space (three.js, Y-up) -> Blender (Z-up) coordinates."""
    return Vector((v[0], -v[2], v[1]))


def rot_t(axis_t: Vec3, angle_deg: float) -> Matrix:
    """3x3 rotation about a T-space axis, expressed in Blender space."""
    return Matrix.Rotation(math.radians(angle_deg), 3, tb(axis_t).normalized())


# --------------------------------------------------------------------------
# Scene / materials
# --------------------------------------------------------------------------

def reset_scene() -> None:
    """Empty factory scene (no default cube/camera/light, no name clashes)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


_MATS: dict[str, bpy.types.Material] = {}


def mat(name: str, rgb: Vec3, rough: float = 0.75, metal: float = 0.0,
        emission: float = 0.0) -> bpy.types.Material:
    """Get/create a flat-colour material (no textures)."""
    m = bpy.data.materials.get(name)
    if m is None:
        m = bpy.data.materials.new(name)
    rgba = (rgb[0], rgb[1], rgb[2], 1.0)
    m.diffuse_color = rgba            # Workbench / viewport colour
    m.roughness = rough
    m.metallic = metal
    nt = m.node_tree
    bsdf = next((n for n in nt.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if emission > 0:
        bsdf.inputs["Emission Color"].default_value = rgba
        bsdf.inputs["Emission Strength"].default_value = emission
    return m


def srgb(hex_str: str) -> tuple[float, float, float]:
    """'#rrggbb' (sRGB) -> linear RGB, as Blender/glTF base colours are linear."""
    h = hex_str.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2])


# --------------------------------------------------------------------------
# Mesh builder: accumulates many primitives into ONE mesh with material slots
# --------------------------------------------------------------------------

class Builder:
    """Collects primitives (authored in T-space) into a single mesh object.

    Every primitive is baked into vertex positions, so the resulting object has
    an identity transform ("transforms applied").
    """

    def __init__(self, name: str):
        self.name = name
        self.verts: list[tuple[float, float, float]] = []
        self.faces: list[tuple[int, ...]] = []
        self.face_mat: list[int] = []
        self.face_smooth: list[bool] = []
        self.mats: list[bpy.types.Material] = []

    # -- internals ---------------------------------------------------------
    def _mat_index(self, m: bpy.types.Material) -> int:
        if m not in self.mats:
            self.mats.append(m)
        return self.mats.index(m)

    def _take(self, bm: bmesh.types.BMesh, m: bpy.types.Material, smooth: bool,
              xform: Matrix | None = None) -> None:
        """Append a temp bmesh (Blender coords) to the accumulated mesh."""
        if xform is not None:
            bmesh.ops.transform(bm, matrix=xform, verts=bm.verts)
        bm.verts.index_update()
        base = len(self.verts)
        self.verts.extend(tuple(v.co) for v in bm.verts)
        mi = self._mat_index(m)
        for f in bm.faces:
            self.faces.append(tuple(base + v.index for v in f.verts))
            self.face_mat.append(mi)
            self.face_smooth.append(smooth)
        bm.free()

    @staticmethod
    def _place(center_t: Vec3, rot3: Matrix | None, scale_b: Vec3) -> Matrix:
        s = Matrix.Diagonal((scale_b[0], scale_b[1], scale_b[2], 1.0))
        r = (rot3 or Matrix.Identity(3)).to_4x4()
        return Matrix.Translation(tb(center_t)) @ r @ s

    # -- primitives --------------------------------------------------------
    def sphere(self, center_t: Vec3, radii_t: Vec3, m, segs: tuple[int, int] = (12, 8),
               smooth: bool = True, rot3: Matrix | None = None,
               cut: Callable[[Vector], bool] | None = None,
               deform: Callable[[Vector], Vector] | None = None) -> None:
        """Ellipsoid. radii_t = (rx, ry, rz) in T-space. ``cut(p_t)`` receives the
        face centre on the unit sphere in T-space and deletes the face if True.
        ``deform(p_t) -> p_t`` reshapes the unit sphere (e.g. a narrower chin)."""
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=segs[0], v_segments=segs[1], radius=1.0)
        if deform is not None:
            for v in bm.verts:
                q = deform(Vector((v.co.x, v.co.z, -v.co.y)))
                v.co = Vector((q.x, -q.z, q.y))
        if cut is not None:
            dead = []
            for f in bm.faces:
                c = f.calc_center_median()
                if cut(Vector((c.x, c.z, -c.y))):
                    dead.append(f)
            bmesh.ops.delete(bm, geom=dead, context="FACES")
        # Blender scale order: (x, y=-z_t, z=y_t)
        self._take(bm, m, smooth, self._place(center_t, rot3, (radii_t[0], radii_t[2], radii_t[1])))

    def seg(self, p0_t: Vec3, p1_t: Vec3, r0: float, r1: float, m, segs: int = 10,
            smooth: bool = True, caps: bool = True, round0: bool = False,
            round1: bool = False, squash: float = 1.0, round_segs: tuple[int, int] | None = None,
            twist_up_t: Vec3 = (0.0, 1.0, 0.0)) -> None:
        """Tapered cylinder from p0 to p1 (T-space). ``squash`` scales the cross
        section along the side axis (1 = round). round0/round1 add sphere caps."""
        a, b = tb(p0_t), tb(p1_t)
        d = b - a
        length = d.length
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=segs,
                              radius1=r0, radius2=r1, depth=length)
        # cone is centred on origin along +Z (radius1 at -Z end)
        up_hint = tb(twist_up_t)
        z = d.normalized()
        x = up_hint.cross(z)
        if x.length < 1e-6:
            x = Vector((1, 0, 0)).cross(z)
        x.normalize()
        y = z.cross(x)
        r = Matrix((x, y, z)).transposed()
        xf = Matrix.Translation((a + b) / 2) @ r.to_4x4() @ Matrix.Diagonal((squash, 1, 1, 1))
        self._take(bm, m, smooth, xf)
        rs = round_segs or (segs, max(4, segs // 2 + 1))
        if round0:
            self.sphere(p0_t, (r0, r0, r0), m, rs, smooth)
        if round1:
            self.sphere(p1_t, (r1, r1, r1), m, rs, smooth)

    def box(self, center_t: Vec3, size_t: Vec3, m, bevel: float = 0.0,
            smooth: bool = False, rot3: Matrix | None = None) -> None:
        """Axis-aligned (optionally rotated) box; size_t = (sx, sy, sz) T-space."""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        sx, sy, sz = size_t
        bmesh.ops.scale(bm, vec=Vector((sx, sz, sy)), verts=bm.verts)
        if bevel > 0:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1,
                            affect="EDGES", profile=0.5, clamp_overlap=True)
        self._take(bm, m, smooth, self._place(center_t, rot3, (1, 1, 1)))

    def loft(self, rings_t: Iterable[tuple[float, float, float, float, float]], m,
             segs: int = 16, smooth: bool = True, cap_bottom: bool = True,
             cap_top: bool = True, x0: float = 0.0) -> None:
        """Vertical loft through elliptical rings (y, cz, rx, rz_front, rz_back)
        centred on x = x0. Front (+Z) and back depths may differ."""
        rings = list(rings_t)
        bm = bmesh.new()
        loops = []
        for (y, cz, rx, rzf, rzb) in rings:
            ring = []
            for i in range(segs):
                a = 2 * math.pi * i / segs
                cx, sz = math.sin(a), math.cos(a)
                rz = rzf if sz >= 0 else rzb
                p = tb((x0 + rx * cx, y, cz + rz * sz))
                ring.append(bm.verts.new(p))
            loops.append(ring)
        for r0, r1 in zip(loops, loops[1:]):
            for i in range(segs):
                j = (i + 1) % segs
                bm.faces.new((r0[i], r0[j], r1[j], r1[i]))
        if cap_bottom:
            bm.faces.new(list(reversed(loops[0])))
        if cap_top:
            bm.faces.new(loops[-1])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        self._take(bm, m, smooth)

    def quad_strip(self, pts_top_t: Sequence[Vec3], pts_bot_t: Sequence[Vec3], m,
                   smooth: bool = True, double_sided: bool = True,
                   thickness: float = 0.01) -> None:
        """A ribbon between two polylines (used for the curtain). With
        double_sided a second, flipped copy offset by ``thickness`` along X
        gives a visible back face without relying on DoubleSide materials."""
        bm = bmesh.new()
        top = [bm.verts.new(tb(p)) for p in pts_top_t]
        bot = [bm.verts.new(tb(p)) for p in pts_bot_t]
        for i in range(len(top) - 1):
            bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
        if double_sided:
            # second, slightly offset copy with flipped winding
            off = [bm.verts.new(v.co + Vector((thickness, 0, 0))) for v in top + bot]
            n = len(top)
            for i in range(n - 1):
                bm.faces.new((off[i], off[i + 1], off[n + i + 1], off[n + i]))
        self._take(bm, m, smooth)

    # -- output ------------------------------------------------------------
    def tri_count(self) -> int:
        return sum(len(f) - 2 for f in self.faces)

    def to_object(self, parent: bpy.types.Object | None = None) -> bpy.types.Object:
        me = bpy.data.meshes.new(self.name)
        me.from_pydata(self.verts, [], self.faces)
        me.update()
        for m in self.mats:
            me.materials.append(m)
        me.polygons.foreach_set("material_index", self.face_mat)
        me.polygons.foreach_set("use_smooth", self.face_smooth)
        # merge coincident verts only inside smooth parts would complicate; keep as is
        obj = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(obj)
        if parent is not None:
            obj.parent = parent
        return obj


def empty(name: str, loc_t: Vec3 = (0, 0, 0), parent: bpy.types.Object | None = None,
          size: float = 0.05) -> bpy.types.Object:
    """Create a plain-axes empty at a T-space location (world)."""
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = "PLAIN_AXES"
    e.empty_display_size = size
    bpy.context.scene.collection.objects.link(e)
    e.location = tb(loc_t)
    if parent is not None:
        e.parent = parent
        e.matrix_parent_inverse = parent.matrix_world.inverted()
    return e


def look_rotation_for_empty(pos_t: Vec3, target_t: Vec3) -> Quaternion:
    """Blender rotation for an empty so that its local +Y points at the target
    and local +Z is up -> after glTF export: local -Z at target, +Y up."""
    d = tb(target_t) - tb(pos_t)
    return d.to_track_quat("Y", "Z")


def scene_tri_count() -> int:
    total = 0
    for o in bpy.context.scene.objects:
        if o.type == "MESH":
            total += sum(len(p.vertices) - 2 for p in o.data.polygons)
    return total


def export_glb(filename: str) -> str:
    """Export the whole scene to public/models/<filename> (GLB, Y-up, no textures)."""
    os.makedirs(MODELS_DIR, exist_ok=True)
    path = os.path.join(MODELS_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=False,
        export_normals=True,
        export_tangents=False,
        export_materials="EXPORT",
        export_extras=True,
        export_cameras=False,
        export_lights=False,
        export_animations=False,
        export_skins=False,
        export_morph=False,
    )
    size = os.path.getsize(path)
    print(f"[export] {filename}: {scene_tri_count()} tris, {size} bytes")
    return path
