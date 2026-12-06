// The question box: a visible label (a placeholder vanishes as soon as you type), an example as a hint tied to
// the input, and a button that says what it does. The icon is decoration only.
import { useState, type FormEvent } from 'react';

export function AskForm({ onAsk, busy }: { onAsk: (q: string) => void; busy: boolean }) {
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim().length >= 3 && !busy) onAsk(q.trim());
  };
  return (
    <form onSubmit={submit}>
      <label htmlFor="question">Your question</label>
      <div className="ask">
        <input id="question" value={q} onChange={(e) => setQ(e.target.value)} aria-describedby="question-hint" autoComplete="off" />
        <button type="submit">
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M2 10 18 2l-4 16-3-6z" fill="currentColor" /></svg>
          {' '}Ask
        </button>
      </div>
      <p id="question-hint" className="hint">For example: When is my pension paid?</p>
    </form>
  );
}
