// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import type { AnswerClient } from '../../src/web/api.js';
import { ReportProblem } from '../../src/web/ReportProblem.js';

afterEach(cleanup);
const c: AnswerClient = { ask: async () => {}, report: async () => ({ reviewId: 'rev-1', message: 'Thank you.' }) };

describe('ReportProblem focus', () => {
  it('moves focus into the form, and Escape brings it back to the button', async () => {
    const user = userEvent.setup();
    render(<ReportProblem answerId="a1" client={c} />);
    const button = screen.getByRole('button', { name: /report a problem/i });
    button.focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: "It's wrong" }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('group')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('puts focus on the confirmation after sending', async () => {
    const user = userEvent.setup();
    render(<ReportProblem answerId="a1" client={c} />);
    await user.click(screen.getByRole('button', { name: /report a problem/i }));
    await user.keyboard(' ');
    await user.click(screen.getByRole('button', { name: 'Send report' }));
    expect(document.activeElement).toBe(screen.getByRole('status'));
  });
});
