// First-person 3D OPD exam room (Task 7). three.js scene that later tasks overlay
// with the Thai HTML UI. Models come from Task 6 (public/models/*.glb); see the
// coordinate contract in blender/common.py: metres, y-up, floor y=0, patient at
// x=0 facing +Z, patient's left = +X = camera's right, Camera_POV empty = eye.
//
// Design notes
// - Framing is done in code (no GLB edits). The vertical FOV is 45° on landscape
//   and grows on narrow screens so the horizontal FOV never drops below
//   FRAMING.minHfovDeg. A view offset shifts the projection so the chest sits in
//   the middle of the area ABOVE the bottom menu band (FRAMING.bandFrac of the
//   height). Each hand hangs from a pivot at its fingertip; the pivot is placed
//   at a target NDC point of the visible area at a depth that depends on aspect.
// - Animation: one active tween at a time. A new playCue() CUTS OVER: the
//   running tween stops where it is, its promise resolves, and the new tween
//   starts from the current pose. Reaches take FRAMING.reachSec (<= 0.8 s). A
//   safety timer resolves every playCue even if requestAnimationFrame is paused
//   (hidden tab).
// - Rendering: idle breathing/sway is continuous, so a capped loop
//   (FRAMING.maxFps) is used instead of pure render-on-demand; the browser
//   pauses requestAnimationFrame in hidden tabs. devicePixelRatio <= 2.
// - Patient_Body is one merged mesh with no head bone, so "breathing" is a tiny
//   scale of the whole patient about the seat and the nod for 'talk' is a small
//   pitch of the whole patient about a hip-height pivot.
// - createExamRoom never throws: on missing WebGL or any GLB load failure it
//   console.warn()s a reason and resolves to null.
import {
  Box3,
  Color,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  type Material,
  Object3D,
  PerspectiveCamera,
  Quaternion,
  Raycaster,
  RingGeometry,
  CircleGeometry,
  Scene,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { SceneCue } from '../data/caseTypes';
import type { DoctorGender } from '../rules/profile';
import { BOTTOM_INSET_MAX_FRAC, widenFovForBottomInset } from './viewInset';
import { ORBIT, ORBIT_REST, clampOrbit, isOrbited, orbitPose, type OrbitState } from './orbit';
import { cueHand, cueTargetForSide, DEFAULT_SIDE, type HandName, type Side } from './sceneCues';

/** Public handle of the 3D exam room. Every method is a no-op after dispose(). */
export interface ExamRoom {
  /** Swap the first-person hands to the given doctor gender (models are preloaded). */
  setDoctorGender(g: DoctorGender): Promise<void>;
  /** Recolour the patient's Gown / Skin / Hair materials (CSS colour strings). */
  setPatientLook(look: { gownColor: string; hairColor: string; skinColor: string }): void;
  /**
   * Animate a cue. Palpation cues take a patient side (default 'R' = patient's
   * right, reached by the camera-left hand). Resolves when the motion ends, or
   * immediately when a later playCue() cuts over or the room is disposed.
   */
  playCue(cue: SceneCue, side?: Side): Promise<void>;
  /** Place a small ring marker on the surface at the cue's anchor ('none' and 'talk' = nothing). */
  showMarker(cue: SceneCue, side?: Side): void;
  /** Remove every marker. */
  clearMarkers(): void;
  /**
   * Width in px of a right-side UI panel (0 = none, bottom menu band instead). The patient
   * is centred in the free area to its left and the hands stay inside that area.
   */
  setViewInset(px: number): void;
  /**
   * Height in px of a bottom menu that hides the lower part of the canvas (phones). >0 widens the
   * vertical FOV (tan-space h/(h-px)) and centres the patient, hands included, in the area above it;
   * 0 = the default fixed band (FRAMING.bandFrac). Ignored while a right-side inset is active.
   */
  setBottomInset(px: number): void;
  /**
   * Orbit view (owner 2026-11-01): dragging the canvas swings the camera 360° around the patient
   * (wheel / pinch zooms). The doctor's hands hide while orbited; any playCue() returns to the doctor's view.
   * `listener` hears every change of the orbited state (true = away from the doctor's view).
   */
  onOrbitChange(listener: (orbited: boolean) => void): void;
  /** Animate back to the doctor's own view. */
  resetOrbit(): void;
  /** Stop rendering and free GPU resources. Safe to call more than once. */
  dispose(): void;
}

/** Framing / animation tuning (camera-space metres, NDC of the visible area, seconds). */
export const FRAMING = {
  /** Vertical FOV on landscape screens. */
  baseVfovDeg: 45,
  /** Narrow screens widen the vertical FOV so the horizontal FOV is at least this. */
  minHfovDeg: 34,
  /** Fraction of the viewport height covered by the bottom menu band. */
  bandFrac: 0.19,
  /** Hand fingertip rest position: NDC of the area above the band, and depth (m). */
  handLandscape: { x: 0.62, y: -0.86, depth: 0.55, scale: 1 },
  handPortrait: { x: 0.5, y: -0.86, depth: 0.85, scale: 1 },
  /** Aspect ratios at/above which landscape (and at/below which portrait) values apply. */
  landscapeAspect: 1.2,
  portraitAspect: 0.7,
  reachSec: 0.7,
  nodSec: 0.6,
  /** Hand travel cap for far targets (LightBox, Desk). */
  maxFarReach: 0.4,
  /** Palpation close-up: camera distance in front of the gown surface (m). */
  palpateDistance: 0.8,
  /** Palpation close-up: eye height and look-at height (world y, m); keeps eyes, chin and chest in view. */
  palpateEyeY: 1.3,
  palpateLookY: 1.2,
  /** Palpation hand pitch (deg): fingers tilt up so the finger pads face the chest. */
  palpatePitchDeg: 35,
  /** Fingertip offset below the marker centre during palpation (m). */
  palpateTipDrop: 0.024,
  /** Wide screens: the patient (head to feet) fills this fraction of the free area's half-height. */
  wideFillNdc: 0.9,
  wideMaxVfovDeg: 80,
  maxFps: 30,
  maxPixelRatio: 2,
} as const;

/** Options for createExamRoom (all optional). */
export interface ExamRoomOptions {
  /** URL prefix of the GLB files (default `${import.meta.env.BASE_URL}models/`). */
  modelBase?: string;
  /** Initial doctor gender (default 'male'). */
  gender?: DoctorGender;
}

type Pose = { pos: Vector3; quat: Quaternion };
interface HandRig {
  pivot: Group;
  /** Fingertip direction in camera space (+1 = points right). */
  pointX: number;
  rest: Vector3;
  reaching: boolean;
  /** Forward-most fingertip relative to the pivot (pivot-local, unrotated). */
  reachTip: Vector3;
  /** Per-hand clone of the long 'Coat' sleeve material; faded out while reaching. */
  coat: Material[];
}
interface Tween {
  start: number;
  dur: number;
  step: (t: number) => void;
  resolve: () => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * Mesh anchors aim at one part of the object (by material name): the Desk at
 * the top surface of its desktop (not the drawers/chair), the LightBox at its
 * blank panel.
 */
const ANCHOR_PART: Readonly<Record<string, { material: string; top: boolean }>> = {
  Desk: { material: 'DeskTop', top: true },
  LightBox: { material: 'LightBoxPanel', top: false },
};

const warn = (msg: string, err?: unknown): void => {
  console.warn(`[examRoom] ${msg}`, err ?? '');
};

const smooth = (t: number): number => t * t * (3 - 2 * t);

function lookPose(eye: Vector3, target: Vector3): Pose {
  const m = new Matrix4().lookAt(eye, target, new Vector3(0, 1, 0));
  return { pos: eye.clone(), quat: new Quaternion().setFromRotationMatrix(m) };
}

/**
 * Extreme skin vertex of a hand node, in the hand root's space: the inward-most
 * one (pointX = ±1, used as the rest pivot) or, with `forward`, the forward-most
 * one (min z = the tip of the longest finger, used for reaches).
 */
function fingertip(hand: Object3D, pointX: number, forward = false): Vector3 {
  hand.updateWorldMatrix(true, true);
  const rootInv = new Matrix4();
  let root: Object3D = hand;
  while (root.parent) root = root.parent;
  rootInv.copy(root.matrixWorld).invert();
  let best: Vector3 | null = null;
  const v = new Vector3();
  const scan = (onlySkin: boolean): void => {
    hand.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (onlySkin && !mats.some((m) => m.name === 'PlayerSkin')) return;
      const pos = (mesh.geometry as BufferGeometry).getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(rootInv);
        const better = forward ? !best || v.z < best.z : !best || v.x * pointX > best.x * pointX;
        if (better) best = v.clone();
      }
    });
  };
  scan(true);
  if (!best) scan(false);
  return best ?? new Vector3();
}

function disposeTree(root: Object3D): void {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const mats: Material[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) m.dispose();
  });
}

/**
 * Create the exam room on `canvas`. Resolves to null (with a console.warn
 * reason) when WebGL is unavailable or any GLB fails to load; never throws.
 */
export async function createExamRoom(
  canvas: HTMLCanvasElement,
  options: ExamRoomOptions = {},
): Promise<ExamRoom | null> {
  let renderer: WebGLRenderer | null = null;
  try {
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    } catch (err) {
      warn('WebGL is not available; the 3D scene is disabled.', err);
      return null;
    }
    const base = options.modelBase ?? `${import.meta.env.BASE_URL}models/`;
    const loader = new GLTFLoader();
    let models;
    try {
      models = await Promise.all(
        ['room', 'patient', 'hands_male', 'hands_female'].map((n) => loader.loadAsync(`${base}${n}.glb`)),
      );
    } catch (err) {
      warn('could not load the 3D models; the 3D scene is disabled.', err);
      renderer.dispose();
      return null;
    }
    const [room, patient, handsMale, handsFemale] = models as [
      (typeof models)[number],
      (typeof models)[number],
      (typeof models)[number],
      (typeof models)[number],
    ];
    return buildRoom(canvas, renderer, room.scene, patient.scene, {
      male: handsMale.scene,
      female: handsFemale.scene,
    }, options.gender ?? 'male');
  } catch (err) {
    warn('unexpected error while building the 3D scene; the 3D scene is disabled.', err);
    try {
      renderer?.dispose();
    } catch {
      /* ignore */
    }
    return null;
  }
}

function buildRoom(
  canvas: HTMLCanvasElement,
  renderer: WebGLRenderer,
  roomRoot: Object3D,
  patientRoot: Object3D,
  handRoots: Record<DoctorGender, Object3D>,
  initialGender: DoctorGender,
): ExamRoom {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, FRAMING.maxPixelRatio));

  const scene = new Scene();
  scene.background = new Color('#cfd8d4');
  scene.add(new HemisphereLight(0xffffff, 0x8a8f96, 2.2));
  const sun = new DirectionalLight(0xffffff, 1.1);
  sun.position.set(0.8, 3, 2.5);
  scene.add(sun);
  scene.add(roomRoot);

  // Patient hangs from a pivot at seat height so breathing / nodding stay subtle.
  const patientPivot = new Group();
  patientPivot.position.set(0, 0.66, -0.15);
  patientRoot.position.set(0, -0.66, 0.15);
  patientPivot.add(patientRoot);
  scene.add(patientPivot);
  scene.updateMatrixWorld(true);

  const camera = new PerspectiveCamera(FRAMING.baseVfovDeg, 1, 0.03, 30);
  scene.add(camera);
  const povNode = roomRoot.getObjectByName('Camera_POV');
  const restPose: Pose = povNode
    ? {
        pos: povNode.getWorldPosition(new Vector3()),
        quat: povNode.getWorldQuaternion(new Quaternion()),
      }
    : lookPose(new Vector3(0, 1.5, 1.8), new Vector3(0, 1.15, 0));
  camera.position.copy(restPose.pos);
  camera.quaternion.copy(restPose.quat);

  // ---- hands -------------------------------------------------------------
  const rigsByGender = {} as Record<DoctorGender, { root: Object3D; L: HandRig; R: HandRig }>;
  for (const g of ['male', 'female'] as const) {
    const src = handRoots[g];
    const handsNode = src.getObjectByName('Hands') ?? src;
    handsNode.removeFromParent();
    handsNode.position.set(0, 0, 0);
    handsNode.quaternion.identity();
    handsNode.updateMatrixWorld(true);
    const mk = (name: HandName, pointX: number): HandRig => {
      const hand = handsNode.getObjectByName(name);
      const pivot = new Group();
      pivot.name = `${name}_Pivot`;
      const reachTip = new Vector3();
      const coat: Material[] = [];
      if (hand) {
        const tip = fingertip(hand, pointX);
        reachTip.copy(fingertip(hand, pointX, true)).sub(tip);
        hand.removeFromParent();
        hand.position.sub(tip);
        pivot.add(hand);
        // The baked sleeve runs back to the camera; give each hand its own Coat
        // material so it can be faded out while that hand reaches.
        hand.traverse((o) => {
          const mesh = o as Mesh;
          if (!mesh.isMesh) return;
          const mats: Material[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const next = mats.map((m) => {
            if (m.name !== 'Coat') return m;
            const c = m.clone();
            coat.push(c);
            return c;
          });
          mesh.material = Array.isArray(mesh.material) ? next : next[0]!;
        });
      }
      handsNode.add(pivot);
      return { pivot, pointX, rest: new Vector3(), reaching: false, reachTip, coat };
    };
    rigsByGender[g] = { root: handsNode, L: mk('Hand_L', +1), R: mk('Hand_R', -1) };
    handsNode.visible = g === initialGender;
    camera.add(handsNode);
  }
  let gender: DoctorGender = initialGender;
  const rigs = (): { L: HandRig; R: HandRig } => rigsByGender[gender];

  // ---- materials / anchors ----------------------------------------------
  const patientMats = new Map<string, MeshBasicMaterial | Material>();
  patientRoot.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const mats: Material[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) if (['Gown', 'Skin', 'Hair'].includes(m.name)) patientMats.set(m.name, m);
  });

  const anchor = (name: string): Object3D | undefined =>
    patientRoot.getObjectByName(name) ?? roomRoot.getObjectByName(name);
  /** World-space centre of an anchor: empties use their origin, meshes their bounds. */
  const anchorCentre = (node: Object3D): Vector3 => {
    const part = ANCHOR_PART[node.name];
    if (part) {
      const box = new Box3();
      node.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        const mats: Material[] = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        if (mats.some((m) => m.name === part.material)) box.expandByObject(mesh);
      });
      if (!box.isEmpty()) {
        const c = box.getCenter(new Vector3());
        if (part.top) c.y = box.max.y;
        return c;
      }
    }
    let hasMesh = false;
    node.traverse((o) => {
      if ((o as Mesh).isMesh) hasMesh = true;
    });
    return hasMesh ? new Box3().setFromObject(node).getCenter(new Vector3()) : node.getWorldPosition(new Vector3());
  };
  const isPatientNode = (node: Object3D): boolean => {
    let p: Object3D | null = node;
    while (p) {
      if (p === patientRoot) return true;
      p = p.parent;
    }
    return false;
  };
  const raycaster = new Raycaster();
  /** Visible surface point (and the object hit) on the line from the rest eye to the anchor. */
  const surfaceAt = (node: Object3D): { point: Vector3; parent: Object3D } => {
    scene.updateMatrixWorld(true);
    const centre = anchorCentre(node);
    const dir = centre.clone().sub(restPose.pos).normalize();
    raycaster.set(restPose.pos, dir);
    const hits = raycaster.intersectObject(isPatientNode(node) ? patientRoot : node, true);
    const hit = hits[0];
    const point = hit ? hit.point.clone() : centre;
    return { point, parent: isPatientNode(node) ? patientRoot : scene };
  };

  // ---- framing -----------------------------------------------------------
  let width = 1;
  let height = 1;
  /** Right-side panel width (px); >0 replaces the bottom band (see setViewInset). */
  let requestedInset = 0;
  /** Effective inset used by applyFraming (requestedInset clamped to the canvas width). */
  let inset = 0;
  /** Measured bottom-menu height (px); 0 = use the default fixed band. */
  let requestedBottom = 0;
  let bottomInset = 0;
  // Seated patient bounds at rest: wide screens fit head to feet using them.
  const patientBounds = new Box3().setFromObject(patientRoot);
  const restInv = new Matrix4().compose(restPose.pos, restPose.quat, new Vector3(1, 1, 1)).invert();
  /** Vertical tangent range [min, max] (y/-z in rest camera space) of the patient's bounding box. */
  const patientTangents = (): [number, number] => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const x of [patientBounds.min.x, patientBounds.max.x])
      for (const y of [patientBounds.min.y, patientBounds.max.y])
        for (const z of [patientBounds.min.z, patientBounds.max.z]) {
          const c = new Vector3(x, y, z).applyMatrix4(restInv);
          if (c.z >= -0.05) continue;
          const t = c.y / -c.z;
          lo = Math.min(lo, t);
          hi = Math.max(hi, t);
        }
    return [lo, hi];
  };
  const visibleToCamera = (nx: number, ny: number, depth: number): Vector3 => {
    // NDC of the visible area (above the band, or left of the panel) -> NDC of the whole canvas.
    const band = inset > 0 ? 0 : bottomInset > 0 ? bottomInset / height : FRAMING.bandFrac;
    const fullY = -1 + 2 * band + ((ny + 1) / 2) * 2 * (1 - band);
    const f = inset > 0 ? Math.max(0.05, (width - inset) / width) : 1;
    const fullX = inset > 0 ? -inset / width + nx * f : nx;
    const v = new Vector3(fullX, fullY, 0.5).applyMatrix4(camera.projectionMatrixInverse);
    return v.multiplyScalar(depth / -v.z);
  };
  const applyFraming = (): void => {
    const aspect = width / height;
    inset = Math.min(requestedInset, width * 0.8);
    bottomInset = inset > 0 ? 0 : Math.min(requestedBottom, height * BOTTOM_INSET_MAX_FRAC);
    const freeAspect = (width - inset) / height; // aspect of the area the player can see the patient in
    const minV = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(FRAMING.minHfovDeg / 2)) / freeAspect));
    camera.fov = Math.max(FRAMING.baseVfovDeg, minV);
    camera.aspect = aspect;
    if (inset > 0) {
      // Right-side panel: fit the whole seated patient (head to feet) in the free area on the left
      // and centre it there (view offset: +x moves the picture left, +y moves it up).
      const [lo, hi] = patientTangents();
      let dy = 0;
      if (Number.isFinite(lo) && hi > lo) {
        const tan = Math.min(Math.max(((hi - lo) / 2 / FRAMING.wideFillNdc), Math.tan(MathUtils.degToRad(minV / 2))), Math.tan(MathUtils.degToRad(FRAMING.wideMaxVfovDeg / 2)));
        camera.fov = MathUtils.radToDeg(2 * Math.atan(tan));
        dy = -((hi + lo) / 2 / tan) * (height / 2);
      }
      camera.setViewOffset(width, height, inset / 2, dy, width, height);
    } else if (bottomInset > 0) {
      // Phone with a measured bottom menu: show in the free area above it what the full canvas would show.
      camera.fov = widenFovForBottomInset(camera.fov, bottomInset, height);
      camera.setViewOffset(width, height, 0, bottomInset / 2, width, height);
    } else {
      // Shift the principal point up into the middle of the area above the band.
      camera.setViewOffset(width, height, 0, (height * FRAMING.bandFrac) / 2, width, height);
    }
    camera.updateProjectionMatrix();
    const k = MathUtils.clamp(
      (freeAspect - FRAMING.portraitAspect) / (FRAMING.landscapeAspect - FRAMING.portraitAspect),
      0,
      1,
    );
    const L = FRAMING.handLandscape;
    const P = FRAMING.handPortrait;
    const hx = MathUtils.lerp(P.x, L.x, k);
    const hy = MathUtils.lerp(P.y, L.y, k);
    const depth = MathUtils.lerp(P.depth, L.depth, k);
    const scale = MathUtils.lerp(P.scale, L.scale, k);
    for (const g of ['male', 'female'] as const) {
      const r = rigsByGender[g];
      r.L.rest.copy(visibleToCamera(-hx, hy, depth));
      r.R.rest.copy(visibleToCamera(hx, hy, depth));
      for (const h of [r.L, r.R]) {
        h.pivot.scale.setScalar(scale);
        if (!h.reaching) h.pivot.position.copy(h.rest);
      }
    }
  };

  let disposed = false;
  let framesRendered = 0;
  let renderedSize = '';
  const resize = (): void => {
    if (disposed) return;
    const w = Math.max(1, canvas.clientWidth || canvas.width);
    const h = Math.max(1, canvas.clientHeight || canvas.height);
    if (w === width && h === height) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    applyFraming();
  };
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  ro?.observe(canvas);
  window.addEventListener('resize', resize);

  // ---- orbit view ----------------------------------------------------------
  // Applied on top of the base (doctor) pose only while rendering; tweens keep driving the base pose.
  const orbitPivot = patientBounds.getCenter(new Vector3());
  const roomBox = new Box3().setFromObject(roomRoot);
  const orbitRoom = roomBox.isEmpty() ? null : roomBox.clone().expandByScalar(-ORBIT.wallMargin);
  let orbit: OrbitState = { ...ORBIT_REST };
  let orbitAnim: { from: OrbitState; start: number } | null = null;
  let orbitListener: ((orbited: boolean) => void) | null = null;
  let lastOrbited = false;
  const setOrbit = (next: OrbitState): void => {
    orbit = clampOrbit(next);
    const o = isOrbited(orbit);
    if (o !== lastOrbited) {
      lastOrbited = o;
      try {
        orbitListener?.(o);
      } catch (err) {
        warn('orbit listener failed', err);
      }
    }
  };
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDist = 0;
  const pinchSpan = (): number => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const onPointerDown = (e: PointerEvent): void => {
    if (disposed) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* synthetic events have no active pointer */
    }
    orbitAnim = null;
    pinchDist = pointers.size === 2 ? pinchSpan() : 0;
  };
  const onPointerMove = (e: PointerEvent): void => {
    const prev = pointers.get(e.pointerId);
    if (disposed || !prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size >= 2) {
      const d = pinchSpan();
      if (pinchDist > 0 && d > 0) setOrbit({ ...orbit, zoom: orbit.zoom * (pinchDist / d) });
      pinchDist = d;
      return;
    }
    setOrbit({ az: orbit.az - (cur.x - prev.x) * ORBIT.azPerPx, el: orbit.el + (cur.y - prev.y) * ORBIT.elPerPx, zoom: orbit.zoom });
  };
  const onPointerUp = (e: PointerEvent): void => {
    pointers.delete(e.pointerId);
    pinchDist = pointers.size === 2 ? pinchSpan() : 0;
  };
  const onWheel = (e: WheelEvent): void => {
    if (disposed) return;
    e.preventDefault();
    orbitAnim = null;
    setOrbit({ ...orbit, zoom: orbit.zoom * Math.exp(e.deltaY * ORBIT.wheelK) });
  };
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  const stepOrbitAnim = (now: number): void => {
    if (!orbitAnim) return;
    const t = Math.min(1, (now - orbitAnim.start) / 1000 / ORBIT.resetSec);
    const e = smooth(t);
    const f = orbitAnim.from;
    setOrbit({ az: f.az * (1 - e), el: f.el * (1 - e), zoom: MathUtils.lerp(f.zoom, 1, e) });
    if (t >= 1) {
      orbitAnim = null;
      setOrbit({ ...ORBIT_REST });
    }
  };
  /** Pose the camera for the current orbit (call restore() after rendering). */
  const applyOrbit = (): (() => void) | null => {
    const handsRoot = rigsByGender[gender].root;
    handsRoot.visible = !lastOrbited;
    if (!lastOrbited) return null;
    const basePos = camera.position.clone();
    const baseQuat = camera.quaternion.clone();
    const p = orbitPose(basePos, baseQuat, orbitPivot, orbit, orbitRoom);
    camera.position.copy(p.pos);
    camera.quaternion.copy(p.quat);
    return () => {
      camera.position.copy(basePos);
      camera.quaternion.copy(baseQuat);
    };
  };

  // ---- animation ---------------------------------------------------------
  let tween: Tween | null = null;
  const finishTween = (jumpToEnd: boolean): void => {
    const t = tween;
    if (!t) return;
    tween = null;
    clearTimeout(t.timer);
    if (jumpToEnd) t.step(1);
    t.resolve();
  };
  const startTween = (dur: number, step: (t: number) => void): Promise<void> => {
    finishTween(false); // cut over: keep the current pose, resolve the old promise
    return new Promise<void>((resolve) => {
      const timer = setTimeout(() => {
        if (tween?.timer === timer) finishTween(true);
      }, dur * 1000 + 400);
      tween = { start: performance.now(), dur, step, resolve, timer };
    });
  };

  let nod = 0; // nod angle (rad), driven by the 'talk' tween
  const clock0 = performance.now();
  const idle = (now: number): void => {
    const t = (now - clock0) / 1000;
    const breath = Math.sin((2 * Math.PI * t) / 4.2);
    patientPivot.scale.set(1 + 0.004 * breath, 1 + 0.006 * breath, 1 + 0.01 * breath);
    patientPivot.rotation.set(nod + 0.008 * Math.sin((2 * Math.PI * t) / 6.5), 0.012 * Math.sin((2 * Math.PI * t) / 9), 0);
  };

  let raf = 0;
  let lastFrame = 0;
  const frame = (now: number): void => {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (now - lastFrame < 1000 / FRAMING.maxFps - 2) return;
    lastFrame = now;
    if (tween) {
      const t = Math.min(1, (now - tween.start) / 1000 / tween.dur);
      tween.step(t);
      if (t >= 1) finishTween(false);
    }
    idle(now);
    stepOrbitAnim(now);
    const restore = applyOrbit();
    renderer.render(scene, camera);
    restore?.();
    framesRendered++;
    renderedSize = `${width}x${height}`;
  };
  raf = requestAnimationFrame(frame);

  const coatOpacity = (h: HandRig): number => {
    const m = h.coat[0];
    return m ? (m.visible ? m.opacity : 0) : 1;
  };
  const setCoat = (h: HandRig, o: number): void => {
    for (const m of h.coat) {
      m.opacity = o;
      m.visible = o > 0.01;
      const tr = o < 0.999;
      if (m.transparent !== tr) {
        m.transparent = tr;
        m.depthWrite = !tr;
        m.needsUpdate = true;
      }
    }
  };

  /** Camera pose + hand targets for a cue. */
  const plan = (
    cue: SceneCue,
    side: Side,
  ): { pose: Pose; hand: HandName | null; tipWorld: Vector3 | null; far: boolean } => {
    const name = cueTargetForSide(cue, side);
    const node = name ? anchor(name) : undefined;
    const hand = cueHand(cue, side);
    if (!node || cue === 'talk' || cue === 'none') return { pose: restPose, hand: null, tipWorld: null, far: false };
    const centre = anchorCentre(node);
    if (cue === 'inspect') {
      const eye = restPose.pos.clone().lerp(centre, 0.25);
      return { pose: lookPose(eye, centre), hand: null, tipWorld: null, far: false };
    }
    if (cue === 'palpate_breast' || cue === 'palpate_axilla') {
      // Close-up framed so the face (eyes + chin) and the chest both stay in view.
      const surf = surfaceAt(node).point;
      const eye = new Vector3(surf.x * 0.5, FRAMING.palpateEyeY, surf.z + FRAMING.palpateDistance);
      const look = new Vector3(surf.x * 0.6, FRAMING.palpateLookY, surf.z);
      // The fingertip touches the gown just below the marker centre (marker stays visible above it).
      const tip = surf.clone().add(new Vector3(0, -FRAMING.palpateTipDrop, 0.004));
      return { pose: lookPose(eye, look), hand, tipWorld: tip, far: false };
    }
    // imaging / biopsy: turn partly toward the target, short capped reach.
    const look = new Vector3(0, 1.15, 0).lerp(centre, 0.45);
    return { pose: lookPose(restPose.pos, look), hand, tipWorld: centre, far: true };
  };

  const room: ExamRoom & { debugInfo(): unknown; debugProject(name: string): number[] | null; debugProjectWorld(x: number, y: number, z: number): number[]; debugPatientBounds(): number[] } = {
    async setDoctorGender(g) {
      if (disposed || g === gender) return;
      const prev = rigsByGender[gender];
      const next = rigsByGender[g];
      for (const k of ['L', 'R'] as const) {
        next[k].pivot.position.copy(prev[k].pivot.position);
        next[k].pivot.quaternion.copy(prev[k].pivot.quaternion);
        next[k].reaching = prev[k].reaching;
        setCoat(next[k], coatOpacity(prev[k]));
      }
      prev.root.visible = false;
      next.root.visible = true;
      gender = g;
    },
    setViewInset(px) {
      if (disposed) return;
      const v = Number.isFinite(px) ? Math.max(0, px) : 0;
      if (v === requestedInset) return;
      requestedInset = v;
      applyFraming();
    },
    setBottomInset(px) {
      if (disposed) return;
      const v = Number.isFinite(px) ? Math.max(0, px) : 0;
      if (v === requestedBottom) return;
      requestedBottom = v;
      applyFraming();
    },
    setPatientLook(look) {
      if (disposed) return;
      const set = (n: string, c: string): void => {
        const m = patientMats.get(n) as (Material & { color?: Color }) | undefined;
        try {
          m?.color?.set(c);
        } catch (err) {
          warn(`bad colour for ${n}: ${c}`, err);
        }
      };
      set('Gown', look.gownColor);
      set('Hair', look.hairColor);
      set('Skin', look.skinColor);
    },
    playCue(cue, side = DEFAULT_SIDE) {
      if (disposed) return Promise.resolve();
      const p = plan(cue, side);
      if (lastOrbited) {
        // Start the cue from what the player sees, then drop the orbit (back to the doctor's view).
        const shown = orbitPose(camera.position, camera.quaternion, orbitPivot, orbit, orbitRoom);
        camera.position.copy(shown.pos);
        camera.quaternion.copy(shown.quat);
        orbitAnim = null;
        setOrbit({ ...ORBIT_REST });
      }
      const from: Pose = { pos: camera.position.clone(), quat: camera.quaternion.clone() };
      const r = rigs();
      // End-state camera matrix to express the hand target in camera space.
      const endCam = new Matrix4().compose(p.pose.pos, p.pose.quat, new Vector3(1, 1, 1));
      const endCamInv = endCam.clone().invert();
      type HandMove = { p0: Vector3; p1: Vector3; q0: Quaternion; q1: Quaternion; c0: number; c1: number };
      const moves = new Map<HandRig, HandMove>();
      for (const k of ['L', 'R'] as const) {
        const h = r[k];
        const reach = p.hand === `Hand_${k}` && p.tipWorld !== null;
        let p1 = h.rest.clone();
        const q1 = new Quaternion();
        if (reach) {
          const tipLocal = p.tipWorld!.clone().applyMatrix4(endCamInv);
          if (p.far) {
            // Pointing gesture toward a far object: capped travel, no rotation.
            p1 = tipLocal.sub(h.rest).clampLength(0, FRAMING.maxFarReach).add(h.rest);
          } else {
            // Palpation: tilt the fingers up so the pads face the chest, then put
            // the forward-most fingertip exactly on the target.
            q1.setFromAxisAngle(new Vector3(1, 0, 0), MathUtils.degToRad(FRAMING.palpatePitchDeg));
            p1 = tipLocal.sub(h.reachTip.clone().applyQuaternion(q1));
          }
        }
        h.reaching = reach;
        moves.set(h, {
          p0: h.pivot.position.clone(),
          p1,
          q0: h.pivot.quaternion.clone(),
          q1,
          c0: coatOpacity(h),
          // Only palpation hides the long sleeve (a floating hand + cuff reads
          // better up close); far pointing keeps the full arm.
          c1: reach && !p.far ? 0 : 1,
        });
      }
      const nodding = cue === 'talk';
      const dur = nodding ? Math.max(FRAMING.nodSec, FRAMING.reachSec) : FRAMING.reachSec;
      return startTween(dur, (t) => {
        const e = smooth(t);
        camera.position.lerpVectors(from.pos, p.pose.pos, e);
        camera.quaternion.slerpQuaternions(from.quat, p.pose.quat, e);
        for (const [h, m] of moves) {
          h.pivot.position.lerpVectors(m.p0, m.p1, e);
          h.pivot.quaternion.slerpQuaternions(m.q0, m.q1, e);
          // Sleeve fades out quickly at the start of a reach and back in at the end of a return.
          const ce = m.c1 < m.c0 ? Math.min(1, t / 0.35) : Math.max(0, (t - 0.65) / 0.35);
          setCoat(h, MathUtils.lerp(m.c0, m.c1, ce));
        }
        nod = nodding ? 0.07 * Math.sin(Math.PI * Math.min(1, (t * dur) / FRAMING.nodSec)) : nod * (1 - e);
      });
    },
    onOrbitChange(listener) {
      orbitListener = listener;
    },
    resetOrbit() {
      if (disposed || !lastOrbited) return;
      orbitAnim = { from: { ...orbit }, start: performance.now() };
    },
    showMarker(cue, side = DEFAULT_SIDE) {
      // 'talk' has no marker: its anchor is the mouth and a ring on the face reads badly.
      if (disposed || cue === 'talk') return;
      const name = cueTargetForSide(cue, side);
      const node = name ? anchor(name) : undefined;
      if (!node) return;
      const { point, parent } = surfaceAt(node);
      const toEye = restPose.pos.clone().sub(point);
      const dist = toEye.length();
      point.add(toEye.normalize().multiplyScalar(0.015));
      const r = 0.011 * dist;
      const marker = new Group();
      marker.name = 'Marker';
      const ringMat = new MeshBasicMaterial({ color: '#ffb000', depthTest: false, side: DoubleSide });
      const fillMat = new MeshBasicMaterial({
        color: '#fff2c4',
        depthTest: false,
        transparent: true,
        opacity: 0.55,
        side: DoubleSide,
      });
      const ring = new Mesh(new RingGeometry(r * 0.72, r, 32), ringMat);
      const fill = new Mesh(new CircleGeometry(r * 0.72, 32), fillMat);
      ring.renderOrder = 20;
      fill.renderOrder = 19;
      marker.add(fill, ring);
      parent.updateMatrixWorld(true);
      marker.position.copy(parent.worldToLocal(point.clone()));
      parent.add(marker);
      marker.lookAt(restPose.pos);
      markers.push(marker);
    },
    clearMarkers() {
      if (disposed) return;
      for (const m of markers.splice(0)) {
        m.removeFromParent();
        disposeTree(m);
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      finishTween(false);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
      orbitListener = null;
      for (const m of markers.splice(0)) disposeTree(m);
      disposeTree(scene);
      renderer.dispose();
    },
    /** Test/dev only (not part of ExamRoom): render stats. */
    debugInfo() {
      return { framesRendered, renderedSize, fov: camera.fov, gender, disposed, markers: markers.length, orbit: { ...orbit }, orbited: lastOrbited };
    },
    /** Test/dev only: NDC (x, y, z) of a world point in the current view. */
    debugProjectWorld(x, y, z) {
      const v = new Vector3(x, y, z).project(camera);
      return [v.x, v.y, v.z];
    },
    /** Test/dev only: world-space bounds of the seated patient [minX, minY, minZ, maxX, maxY, maxZ]. */
    debugPatientBounds() {
      return [patientBounds.min.x, patientBounds.min.y, patientBounds.min.z, patientBounds.max.x, patientBounds.max.y, patientBounds.max.z];
    },
    /** Test/dev only: NDC (x, y) of a node's centre in the current view, or null. */
    debugProject(name) {
      const node = anchor(name);
      if (!node) return null;
      const v = anchorCentre(node).project(camera);
      return [v.x, v.y, v.z];
    },
  };
  const markers: Object3D[] = [];
  return room;
}
