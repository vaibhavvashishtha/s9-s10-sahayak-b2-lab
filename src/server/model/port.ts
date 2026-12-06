// The port every answer model implements. The scripted model is the only one in the lab; a hosted model would be
// another adapter behind the same interface (and would go through the Session 7 grounding pipeline first).
import type { Source } from '../../shared/contract.js';

export interface Generation {
  answerId: string;
  sources: Source[]; // known before the first word: the answer is composed from these
  tokens: AsyncIterable<string>; // the answer, word by word, each with its trailing space
}

export interface AnswerModel {
  // null when no approved guidance covers the question: the assistant must not answer from nowhere.
  answer(question: string): Generation | null;
}
