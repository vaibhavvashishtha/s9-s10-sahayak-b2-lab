// The question box. (Prototype: placeholder instead of a label, and an icon-only send button.)
import { useState, type FormEvent } from 'react';

export function AskForm({ onAsk, busy }: { onAsk: (q: string) => void; busy: boolean }) {
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim().length >= 3 && !busy) onAsk(q.trim());
  };
  return (
    <form className="ask" onSubmit={submit}>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your pension" />
      <button type="submit">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 10 18 2l-4 16-3-6z" fill="currentColor" /></svg>
      </button>
    </form>
  );
}
