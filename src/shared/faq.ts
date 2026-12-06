// Loads the approved answers and the guidance pages they cite (data/faq). Read-only at runtime.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';
import { Source } from './contract.js';

export interface ApprovedAnswer {
  id: string;
  match: string[][];
  sources: string[];
  answer: string;
}

const dir = resolve(import.meta.dirname, '../../data/faq');

export function loadSources(): Map<string, Source> {
  const rows = Source.array().parse(parse(readFileSync(join(dir, 'sources.yaml'), 'utf8')));
  return new Map(rows.map((s) => [s.id, s]));
}

export function loadAnswers(): ApprovedAnswer[] {
  return parse(readFileSync(join(dir, 'answers.yaml'), 'utf8')) as ApprovedAnswer[];
}

// An answer matches when the question contains at least one phrase from every group in `match`.
export function findAnswer(question: string, answers: ApprovedAnswer[]): ApprovedAnswer | null {
  const q = ` ${question.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ')} `;
  return answers.find((a) => a.match.every((group) => group.some((p) => q.includes(` ${p}`)))) ?? null;
}
