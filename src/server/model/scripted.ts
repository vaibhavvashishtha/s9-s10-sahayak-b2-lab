// Scripted model: returns the approved answer for a question word by word, paced by the timing profile.
// No API key, no network, the same words every run: latency and screen-reader numbers are repeatable.
import { findAnswer, loadAnswers, loadSources, type ApprovedAnswer } from '../../shared/faq.js';
import type { Source } from '../../shared/contract.js';
import { sleep, type Profile } from '../profile.js';
import type { AnswerModel, Generation } from './port.js';

export class ScriptedModel implements AnswerModel {
  private answers: ApprovedAnswer[] = loadAnswers();
  private sources: Map<string, Source> = loadSources();
  private next = 1;

  constructor(private profile: Profile) {}

  answer(question: string): Generation | null {
    const found = findAnswer(question, this.answers);
    if (!found) return null;
    const words = found.answer.split(/\s+/).filter(Boolean);
    const profile = this.profile;
    return {
      answerId: `ans-${String(this.next++).padStart(4, '0')}`,
      sources: found.sources.map((id) => {
        const s = this.sources.get(id);
        if (!s) throw new Error(`Answer ${found.id} cites unknown source ${id}`);
        return s;
      }),
      tokens: (async function* () {
        await sleep(profile.firstTokenMs);
        for (let i = 0; i < words.length; i++) {
          if (i > 0) await sleep(profile.msPerToken);
          yield i < words.length - 1 ? `${words[i]} ` : words[i]!;
        }
      })(),
    };
  }
}
