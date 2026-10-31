// Entry point: wires the real dependencies into the game flow (src/game.ts).
// Owns the storage instance (safeStorage() once, shared by progress + profile)
// and the exam room lifetime (create here, dispose through the room handle).
import { runGame } from './game';
import { safeStorage } from './rules/progress';
import { createExamRoom, type ExamRoom } from './scene/examRoom';

const ui = document.getElementById('ui');
if (!ui) throw new Error('#ui missing');
const uiRoot: HTMLElement = ui;

const storage = safeStorage();

function fetchJson(url: string): Promise<unknown> {
  return fetch(`${import.meta.env.BASE_URL}${url}`).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<unknown>;
  });
}

/** Every room gets a fresh canvas (a disposed WebGL canvas cannot be reliably reused). */
async function createRoom(): Promise<ExamRoom | null> {
  const canvas = document.createElement('canvas');
  canvas.id = 'scene';
  uiRoot.before(canvas);
  const room = await createExamRoom(canvas);
  if (room === null) {
    canvas.remove();
    return null;
  }
  const inner = room.dispose.bind(room);
  room.dispose = () => {
    inner();
    try {
      (canvas.getContext('webgl2') ?? canvas.getContext('webgl'))?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // best effort: releasing the GL context early is an optimisation only
    }
    canvas.remove();
  };
  return room;
}

void runGame({ ui: uiRoot, storage, fetchJson, createRoom });
