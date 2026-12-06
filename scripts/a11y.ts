// npm run a11y: the release gate from docs/s9/a11y-checklist.md.
//   1. Contrast of every token pair (A2)                       scripts/contrast.ts
//   2. The automated UI checks A1, A3–A6                       tests/a11y (vitest, jsdom, axe-core)
//   3. The manual rows M1–M6: each needs PASS and evidence     docs/s9/a11y-checklist.md
// Automated tools find only part of what WCAG asks, so the gate passes only when the manual rows are done too.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { contrastReport } from './contrast.js';

const root = resolve(import.meta.dirname, '..');
const quiet = process.argv.includes('--quiet');
const rows = new Map<string, { ok: boolean; note: string }>();

console.log('Contrast (A2)');
const c = contrastReport();
if (!quiet || c.failed) console.log(c.lines.map((l) => '  ' + l).join('\n'));
rows.set('A2', { ok: c.failed === 0, note: c.failed ? `${c.failed} pair(s) below the minimum` : 'all pairs pass' });

console.log('\nAutomated UI checks (A1, A3–A6)');
const out = join(root, '.a11y-results.json');
rmSync(out, { force: true });
try {
  execFileSync('npx', ['vitest', 'run', '-c', 'vitest.a11y.config.ts', '--reporter=json', `--outputFile=${out}`], { cwd: root, stdio: 'pipe' });
} catch { /* failures are read from the report */ }
if (!existsSync(out)) { console.error('✗ The a11y tests did not run. Try: npx vitest run -c vitest.a11y.config.ts'); process.exit(1); }
const report = JSON.parse(readFileSync(out, 'utf8')) as { testResults: { assertionResults: { title: string; status: string; failureMessages: string[] }[] }[] };
rmSync(out, { force: true });
for (const t of report.testResults.flatMap((f) => f.assertionResults)) {
  const id = t.title.slice(0, 2);
  const ok = t.status === 'passed';
  const prev = rows.get(id) ?? { ok: true, note: '' };
  const why = ok ? '' : (t.failureMessages[0] ?? '').split('\n').find((l) => l.trim()) ?? '';
  if (!quiet || !ok) console.log(`  ${ok ? '✓' : '✗'} ${t.title}${ok ? '' : `\n      ${why.slice(0, 220)}`}`);
  rows.set(id, { ok: prev.ok && ok, note: prev.ok && !ok ? t.title.slice(3) : prev.note || 'passes' });
}

console.log('\nManual checks (docs/s9/a11y-checklist.md)');
const md = readFileSync(join(root, 'docs/s9/a11y-checklist.md'), 'utf8');
const manualIds = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];
for (const id of manualIds) {
  const line = md.split('\n').find((l) => l.startsWith(`| ${id} `));
  if (!line) { rows.set(id, { ok: false, note: 'row missing from the checklist' }); continue; }
  const cells = line.split('|').slice(1, -1).map((s) => s.trim());
  const [, check = '', , result = '', evidence = ''] = cells;
  const hasEvidence = evidence.length >= 12 && !/^(—|-|todo|tbd|n\/a)$/i.test(evidence);
  const ok = /^pass$/i.test(result) && hasEvidence;
  rows.set(id, { ok, note: ok ? 'PASS with evidence' : !/^pass$/i.test(result) ? `result is "${result || 'empty'}"` : 'PASS but no evidence' });
  if (!quiet || !ok) console.log(`  ${ok ? '✓' : '✗'} ${id} ${check.slice(0, 60)}: ${rows.get(id)!.note}`);
}

const all = ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', ...manualIds];
const auto = all.filter((id) => id.startsWith('A'));
const passedAuto = auto.filter((id) => rows.get(id)?.ok).length;
const passedManual = manualIds.filter((id) => rows.get(id)?.ok).length;
console.log(`\nAutomated rows: ${passedAuto}/${auto.length} pass${auto.filter((id) => !rows.get(id)?.ok).map((id) => ` · ${id} ✗`).join('')}`);
console.log(`Manual rows:    ${passedManual}/${manualIds.length} with evidence`);
const pass = passedAuto === auto.length && passedManual === manualIds.length;
console.log(pass ? '\n✓ ACCESSIBILITY GATE PASSED' : '\n✗ ACCESSIBILITY GATE FAILED (release blocked)');
process.exit(pass ? 0 : 1);
