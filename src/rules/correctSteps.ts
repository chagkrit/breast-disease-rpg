// Ordered list of the steps a case requires (summary screen "ขั้นตอนที่ควรทำ"). Pure logic, no UI.
import type { CaseData, CaseOption, Stage } from '../data/caseTypes';

const STAGE_ORDER: readonly Stage[] = ['history', 'exam', 'order', 'diagnosis', 'treatment'];

/** `required` options by stage, then by `requires_before` inside a stage; ties keep JSON order. Cycles/unknown ids fall back to JSON order. */
export function correctSteps(data: CaseData): CaseOption[] {
  const out: CaseOption[] = [];
  for (const stage of STAGE_ORDER) {
    const pending = data.options.filter((o) => o.stage === stage && o.tag === 'required');
    const ids = new Set(pending.map((o) => o.id));
    const placed = new Set<string>();
    while (pending.length > 0) {
      let at = pending.findIndex((o) => (o.requires_before ?? []).every((id) => !ids.has(id) || placed.has(id)));
      if (at < 0) at = 0; // cycle: take the first in JSON order
      const [o] = pending.splice(at, 1);
      if (o === undefined) break;
      placed.add(o.id);
      out.push(o);
    }
  }
  return out;
}
