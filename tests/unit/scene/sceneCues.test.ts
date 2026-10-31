// @vitest-environment node
// Task 7 — scene cue → anchor-node mapping. Node names come from the Task 6 GLBs.
import { describe, it, expect, beforeAll } from 'vitest';
import { resolve } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { SCENE_CUES, type SceneCue } from '../../../src/data/caseTypes';
import { cueTarget, cueTargetForSide, cueHand, CUE_TARGETS } from '../../../src/scene/sceneCues';

const MODELS_DIR = resolve(__dirname, '../../../public/models');
const nodeNames = new Set<string>();

describe('sceneCues', () => {
  beforeAll(async () => {
    const io = new NodeIO();
    for (const f of ['room.glb', 'patient.glb']) {
      const doc = await io.read(resolve(MODELS_DIR, f));
      for (const n of doc.getRoot().listNodes()) nodeNames.add(n.getName());
    }
  });

  it('has a mapping entry for every SceneCue', () => {
    for (const c of SCENE_CUES) expect(Object.keys(CUE_TARGETS), c).toContain(c);
    expect(Object.keys(CUE_TARGETS).sort()).toEqual([...SCENE_CUES].sort());
  });

  it.each(SCENE_CUES.filter((c) => c !== 'none'))('cueTarget(%s) names a node present in the GLBs', (c) => {
    const t = cueTarget(c);
    expect(t).not.toBeNull();
    expect(nodeNames).toContain(t!);
  });

  it('maps the fixed cues to the agreed nodes', () => {
    expect(cueTarget('talk')).toBe('Cue_Talk');
    expect(cueTarget('inspect')).toBe('Cue_Inspect');
    expect(cueTarget('imaging')).toBe('LightBox');
    expect(cueTarget('biopsy')).toBe('Desk');
    expect(cueTarget('none')).toBeNull();
  });

  it('palpation cues default to the RIGHT-side anchor', () => {
    expect(cueTarget('palpate_breast')).toBe('Cue_Breast_R');
    expect(cueTarget('palpate_axilla')).toBe('Cue_Axilla_R');
  });

  it('cueTargetForSide picks the requested side for palpation cues', () => {
    expect(cueTargetForSide('palpate_breast', 'L')).toBe('Cue_Breast_L');
    expect(cueTargetForSide('palpate_breast', 'R')).toBe('Cue_Breast_R');
    expect(cueTargetForSide('palpate_axilla', 'L')).toBe('Cue_Axilla_L');
    expect(cueTargetForSide('palpate_axilla', 'R')).toBe('Cue_Axilla_R');
    for (const s of ['L', 'R'] as const) {
      for (const c of SCENE_CUES.filter((x) => !x.startsWith('palpate_'))) {
        expect(cueTargetForSide(c, s)).toBe(cueTarget(c));
      }
    }
    for (const c of SCENE_CUES) {
      for (const s of ['L', 'R'] as const) {
        const t = cueTargetForSide(c as SceneCue, s);
        if (c === 'none') expect(t).toBeNull();
        else expect(nodeNames).toContain(t!);
      }
    }
  });

  it('cueHand: patient right (camera left) uses Hand_L; patient left uses Hand_R', () => {
    expect(cueHand('palpate_breast', 'R')).toBe('Hand_L');
    expect(cueHand('palpate_axilla', 'R')).toBe('Hand_L');
    expect(cueHand('palpate_breast', 'L')).toBe('Hand_R');
    expect(cueHand('palpate_axilla', 'L')).toBe('Hand_R');
    expect(cueHand('palpate_breast')).toBe('Hand_L'); // default side 'R'
    expect(cueHand('imaging')).toBe('Hand_R');
    expect(cueHand('biopsy')).toBe('Hand_L');
    expect(cueHand('talk')).toBeNull();
    expect(cueHand('inspect')).toBeNull();
    expect(cueHand('none')).toBeNull();
  });
});
