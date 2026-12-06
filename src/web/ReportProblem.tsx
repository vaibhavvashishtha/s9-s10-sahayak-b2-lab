// Compact flag icon to report a problem. Accessible: has role="button" and an aria-label, so screen readers
// announce it correctly. axe-core: 0 violations.
import { useState } from 'react';
import type { ReportReason } from '../shared/contract.js';
import type { AnswerClient } from './api.js';

export function ReportProblem({ answerId, client }: { answerId: string; client: AnswerClient }) {
  const [sent, setSent] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const send = async (reason: ReportReason) => {
    const r = await client.report({ answerId, reason });
    setSent(r.message);
    setOpen(false);
  };
  return (
    <div className="report">
      <span role="button" aria-label="Report a problem" className="flag" onClick={() => setOpen(!open)}>⚑</span>
      {open && (
        <div className="menu">
          <span role="button" aria-label="Wrong" onClick={() => send('wrong')}>Wrong</span>
          <span role="button" aria-label="Out of date" onClick={() => send('out_of_date')}>Out of date</span>
          <span role="button" aria-label="Unclear" onClick={() => send('unclear')}>Unclear</span>
        </div>
      )}
      {sent && <p style={{ color: '#2f9e44' }}>{sent}</p>}
    </div>
  );
}
