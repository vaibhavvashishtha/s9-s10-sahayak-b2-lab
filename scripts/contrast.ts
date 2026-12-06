// Checks every text/background pair in src/web/tokens.ts against WCAG 2.2: 4.5:1 for text, 3:1 for large text and
// for the outlines of controls (1.4.3, 1.4.11). jsdom can't render colour, so the gate checks the tokens instead.
// Usage: npx tsx scripts/contrast.ts   (exit code 1 if any pair fails)
import { colors, pairs } from '../src/web/tokens.js';

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export function ratio(fg: string, bg: string): number {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a! + 0.05) / (b! + 0.05);
}

export function contrastReport(): { lines: string[]; failed: number } {
  const lines: string[] = [];
  let failed = 0;
  for (const p of pairs) {
    const need = p.kind === 'text' ? 4.5 : 3;
    const r = ratio(colors[p.fg], colors[p.bg]);
    const ok = r >= need;
    if (!ok) failed++;
    lines.push(`${ok ? '✓' : '✗'} ${p.use.padEnd(36)} ${colors[p.fg]} on ${colors[p.bg]}  ${r.toFixed(2)}:1 (needs ${need}:1)`);
  }
  return { lines, failed };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { lines, failed } = contrastReport();
  console.log(lines.join('\n'));
  process.exit(failed ? 1 : 0);
}
