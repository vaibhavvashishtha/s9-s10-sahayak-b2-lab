// @vitest-environment jsdom
// A6 · Keyboard: every action is reachable with Tab, in a sensible order; Escape closes the report form and puts
// focus back on the button that opened it (WCAG 2.1.1, 2.4.3)
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { askAndWait, setup, SOURCES } from './helpers.js';

describe('A6 keyboard', () => {
  it('A6 Tab reaches the question, the sources and the report button, in that order', async () => {
    const { user } = setup();
    await askAndWait(user);
    (document.activeElement as HTMLElement | null)?.blur();
    const order: string[] = [];
    for (let i = 0; i < 8; i++) {
      await user.tab();
      const el = document.activeElement as HTMLElement;
      order.push(`${el.tagName.toLowerCase()}:${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}`);
    }
    const at = (re: RegExp) => order.findIndex((o) => re.test(o));
    expect(at(/^input/), `Tab order: ${order.join(' → ')}`).toBeGreaterThanOrEqual(0);
    expect(at(new RegExp(SOURCES[0]!.title, 'i')), `Tab order: ${order.join(' → ')}`).toBeGreaterThan(at(/^input/));
    expect(at(/report a problem/i), `Tab order: ${order.join(' → ')}`).toBeGreaterThan(at(new RegExp(SOURCES[0]!.title, 'i')));
  });

  it('A6 Escape closes the report form and returns focus to "Report a problem"', async () => {
    const { user } = setup();
    await askAndWait(user);
    const button = screen.getByRole('button', { name: /report a problem/i });
    button.focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('group', { name: /what is wrong/i })).not.toBeNull();
    expect(document.activeElement, 'Focus should move into the form when it opens').not.toBe(button);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: /what is wrong/i })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /report a problem/i }));
  });
});
