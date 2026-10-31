// Scene cue → anchor-node mapping for the 3D exam room (Task 7).
// Node names come from the Task 6 GLBs (public/models/room.glb, patient.glb).
// Coordinate contract: the patient's LEFT is +X, which is the camera's RIGHT.
import type { SceneCue } from '../data/caseTypes';

/** Patient side for palpation cues: 'L' = patient's left (+X), 'R' = patient's right (-X). */
export type Side = 'L' | 'R';

/** Name of a first-person hand node in hands_*.glb. */
export type HandName = 'Hand_L' | 'Hand_R';

/** Default side used when a palpation cue is given without one. */
export const DEFAULT_SIDE: Side = 'R';

/**
 * Anchor node per cue. Palpation cues hold one anchor per side; the others are
 * side-independent. `null` means "no anchor" (cue 'none').
 */
export const CUE_TARGETS: Readonly<Record<SceneCue, string | { L: string; R: string } | null>> = {
  talk: 'Cue_Talk',
  inspect: 'Cue_Inspect',
  palpate_breast: { L: 'Cue_Breast_L', R: 'Cue_Breast_R' },
  palpate_axilla: { L: 'Cue_Axilla_L', R: 'Cue_Axilla_R' },
  imaging: 'LightBox',
  biopsy: 'Desk',
  none: null,
};

/**
 * Anchor node name for a cue and a patient side. Side only matters for the two
 * palpation cues; for every other cue it is ignored.
 */
export function cueTargetForSide(cue: SceneCue, side: Side): string | null {
  const t = CUE_TARGETS[cue];
  if (t === null || typeof t === 'string') return t;
  return t[side];
}

/**
 * Anchor node name for a cue (brief's signature). Palpation cues return the
 * RIGHT-side anchor ('Cue_Breast_R' / 'Cue_Axilla_R'); 'none' returns null.
 */
export function cueTarget(cue: SceneCue): string | null {
  return cueTargetForSide(cue, DEFAULT_SIDE);
}

/**
 * Which first-person hand reaches for a cue, or null when no hand moves
 * ('talk', 'inspect', 'none'). The patient's right side is on the camera's LEFT,
 * so it is reached by Hand_L; the LightBox (+X) by Hand_R; the Desk (-X) by Hand_L.
 */
export function cueHand(cue: SceneCue, side: Side = DEFAULT_SIDE): HandName | null {
  switch (cue) {
    case 'palpate_breast':
    case 'palpate_axilla':
      return side === 'R' ? 'Hand_L' : 'Hand_R';
    case 'imaging':
      return 'Hand_R';
    case 'biopsy':
      return 'Hand_L';
    default:
      return null;
  }
}
