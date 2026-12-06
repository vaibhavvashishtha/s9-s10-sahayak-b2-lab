// npm run latency: measures what a resident waits for, on the 3G profile, before and after streaming.
// For five questions it times the prototype (POST /api/ask, wait for the whole answer) and the stream
// (GET /api/ask/stream), from the moment the question is sent:
//   first source   — when the answer's source is on screen
//   first sentence — when the first full sentence can be read (perceived wait)
//   complete       — when the last word arrives
// `-- --write` saves the table to docs/s9/latency.md. Usage: npm run latency [-- --profile fast] [-- --write]
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { StreamEvent } from '../src/shared/contract.js';
import { buildApp } from '../src/server/app.js';
import { profileFrom } from '../src/server/profile.js';

const args = process.argv.slice(2);
const profile = profileFrom(args.includes('--profile') ? args[args.indexOf('--profile') + 1] : '3g');
const QUESTIONS = [
  'When is my pension paid each month?',
  'My pension has not come this month',
  'How do I submit my life certificate?',
  'How do I change my bank account for pension?',
  'Will my pension increase with dearness relief?',
];

interface Timing { firstSource: number | null; firstSentence: number | null; complete: number | null }

const { app } = await buildApp({ profile });
await app.listen({ port: 0, host: '127.0.0.1' });
const addr = app.server.address();
const base = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;

async function waitThenDisplay(q: string): Promise<Timing> {
  const t0 = performance.now();
  const res = await fetch(`${base}/api/ask`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: q }) });
  await res.json();
  const t = performance.now() - t0;
  return { firstSource: null, firstSentence: t, complete: t }; // the prototype shows no source at all
}

async function streamed(q: string): Promise<Timing | 'missing'> {
  const t0 = performance.now();
  const res = await fetch(`${base}/api/ask/stream?q=${encodeURIComponent(q)}`);
  if (res.status === 404) return 'missing';
  if (!res.ok || !res.body) throw new Error(`stream returned ${res.status}`);
  const timing: Timing = { firstSource: null, firstSentence: null, complete: null };
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buf = '';
  let text = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += value;
    let i;
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const data = buf.slice(0, i).split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('\n');
      buf = buf.slice(i + 2);
      if (!data) continue;
      const e = StreamEvent.parse(JSON.parse(data));
      const now = performance.now() - t0;
      if (e.type === 'source' && timing.firstSource === null) timing.firstSource = now;
      if (e.type === 'token') { text += e.text; if (timing.firstSentence === null && /[.?!](\s|$)/.test(text)) timing.firstSentence = now; }
      if (e.type === 'done') timing.complete = now;
    }
  }
  return timing;
}

const runs = await Promise.all(QUESTIONS.map(async (q) => {
  const [before, after] = await Promise.all([waitThenDisplay(q), streamed(q)]);
  return { q, before, after };
}));
await app.close();

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]!; };
const sec = (ms: number | null) => (ms === null ? '—' : `${(ms / 1000).toFixed(1)} s`);
const lines: string[] = [];
lines.push(`Profile: ${profile.name} (first byte ${profile.firstByteMs} ms, model first word ${profile.firstTokenMs} ms, ${profile.msPerToken} ms a word)`);
lines.push('');
lines.push('| Question | Before: first sentence | After: first source | After: first sentence | After: complete |');
lines.push('| --- | --- | --- | --- | --- |');
const missing = runs.some((r) => r.after === 'missing');
for (const r of runs) {
  const a = r.after === 'missing' ? null : r.after;
  lines.push(`| ${r.q} | ${sec(r.before.firstSentence)} | ${sec(a?.firstSource ?? null)} | ${sec(a?.firstSentence ?? null)} | ${sec(a?.complete ?? null)} |`);
}
const before = median(runs.map((r) => r.before.firstSentence!));
lines.push('');
if (missing) {
  lines.push(`Median wait before anything readable: ${sec(before)} (wait-then-display).`);
  lines.push('Streaming: GET /api/ask/stream is not implemented yet.');
} else {
  const after = median(runs.map((r) => (r.after as Timing).firstSentence!));
  const complete = median(runs.map((r) => (r.after as Timing).complete!));
  const cut = Math.round((1 - after / before) * 100);
  lines.push(`Median perceived wait (first readable sentence): ${sec(before)} → ${sec(after)}, ${cut}% less.`);
  lines.push(`Median time to the last word: ${sec(before)} → ${sec(complete)} (streaming doesn't make the answer faster; it makes the wait shorter).`);
}
console.log(lines.join('\n'));

if (args.includes('--write')) {
  const file = join(resolve(import.meta.dirname, '..'), 'docs/s9/latency.md');
  writeFileSync(file, `# Perceived latency: measured, not assumed\n\nFrom \`npm run latency -- --write\` on ${new Date().toISOString().slice(0, 10)}. ` +
    `Each question is sent once to the prototype route and once to the stream, at the same time.\n\n${lines.join('\n')}\n\n` +
    `## What this shows and what it doesn't\n\n[Fill in: what the numbers prove for Rohan, and what they don't (a simulated profile, a scripted model, five questions, no real devices).]\n`);
  console.log(`\nWrote ${file}`);
}
