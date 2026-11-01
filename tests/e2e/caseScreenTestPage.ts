// Dev/e2e harness: case screen over the real 3D room with a fixture case (Task 8).
import fixture from '../fixtures/case_session.json?raw';
import { loadCase } from '../../src/data/caseLoader';
import { DEFAULT_TUNING } from '../../src/rules/tuning';
import { createExamRoom } from '../../src/scene/examRoom';
import { mountCaseScreen } from '../../src/ui/caseScreen';

declare global {
  interface Window {
    __case: { state: 'loading' | 'ready' | 'error'; error?: string };
  }
}
window.__case = { state: 'loading' };

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const ui = document.getElementById('ui') as HTMLElement;
const loaded = loadCase(JSON.parse(fixture));
if (!loaded.ok || loaded.data === null) {
  window.__case = { state: 'error', error: loaded.errors.join('; ') };
} else {
  const data = loaded.data;
  createExamRoom(canvas)
    .then((room) => {
      mountCaseScreen(ui, data, DEFAULT_TUNING, room, () => {}, { xp: 120, level: 2, title: 'พญ.' });
      (window as unknown as { __roomDbg: unknown }).__roomDbg = room;
      window.__case = { state: 'ready' };
    })
    .catch((err: unknown) => {
      window.__case = { state: 'error', error: String(err) };
    });
}
