// Fails (exit 1) if dist/ contains any *.pdf (case-insensitive) or any path containing "drafts".
import { readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../dist', import.meta.url));
if (!existsSync(root)) {
  console.error('check-dist: dist/ not found - run `npm run build` first');
  process.exit(1);
}

const bad = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, e.name);
    const rel = relative(root, full);
    if (/\.pdf$/i.test(e.name) || /drafts/i.test(rel)) bad.push(rel);
    if (e.isDirectory()) walk(full);
  }
};
walk(root);

if (bad.length) {
  console.error('check-dist: forbidden files in dist/:\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log('check-dist: OK');
