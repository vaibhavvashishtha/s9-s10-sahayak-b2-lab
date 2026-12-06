// Shows the answer. (Prototype: the whole card is a polite live region, so a screen reader reads the answer when
// it appears. No sources are shown and there is no way to report a problem.)
import type { AnswerClient } from './api.js';
import type { AnswerState } from './useAnswer.js';

export function AnswerPanel({ state }: { state: AnswerState; client: AnswerClient }) {
  if (state.status === 'idle') return null;
  return (
    <section className="answer" aria-label="Answer">
      <div aria-live="polite">
        {state.status === 'waiting' && <p className="status">Looking for an answer…</p>}
        {state.status === 'error' && <p>{state.error}</p>}
        {state.text && <p>{state.text}</p>}
      </div>
    </section>
  );
}
