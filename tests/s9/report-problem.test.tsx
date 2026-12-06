// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { AnswerClient } from '../../src/web/api.js';
import { ReportProblem } from '../../src/web/ReportProblem.js';
import type { ReportRequest } from '../../src/shared/contract.js';

afterEach(cleanup);

function client(fail = false) {
  const sent: ReportRequest[] = [];
  const c: AnswerClient = {
    ask: async () => {},
    report: async (r) => { if (fail) throw new Error('down'); sent.push(r); return { reviewId: 'rev-1', message: 'Thank you. A member of staff will check this answer within 2 working days.' }; },
  };
  return { c, sent };
}

describe('ReportProblem', () => {
  it('sends the chosen reason for this answer and shows the confirmation', async () => {
    const { c, sent } = client();
    const user = userEvent.setup();
    render(<ReportProblem answerId="ans-0007" client={c} />);
    await user.click(screen.getByRole('button', { name: /report a problem/i }));
    await user.click(screen.getByRole('radio', { name: "It's wrong" }));
    await user.click(screen.getByRole('button', { name: 'Send report' }));
    expect(sent).toEqual([{ answerId: 'ans-0007', reason: 'wrong' }]);
    expect(screen.getByRole('status').textContent).toMatch(/within 2 working days/);
  });

  it('asks for a reason instead of sending an empty report', async () => {
    const { c, sent } = client();
    const user = userEvent.setup();
    render(<ReportProblem answerId="ans-0007" client={c} />);
    await user.click(screen.getByRole('button', { name: /report a problem/i }));
    await user.click(screen.getByRole('button', { name: 'Send report' }));
    expect(sent).toEqual([]);
    expect(screen.getByRole('alert').textContent).toMatch(/choose/i);
  });
});
