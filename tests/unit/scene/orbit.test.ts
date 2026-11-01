import { describe, expect, it } from 'vitest';
import { Box3, Quaternion, Vector3 } from 'three';
import { ORBIT, ORBIT_REST, clampOrbit, isOrbited, maxDistInBox, orbitPose } from '../../../src/scene/orbit';

const pivot = new Vector3(0, 1, -0.15);
const base = new Vector3(0, 1.5, 1.8); // doctor in front of the patient (+Z)
const baseQuat = new Quaternion();

describe('orbit', () => {
  it('rest state is the doctor pose', () => {
    expect(isOrbited(ORBIT_REST)).toBe(false);
    const p = orbitPose(base, baseQuat, pivot, ORBIT_REST, null);
    expect(p.pos.distanceTo(base)).toBeLessThan(1e-9);
    expect(p.quat.angleTo(baseQuat)).toBeLessThan(1e-9);
  });

  it('az = π puts the camera behind the patient at the same distance and height', () => {
    const p = orbitPose(base, baseQuat, pivot, { az: Math.PI, el: 0, zoom: 1 }, null);
    expect(p.pos.z).toBeLessThan(pivot.z);
    expect(p.pos.distanceTo(pivot)).toBeCloseTo(base.distanceTo(pivot), 6);
    expect(p.pos.y).toBeCloseTo(base.y, 6);
    // still looking toward the patient: forward (-Z in camera space) points at +Z in the world
    expect(new Vector3(0, 0, -1).applyQuaternion(p.quat).z).toBeGreaterThan(0.9);
  });

  it('positive elevation raises the camera; zoom scales the distance; values are clamped', () => {
    const up = orbitPose(base, baseQuat, pivot, { az: 0, el: 0.5, zoom: 1 }, null);
    expect(up.pos.y).toBeGreaterThan(base.y);
    const c = clampOrbit({ az: 7, el: 5, zoom: 99 });
    expect(c.el).toBe(ORBIT.elMax);
    expect(c.zoom).toBe(ORBIT.zoomMax);
    expect(c.az).toBeCloseTo(7 - 2 * Math.PI, 9);
    expect(clampOrbit({ az: NaN, el: NaN, zoom: NaN })).toEqual({ az: 0, el: 0, zoom: 1 });
    const far = orbitPose(base, baseQuat, pivot, { az: 0, el: 0, zoom: 1.5 }, null);
    expect(far.pos.distanceTo(pivot)).toBeCloseTo(base.distanceTo(pivot) * 1.5, 6);
  });

  it('the camera never leaves the room box', () => {
    const room = new Box3(new Vector3(-1.5, 0.2, -0.8), new Vector3(1.5, 2.6, 2.8));
    for (let a = 0; a < 2 * Math.PI; a += 0.3) {
      const p = orbitPose(base, baseQuat, pivot, { az: a, el: 0.3, zoom: 1.5 }, room);
      expect(room.containsPoint(p.pos.clone().multiplyScalar(0.999999))).toBe(true);
    }
    expect(maxDistInBox(new Vector3(0, 0, 0), new Vector3(1, 0, 0), new Box3(new Vector3(-1, -1, -1), new Vector3(2, 1, 1)))).toBe(2);
  });
});
