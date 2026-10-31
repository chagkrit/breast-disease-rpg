// @vitest-environment node
// Task 6 — checks the Blender-generated GLB models in public/models/.
// Rebuild them with: blender -b -P blender/build_all.py
// Coordinate contract (three.js / glTF space, metres): floor y=0, patient at x=0
// facing +Z, Camera_POV near (0, 1.5, 1.8) looking at the chest (~(0, 1.15, 0)).
// Patient's left = +X = the camera's right.
import { describe, it, expect, beforeAll } from 'vitest';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { NodeIO, type Document, type Node } from '@gltf-transform/core';

const MODELS_DIR = resolve(__dirname, '../../../public/models');
const FILES = ['room.glb', 'patient.glb', 'hands_male.glb', 'hands_female.glb'] as const;
type ModelFile = (typeof FILES)[number];

const REQUIRED_NODES: Record<ModelFile, string[]> = {
  'room.glb': ['Room', 'Bed', 'Desk', 'LightBox', 'Curtain', 'Camera_POV'],
  'patient.glb': [
    'Patient',
    'Cue_Talk',
    'Cue_Inspect',
    'Cue_Breast_L',
    'Cue_Breast_R',
    'Cue_Axilla_L',
    'Cue_Axilla_R',
  ],
  'hands_male.glb': ['Hands', 'Hand_L', 'Hand_R'],
  'hands_female.glb': ['Hands', 'Hand_L', 'Hand_R'],
};

const TRI_BUDGET: Partial<Record<ModelFile, number>> = {
  'patient.glb': 4000,
  'hands_male.glb': 1500,
  'hands_female.glb': 1500,
};

const MAX_TOTAL_BYTES = 10 * 1024 * 1024;

function countTriangles(doc: Document): number {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      expect(prim.getMode()).toBe(4); // TRIANGLES
      const indices = prim.getIndices();
      const count = indices ? indices.getCount() : (prim.getAttribute('POSITION')?.getCount() ?? 0);
      tris += count / 3;
    }
  }
  return tris;
}

function findNode(doc: Document, name: string): Node {
  const node = doc.getRoot().listNodes().find((n) => n.getName() === name);
  if (!node) throw new Error(`node ${name} not found`);
  return node;
}

/** Rotate vector v by quaternion q = [x, y, z, w]. */
function rotate(q: number[], v: [number, number, number]): [number, number, number] {
  const [qx = 0, qy = 0, qz = 0, qw = 1] = q;
  const [vx, vy, vz] = v;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  return [
    vx + qw * tx + (qy * tz - qz * ty),
    vy + qw * ty + (qz * tx - qx * tz),
    vz + qw * tz + (qx * ty - qy * tx),
  ];
}

const docs = new Map<ModelFile, Document>();

describe('3D models (public/models)', () => {
  beforeAll(async () => {
    const io = new NodeIO();
    for (const f of FILES) {
      const p = join(MODELS_DIR, f);
      if (existsSync(p)) docs.set(f, await io.read(p));
    }
  });

  it.each(FILES)('%s exists', (f) => {
    expect(existsSync(join(MODELS_DIR, f))).toBe(true);
    expect(docs.has(f)).toBe(true);
  });

  it('total size of public/models is <= 10 MB', () => {
    expect(existsSync(MODELS_DIR)).toBe(true);
    const total = readdirSync(MODELS_DIR).reduce((s, f) => s + statSync(join(MODELS_DIR, f)).size, 0);
    expect(total).toBeGreaterThan(0);
    expect(total).toBeLessThanOrEqual(MAX_TOTAL_BYTES);
  });

  it.each(FILES)('%s has every required node name', (f) => {
    const doc = docs.get(f);
    expect(doc).toBeDefined();
    const names = new Set(doc!.getRoot().listNodes().map((n) => n.getName()));
    for (const n of REQUIRED_NODES[f]) expect(names, `${f} missing node ${n}`).toContain(n);
  });

  it.each(FILES)('%s embeds no textures or images', (f) => {
    const doc = docs.get(f);
    expect(doc).toBeDefined();
    expect(doc!.getRoot().listTextures()).toHaveLength(0);
    for (const m of doc!.getRoot().listMaterials()) {
      expect(m.getBaseColorTexture()).toBeNull();
      expect(m.getNormalTexture()).toBeNull();
    }
  });

  it.each(Object.entries(TRI_BUDGET))('%s is within its triangle budget (%i)', (f, budget) => {
    const doc = docs.get(f as ModelFile);
    expect(doc).toBeDefined();
    const tris = countTriangles(doc!);
    expect(tris).toBeGreaterThan(0);
    expect(tris).toBeLessThanOrEqual(budget);
  });

  it('patient has materials Gown, Skin and Hair', () => {
    const doc = docs.get('patient.glb');
    expect(doc).toBeDefined();
    const mats = doc!.getRoot().listMaterials().map((m) => m.getName());
    for (const n of ['Gown', 'Skin', 'Hair']) expect(mats).toContain(n);
  });

  it('Camera_POV sits near (0, 1.5, 1.8) and looks at the patient chest', () => {
    const doc = docs.get('room.glb');
    expect(doc).toBeDefined();
    const cam = findNode(doc!, 'Camera_POV');
    const [x, y, z] = cam.getWorldTranslation();
    expect(Math.abs(x)).toBeLessThan(0.05);
    expect(y).toBeGreaterThan(1.4);
    expect(y).toBeLessThan(1.6);
    expect(z).toBeGreaterThan(1.6);
    expect(z).toBeLessThan(2.0);
    const fwd = rotate(cam.getWorldRotation(), [0, 0, -1]);
    const target: [number, number, number] = [0, 1.15, 0];
    const to = [target[0] - x, target[1] - y, target[2] - z];
    const len = Math.hypot(to[0]!, to[1]!, to[2]!);
    const cos = (fwd[0] * to[0]! + fwd[1] * to[1]! + fwd[2] * to[2]!) / len;
    expect(cos).toBeGreaterThan(Math.cos((3 * Math.PI) / 180));
    const up = rotate(cam.getWorldRotation(), [0, 1, 0]);
    expect(up[1]).toBeGreaterThan(0.9);
  });

  it('patient cues sit on the correct sides (patient left = +X) at plausible heights', () => {
    const doc = docs.get('patient.glb');
    expect(doc).toBeDefined();
    const p = (n: string) => findNode(doc!, n).getWorldTranslation();
    expect(p('Cue_Breast_L')[0]).toBeGreaterThan(0.03);
    expect(p('Cue_Breast_R')[0]).toBeLessThan(-0.03);
    expect(p('Cue_Axilla_L')[0]).toBeGreaterThan(p('Cue_Breast_L')[0]);
    expect(p('Cue_Axilla_R')[0]).toBeLessThan(p('Cue_Breast_R')[0]);
    expect(p('Cue_Talk')[1]).toBeGreaterThan(p('Cue_Inspect')[1]);
    for (const n of REQUIRED_NODES['patient.glb'].slice(1)) {
      const [, y, z] = p(n);
      expect(y, n).toBeGreaterThan(0.9);
      expect(y, n).toBeLessThan(1.6);
      expect(z, n).toBeGreaterThan(-0.3);
      expect(z, n).toBeLessThan(0.6);
    }
    expect(p('Cue_Inspect')[2]).toBeGreaterThan(p('Cue_Breast_L')[2] + 0.1);
  });

  it.each(['hands_male.glb', 'hands_female.glb'] as const)(
    '%s places Hand_L lower-left and Hand_R lower-right in front of the camera',
    (f) => {
      const doc = docs.get(f);
      expect(doc).toBeDefined();
      const l = findNode(doc!, 'Hand_L');
      const r = findNode(doc!, 'Hand_R');
      // Hand nodes may have identity transforms with baked geometry; use mesh bounds.
      const centre = (n: Node): [number, number, number] => {
        const pos = n.getMesh()?.listPrimitives()[0]?.getAttribute('POSITION');
        expect(pos).toBeDefined();
        const min = pos!.getMin([0, 0, 0]);
        const max = pos!.getMax([0, 0, 0]);
        const t = n.getWorldTranslation();
        return [0, 1, 2].map((i) => (min[i]! + max[i]!) / 2 + t[i]!) as [number, number, number];
      };
      const cl = centre(l);
      const cr = centre(r);
      expect(cl[0]).toBeLessThan(-0.1);
      expect(cr[0]).toBeGreaterThan(0.1);
      for (const c of [cl, cr]) {
        expect(c[1]).toBeLessThan(0);
        expect(c[2]).toBeLessThan(0);
      }
    },
  );
});
