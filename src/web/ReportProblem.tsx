// "Report a problem with this answer": the resident picks what is wrong and the answer goes to staff for review.
// No free-text box: residents would type identifiers into it, and the reason plus the logged answer is enough.
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { ReportReason } from '../shared/contract.js';
import type { AnswerClient } from './api.js';

const REASONS: { value: ReportReason; label: string }[] = [
  { value: 'wrong', label: "It's wrong" },
  { value: 'out_of_date', label: "It's out of date" },
  { value: 'unclear', label: "It's hard to understand" },
  { value: 'other', label: 'Something else' },
];

export function ReportProblem({ answerId, client }: { answerId: string; client: AnswerClient }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const firstChoice = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);

  // Keyboard and focus (WCAG 2.4.3): opening the form moves focus into it; Escape closes it and returns focus to
  // the button; after sending, focus goes to the confirmation, because the form it was in has gone.
  useEffect(() => { if (open) firstChoice.current?.focus(); }, [open]);
  useEffect(() => { if (receipt) confirmation.current?.focus(); }, [receipt]);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); opener.current?.focus(); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason) { setError('Choose what is wrong with the answer.'); return; }
    try {
      const r = await client.report({ answerId, reason });
      setReceipt(r.message);
      setOpen(false);
    } catch {
      setError("We couldn't send your report. Please try again.");
    }
  };

  return (
    <div className="report">
      {!receipt && (
        <button ref={opener} type="button" aria-expanded={open} aria-controls="report-form" onClick={() => setOpen((o) => !o)}>
          Report a problem with this answer
        </button>
      )}
      {open && !receipt && (
        <form id="report-form" onSubmit={submit} onKeyDown={onKeyDown} aria-labelledby="report-heading">
          <h2 id="report-heading">Report a problem</h2>
          <fieldset>
            <legend>What is wrong with this answer?</legend>
            {REASONS.map((r, i) => (
              <label key={r.value} className="choice">
                <input ref={i === 0 ? firstChoice : undefined} type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => { setReason(r.value); setError(null); }} />
                {' '}{r.label}
              </label>
            ))}
          </fieldset>
          <p className="hint">We send this answer and your reason to staff. Please don't add personal details.</p>
          {error && <p role="alert">{error}</p>}
          <button type="submit">Send report</button>
        </form>
      )}
      <p role="status" className="confirm" ref={confirmation} tabIndex={-1}>{receipt ?? ''}</p>
    </div>
  );
}
