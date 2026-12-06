// npm run budget (stretch): builds the app and checks the JavaScript a resident downloads on first visit.
// Budget: 100 KB of JavaScript and CSS, gzipped: under a second at 3G download speeds, and little for an old phone to parse.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const BUDGET_KB = 100;
const root = resolve(import.meta.dirname, '..');
execFileSync('npx', ['vite', 'build', '--logLevel', 'warn'], { cwd: root, stdio: 'inherit' });
const dir = join(root, 'dist/web/assets');
let total = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') || f.endsWith('.css'))) {
  const kb = gzipSync(readFileSync(join(dir, f))).length / 1024;
  total += kb;
  console.log(`${f.padEnd(32)} ${kb.toFixed(1)} KB gzipped`);
}
console.log(`\nTotal ${total.toFixed(1)} KB of ${BUDGET_KB} KB`);
console.log(total <= BUDGET_KB ? '✓ WITHIN BUDGET' : '✗ OVER BUDGET');
process.exit(total <= BUDGET_KB ? 0 : 1);
