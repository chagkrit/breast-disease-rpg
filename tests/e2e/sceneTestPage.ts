// Dev/e2e harness for the 3D exam room (loaded only by scene-test.html).
// Exposes window.__room for Playwright: { state, room, error }.
import { createExamRoom, type ExamRoom } from '../../src/scene/examRoom';
import type { DoctorGender } from '../../src/rules/profile';

declare global {
  interface Window {
    __room: { state: 'loading' | 'ready' | 'null' | 'error'; room: ExamRoom | null; error?: string };
    /** Scratch slot for e2e (a pending playCue promise). */
    __cue?: Promise<void>;
  }
}

window.__room = { state: 'loading', room: null };
const params = new URLSearchParams(location.search);
const gender = (params.get('gender') === 'female' ? 'female' : 'male') as DoctorGender;
const canvas = document.getElementById('scene') as HTMLCanvasElement;

createExamRoom(canvas, { gender })
  .then((room) => {
    window.__room = { state: room ? 'ready' : 'null', room };
  })
  .catch((err: unknown) => {
    window.__room = { state: 'error', room: null, error: String(err) };
  });
