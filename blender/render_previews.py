"""Render PNG previews of the exported GLBs into production/qa/evidence/models/.

Run after build_all.py:  blender -b -P blender/render_previews.py [-- only_name ...]
It re-imports the GLB files (what the game actually loads), so the previews
also check the export round-trip and the Camera_POV / hands contract:
  * the Blender camera copies Camera_POV (its local +Y forward/+Z up frame is
    the three.js camera frame) with a 55 deg vertical FOV at 1280x800;
  * the Hands root is given Camera_POV's world matrix, exactly like
    parenting it to the three.js camera;
  * POV previews darken the bottom 19% to simulate the in-game menu bar.
"""

from __future__ import annotations

import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common as C  # noqa: E402

W, H = 1280, 800
MENU_FRACTION = 0.19


def setup_render(engine: str = "BLENDER_EEVEE") -> None:
    sc = bpy.context.scene
    sc.render.engine = engine
    sc.render.resolution_x, sc.render.resolution_y = W, H
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    world = bpy.data.worlds.new("PreviewWorld")
    sc.world = world
    bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.55, 0.57, 0.6, 1.0)
    bg.inputs["Strength"].default_value = 0.65
    # key light (soft sun from upper front-right) + fill from the camera side
    sun = bpy.data.lights.new("Key", "SUN")
    sun.energy = 1.6
    sun.angle = math.radians(20)
    so = bpy.data.objects.new("Key", sun)
    sc.collection.objects.link(so)
    so.rotation_euler = (math.radians(50), 0, math.radians(25))
    fill = bpy.data.lights.new("Fill", "AREA")
    fill.energy = 80
    fill.size = 3.0
    fo = bpy.data.objects.new("Fill", fill)
    sc.collection.objects.link(fo)
    fo.location = C.tb((0.0, 2.3, 2.6))
    fo.rotation_euler = (C.tb((0, 1.2, 0)) - fo.location).to_track_quat("-Z", "Y").to_euler()


def import_glb(name: str) -> list[bpy.types.Object]:
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(C.MODELS_DIR, name))
    return [o for o in bpy.data.objects if o not in before]


def new_camera(vfov_deg: float) -> bpy.types.Object:
    cam = bpy.data.cameras.new("PreviewCam")
    cam.sensor_fit = "VERTICAL"
    cam.angle_y = math.radians(vfov_deg)
    cam.clip_start = 0.02
    ob = bpy.data.objects.new("PreviewCam", cam)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def aim(cam: bpy.types.Object, pos_t, target_t) -> None:
    cam.location = C.tb(pos_t)
    cam.rotation_euler = (C.tb(target_t) - C.tb(pos_t)).to_track_quat("-Z", "Y").to_euler()


def render(path: str, menu_band: bool = False) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    if menu_band:
        img = bpy.data.images.load(path)
        px = list(img.pixels)
        rows = int(H * MENU_FRACTION)
        for yy in range(rows):            # Blender rows start at the bottom
            base = yy * W * 4
            for xx in range(W):
                i = base + xx * 4
                px[i] *= 0.35
                px[i + 1] *= 0.38
                px[i + 2] *= 0.45
        # thin guide line at the top of the band
        base = rows * W * 4
        for xx in range(W):
            i = base + xx * 4
            px[i], px[i + 1], px[i + 2] = 0.9, 0.7, 0.2
        img.pixels = px
        img.filepath_raw = path
        img.file_format = "PNG"
        img.save()
    print(f"[render] {path}")


def pov_preview(hands_file: str, out_name: str) -> None:
    C.reset_scene()
    setup_render()
    import_glb("room.glb")
    import_glb("patient.glb")
    import_glb(hands_file)
    bpy.context.view_layer.update()
    pov = bpy.data.objects["Camera_POV"]
    hands = bpy.data.objects["Hands"]
    hands.matrix_world = pov.matrix_world.copy()
    cam = new_camera(C.CAMERA_VFOV_DEG)
    cam.matrix_world = pov.matrix_world @ Matrix.Rotation(math.radians(90), 4, "X")
    render(os.path.join(C.EVIDENCE_DIR, out_name), menu_band=True)


def patient_front() -> None:
    C.reset_scene()
    setup_render()
    import_glb("patient.glb")
    cam = new_camera(32)
    aim(cam, (0.25, 1.2, 1.6), (0.0, 1.0, -0.1))
    render(os.path.join(C.EVIDENCE_DIR, "preview_patient_front.png"))


def patient_face() -> None:
    C.reset_scene()
    setup_render()
    import_glb("patient.glb")
    cam = new_camera(18)
    aim(cam, (0.0, 1.42, 0.75), (0.0, 1.36, -0.14))
    render(os.path.join(C.EVIDENCE_DIR, "preview_patient_face.png"))


def hands_preview() -> None:
    """Male hands (top half) and female hands (bottom half), each seen from a
    little above/behind the player's eye, stacked into one 1280x800 PNG."""
    hh = H // 2
    halves = {}
    for f in ("hands_male.glb", "hands_female.glb"):
        C.reset_scene()
        setup_render()
        bpy.context.scene.render.resolution_y = hh
        import_glb(f)
        cam = new_camera(30)
        aim(cam, (0.0, 0.03, -0.1), (0.0, -0.13, -0.45))
        tmp = os.path.join(C.EVIDENCE_DIR, f"_tmp_{f}.png")
        render(tmp)
        img = bpy.data.images.load(tmp)
        halves[f] = list(img.pixels)
        bpy.data.images.remove(img)
        os.remove(tmp)
    # Blender image rows start at the bottom: female first, then male on top
    px = halves["hands_female.glb"] + halves["hands_male.glb"]
    for xx in range(W):                       # divider line
        for yy in (hh - 1, hh):
            j = (yy * W + xx) * 4
            px[j:j + 4] = [0.2, 0.2, 0.22, 1.0]
    out = bpy.data.images.new("hands", W, H, alpha=False)
    out.pixels = px
    out.filepath_raw = os.path.join(C.EVIDENCE_DIR, "preview_hands.png")
    out.file_format = "PNG"
    out.save()
    print("[render] preview_hands.png")


def room_overview() -> None:
    C.reset_scene()
    setup_render()
    import_glb("room.glb")
    import_glb("patient.glb")
    cam = new_camera(60)
    aim(cam, (1.6, 2.2, 2.6), (-0.1, 0.8, -0.2))
    render(os.path.join(C.EVIDENCE_DIR, "preview_room_overview.png"))


JOBS = {
    "pov_female": lambda: pov_preview("hands_female.glb", "preview_room_pov_female.png"),
    "pov_male": lambda: pov_preview("hands_male.glb", "preview_room_pov_male.png"),
    "patient": patient_front,
    "face": patient_face,
    "hands": hands_preview,
    "overview": room_overview,
}

if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for name in (argv or list(JOBS)):
        JOBS[name]()
