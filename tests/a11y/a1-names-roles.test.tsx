// @vitest-environment jsdom
// A1 · Names, roles and labels (WCAG 1.3.1, 2.5.3, 3.3.2, 4.1.2)
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { askAndWait, axeViolations, controlsWithoutVisibleLabel, setup } from './helpers.js';

describe('A1 names, roles and labels', () => {
  it('A1 the question box has a visible label, not just a placeholder', () => {
    setup();
    expect(controlsWithoutVisibleLabel(), 'Give each input a <label> (a placeholder disappears as soon as you type)').toEqual([]);
  });

  it('A1 no axe violations before a question', async () => {
    setup();
    const v = await axeViolations();
    expect(v, v.join(' | ')).toEqual([]);
  });

  it('A1 no axe violations with an answer on screen', async () => {
    const { user } = setup();
    await askAndWait(user);
    const v = await axeViolations();
    expect(v, v.join(' | ')).toEqual([]);
  });

  it('A1 no axe violations with the report form open', async () => {
    const { user } = setup();
    await askAndWait(user);
    const report = screen.queryByRole('button', { name: /report a problem/i });
    expect(report, 'No "Report a problem" button (see A5)').not.toBeNull();
    fireEvent.click(report!);
    const v = await axeViolations();
    expect(v, v.join(' | ')).toEqual([]);
    expect(controlsWithoutVisibleLabel()).toEqual([]);
  });
});
