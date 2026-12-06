// @vitest-environment jsdom
// A5 · Report a problem: a button, a labelled choice of reasons, and a confirmation announced as a status (WCAG 4.1.3)
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { askAndWait, RECEIPT, setup } from './helpers.js';

describe('A5 report a problem', () => {
  it('A5 sends the report for this answer and confirms it in a status message', async () => {
    const { user, reports } = setup();
    await askAndWait(user);
    await user.click(screen.getByRole('button', { name: /report a problem/i }));
    expect(screen.getByRole('group', { name: /what is wrong/i })).toBeTruthy();
    await user.click(screen.getByRole('radio', { name: /out of date/i }));
    await user.click(screen.getByRole('button', { name: /send report/i }));
    expect(reports).toEqual([{ answerId: 'ans-0042', reason: 'out_of_date' }]);
    await waitFor(() => expect(screen.getAllByRole('status').map((s) => s.textContent).join(' ')).toContain(RECEIPT));
  });
});
