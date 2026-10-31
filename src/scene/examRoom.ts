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
  /** Place a small ring marker on the surface at the cue's anchor ('none' = nothing). */
  showMarker(cue: SceneCue, side?: Side): void;
  /** Remove every marker. */
  clearMarkers(): void;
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
  handLandscape: { x: 0.46, y: -0.56, depth: 0.55, scale: 1 },
  handPortrait: { x: 0.36, y: -0.56, depth: 0.85, scale: 1 },
  /** Aspect ratios at/above which landscape (and at/below which portrait) values apply. */
  landscapeAspect: 1.2,
  portraitAspect: 0.7,
  reachSec: 0.7,
  nodSec: 0.6,
  /** Hand travel cap for far targets (LightBox, Desk). */
  maxFarReach: 0.4,
  /** Camera distance in front of a palpation anchor. */
  palpateDistance: 0.95,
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
}
interface Tween {
  start: number;
  dur: number;
  step: (t: number) => void;
  resolve: () => void;
  timer: ReturnType<typeof setTimeout>;
}

const warn = (msg: string, err?: unknown): void => {
  console.warn(`[examRoom] ${msg}`, err ?? '');
};

const smooth = (t: number): number => t * t * (3 - 2 * t);

function lookPose(eye: Vector3, target: Vector3): Pose {
  const m = new Matrix4().lookAt(eye, target, new Vector3(0, 1, 0));
  return { pos: eye.clone(), quat: new Quaternion().setFromRotationMatrix(m) };
}

/** Fingertip (extreme-x skin vertex) of a hand node, in the hand root's space. */
function fingertip(hand: Object3D, pointX: number): Vector3 {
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
        if (!best || v.x * pointX > best.x * pointX) best = v.clone();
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
      if (hand) {
        const tip = fingertip(hand, pointX);
        hand.removeFromParent();
        hand.position.sub(tip);
        pivot.add(hand);
      }
      handsNode.add(pivot);
      return { pivot, pointX, rest: new Vector3(), reaching: false };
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
  const visibleToCamera = (nx: number, ny: number, depth: number): Vector3 => {
    // NDC of the area above the band -> NDC of the whole canvas.
    const band = FRAMING.bandFrac;
    const fullY = -1 + 2 * band + ((ny + 1) / 2) * 2 * (1 - band);
    const v = new Vector3(nx, fullY, 0.5).applyMatrix4(camera.projectionMatrixInverse);
    return v.multiplyScalar(depth / -v.z);
  };
  const applyFraming = (): void => {
    const aspect = width / height;
    const minV = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(FRAMING.minHfovDeg / 2)) / aspect));
    camera.fov = Math.max(FRAMING.baseVfovDeg, minV);
    camera.aspect = aspect;
    // Shift the principal point up into the middle of the area above the band.
    camera.setViewOffset(width, height, 0, (height * FRAMING.bandFrac) / 2, width, height);
    camera.updateProjectionMatrix();
    const k = MathUtils.clamp(
      (aspect - FRAMING.portraitAspect) / (FRAMING.landscapeAspect - FRAMING.portraitAspect),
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
    renderer.render(scene, camera);
    framesRendered++;
    renderedSize = `${width}x${height}`;
  };
  raf = requestAnimationFrame(frame);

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
      const surf = surfaceAt(node).point;
      const eye = surf.clone().add(new Vector3(0, 0.2, FRAMING.palpateDistance));
      const look = surf.clone().add(new Vector3(0, 0.02, 0));
      // Fingertip stops just lateral to the marker so the marker stays visible.
      const lateral = side === 'R' ? -1 : 1;
      const tip = surf.clone().add(new Vector3(0.035 * lateral, -0.015, 0.02));
      return { pose: lookPose(eye, look), hand, tipWorld: tip, far: false };
    }
    // imaging / biopsy: turn partly toward the target, short capped reach.
    const look = new Vector3(0, 1.15, 0).lerp(centre, 0.45);
    return { pose: lookPose(restPose.pos, look), hand, tipWorld: centre, far: true };
  };

  const room: ExamRoom & { debugInfo(): unknown; debugProject(name: string): number[] | null } = {
    async setDoctorGender(g) {
      if (disposed || g === gender) return;
      const prev = rigsByGender[gender];
      const next = rigsByGender[g];
      for (const k of ['L', 'R'] as const) {
        next[k].pivot.position.copy(prev[k].pivot.position);
        next[k].reaching = prev[k].reaching;
      }
      prev.root.visible = false;
      next.root.visible = true;
      gender = g;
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
      const from: Pose = { pos: camera.position.clone(), quat: camera.quaternion.clone() };
      const r = rigs();
      // End-state camera matrix to express the hand target in camera space.
      const endCam = new Matrix4().compose(p.pose.pos, p.pose.quat, new Vector3(1, 1, 1));
      const ends = new Map<HandRig, Vector3>();
      for (const k of ['L', 'R'] as const) {
        const h = r[k];
        let end = h.rest.clone();
        if (p.hand === `Hand_${k}` && p.tipWorld) {
          const local = p.tipWorld.clone().applyMatrix4(endCam.clone().invert());
          if (p.far) local.sub(h.rest).clampLength(0, FRAMING.maxFarReach).add(h.rest);
          end = local;
        }
        ends.set(h, end);
      }
      const starts = new Map<HandRig, Vector3>([
        [r.L, r.L.pivot.position.clone()],
        [r.R, r.R.pivot.position.clone()],
      ]);
      for (const [h] of ends) h.reaching = p.hand === `Hand_${h === r.L ? 'L' : 'R'}`;
      const nodding = cue === 'talk';
      const dur = nodding ? Math.max(FRAMING.nodSec, FRAMING.reachSec) : FRAMING.reachSec;
      return startTween(dur, (t) => {
        const e = smooth(t);
        camera.position.lerpVectors(from.pos, p.pose.pos, e);
        camera.quaternion.slerpQuaternions(from.quat, p.pose.quat, e);
        for (const [h, end] of ends) h.pivot.position.lerpVectors(starts.get(h)!, end, e);
        nod = nodding ? 0.07 * Math.sin(Math.PI * Math.min(1, (t * dur) / FRAMING.nodSec)) : nod * (1 - e);
      });
    },
    showMarker(cue, side = DEFAULT_SIDE) {
      if (disposed) return;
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
      for (const m of markers.splice(0)) disposeTree(m);
      disposeTree(scene);
      renderer.dispose();
    },
    /** Test/dev only (not part of ExamRoom): render stats. */
    debugInfo() {
      return { framesRendered, renderedSize, fov: camera.fov, gender, disposed, markers: markers.length };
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
