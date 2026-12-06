// What a screen reader hears while an answer streams. The visible answer is NOT a live region (it would be read
// word by word). This visually hidden status region gets the answer one finished sentence at a time, then a short
// "answer complete" message. WCAG 4.1.3 (status messages).
import { useEffect, useRef, useState } from 'react';
import type { AnswerState } from './useAnswer.js';

// Sentences that are complete: everything up to the last ". ", "? " or "! " (or the end, once done).
export function completeSentences(text: string, done: boolean): string[] {
  const parts = text.split(/(?<=[.?!])\s+/);
  const finished = done ? parts : parts.slice(0, -1);
  return finished.map((s) => s.trim()).filter(Boolean);
}

export function Announcer({ state }: { state: AnswerState }) {
  const [message, setMessage] = useState('');
  const spoken = useRef(0);
  const announcedDone = useRef<string | null>(null);

  useEffect(() => {
    if (state.status === 'waiting') {
      spoken.current = 0;
      announcedDone.current = null;
      setMessage('Looking for an answer.');
      return;
    }
    if (state.status === 'error') { setMessage(state.error ?? 'Something went wrong.'); return; }
    const done = state.status === 'done';
    const sentences = completeSentences(state.text, done);
    const fresh = sentences.slice(spoken.current);
    spoken.current = sentences.length;
    if (done && announcedDone.current !== state.answerId) {
      // The last sentence and the end of the answer go out together: one update, not two in a row.
      announcedDone.current = state.answerId;
      const n = state.sources.length;
      setMessage([...fresh, `Answer complete. ${n} ${n === 1 ? 'source' : 'sources'} listed below.`].join(' '));
    } else if (fresh.length > 0) {
      setMessage(fresh.join(' '));
    }
  }, [state]);

  return <div role="status" aria-live="polite" className="visually-hidden">{message}</div>;
}
