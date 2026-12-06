// Shows the answer, its sources and, once it is complete, a way to report a problem with it. The text streams in visibly, but it is not a live region: a screen reader hears it through
// <Announcer> (outside the busy section) one sentence at a time. aria-busy tells assistive technology the answer is still being written.
import { Announcer } from './Announcer.js';
import { CitationPanel, SourceMarkers } from './CitationPanel.js';
import type { AnswerClient } from './api.js';
import { ReportProblem } from './ReportProblem.js';
import type { AnswerState } from './useAnswer.js';

export function AnswerPanel({ state, client }: { state: AnswerState; client: AnswerClient }) {
  if (state.status === 'idle') return null;
  const busy = state.status === 'waiting' || state.status === 'streaming';
  return (
    <>
      <Announcer state={state} />
      <section className="answer" aria-label="Answer" aria-busy={busy}>
      {state.status === 'waiting' && <p className="status">Looking for an answer…</p>}
      {state.status === 'error' && <p>{state.error}</p>}
      {state.text && <p>{state.text}{state.status === 'done' && <> <SourceMarkers sources={state.sources} /></>}</p>}
      <CitationPanel sources={state.sources} />
      {state.status === 'done' && state.answerId && <ReportProblem key={state.answerId} answerId={state.answerId} client={client} />}
      </section>
    </>
  );
}
