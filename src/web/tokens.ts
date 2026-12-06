// Design tokens: every colour the interface uses, and every text/background pair it draws.
// scripts/contrast.ts checks each pair in `pairs` against WCAG 2.2 (4.5:1 for body text, 3:1 for large text and
// for the outlines of controls). main.tsx writes `colors` into CSS variables, so styles.css never hard-codes one.
export const colors = {
  page: '#ffffff',
  surface: '#f4f6f8',
  text: '#1f2933',
  muted: '#56606b',
  accent: '#0b5cad',
  onAccent: '#ffffff',
  link: '#0b5cad',
  border: '#7b8794',
  focus: '#0b5cad',
  success: '#1d6b30',
};

export type ColorName = keyof typeof colors;

export interface Pair {
  use: string; // where the pair appears, for the report
  fg: ColorName;
  bg: ColorName;
  kind: 'text' | 'large-text' | 'non-text'; // 4.5:1, 3:1, 3:1
}

export const pairs: Pair[] = [
  { use: 'Body text', fg: 'text', bg: 'page', kind: 'text' },
  { use: 'Hint and status text', fg: 'muted', bg: 'page', kind: 'text' },
  { use: 'Answer text on the answer card', fg: 'text', bg: 'surface', kind: 'text' },
  { use: 'Source details on the answer card', fg: 'muted', bg: 'surface', kind: 'text' },
  { use: 'Links to sources', fg: 'link', bg: 'surface', kind: 'text' },
  { use: 'Ask button label', fg: 'onAccent', bg: 'accent', kind: 'text' },
  { use: 'Input border', fg: 'border', bg: 'page', kind: 'non-text' },
  { use: 'Focus ring', fg: 'focus', bg: 'page', kind: 'non-text' },
  { use: 'Confirmation text', fg: 'success', bg: 'surface', kind: 'text' },
];

export function cssVariables(): string {
  return Object.entries(colors).map(([k, v]) => `--${k}: ${v};`).join(' ');
}
