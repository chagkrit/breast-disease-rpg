// Orbit view (owner 2026-11-01): the player drags to swing the camera 360° around the seated patient.
// Pure math, no DOM: the room applies the orbit on top of the doctor's base pose only while rendering,
// so cue tweens keep working in the base pose. See examRoom.ts (orbit section).
import { Box3, MathUtils, Quaternion, Vector3 } from 'three';

/** Azimuth (rad, any value = full 360°), elevation (rad) and distance factor of the orbit view. */
export interface OrbitState {
  az: number;
  el: number;
  zoom: number;
}

export const ORBIT = {
  /** Radians per pixel of horizontal / vertical drag. */
  azPerPx: 0.008,
  elPerPx: 0.006,
  elMin: -0.35,
  elMax: 0.7,
  zoomMin: 0.55,
  zoomMax: 1.5,
  /** Wheel: zoom factor = exp(deltaY * wheelK). */
  wheelK: 0.0012,
  /** Camera keeps this far (m) inside the room box (walls, floor, ceiling). */
  wallMargin: 0.25,
  /** Reset animation length (s). */
  resetSec: 0.45,
} as const;

export const ORBIT_REST: Readonly<OrbitState> = Object.freeze({ az: 0, el: 0, zoom: 1 });

/** True when the view differs from the doctor's own pose. */
export function isOrbited(s: OrbitState): boolean {
  return Math.abs(s.az) > 1e-4 || Math.abs(s.el) > 1e-4 || Math.abs(s.zoom - 1) > 1e-4;
}

/** Clamp elevation and zoom; wrap azimuth into (-π, π]. Non-finite values fall back to rest. */
export function clampOrbit(s: OrbitState): OrbitState {
  const az = Number.isFinite(s.az) ? Math.atan2(Math.sin(s.az), Math.cos(s.az)) : 0;
  const el = Number.isFinite(s.el) ? MathUtils.clamp(s.el, ORBIT.elMin, ORBIT.elMax) : 0;
  const zoom = Number.isFinite(s.zoom) ? MathUtils.clamp(s.zoom, ORBIT.zoomMin, ORBIT.zoomMax) : 1;
  return { az, el, zoom };
}

/** Largest t >= 0 with p + dir * t inside `box` (p must be inside); Infinity when unbounded. */
export function maxDistInBox(p: Vector3, dir: Vector3, box: Box3): number {
  let t = Infinity;
  for (const k of ['x', 'y', 'z'] as const) {
    const d = dir[k];
    if (d > 1e-9) t = Math.min(t, (box.max[k] - p[k]) / d);
    else if (d < -1e-9) t = Math.min(t, (box.min[k] - p[k]) / d);
  }
  return Math.max(0, t);
}

/**
 * Camera pose for an orbit around `pivot`, starting from the doctor's base pose: the base offset is
 * turned by `az` about the vertical axis and tilted by `el` (positive = camera higher, looking down),
 * scaled by `zoom`, and pulled in so the camera stays inside `room` (already shrunk by the margin).
 */
export function orbitPose(
  basePos: Vector3,
  baseQuat: Quaternion,
  pivot: Vector3,
  state: OrbitState,
  room: Box3 | null,
): { pos: Vector3; quat: Quaternion } {
  const s = clampOrbit(state);
  const offset = basePos.clone().sub(pivot);
  const qAz = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), s.az);
  const right = new Vector3(1, 0, 0).applyQuaternion(baseQuat).applyQuaternion(qAz);
  right.y = 0;
  if (right.lengthSq() < 1e-9) right.set(1, 0, 0);
  right.normalize();
  const qEl = new Quaternion().setFromAxisAngle(right, -s.el);
  const q = qEl.multiply(qAz);
  const dir = offset.clone().applyQuaternion(q);
  const len = dir.length();
  if (len < 1e-9) return { pos: basePos.clone(), quat: baseQuat.clone() };
  dir.divideScalar(len);
  let dist = len * s.zoom;
  if (room !== null && room.containsPoint(pivot)) dist = Math.min(dist, maxDistInBox(pivot, dir, room));
  return { pos: pivot.clone().addScaledVector(dir, dist), quat: q.multiply(baseQuat) };
}
