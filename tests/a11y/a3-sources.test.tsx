// @vitest-environment jsdom
// A3 · Every answer shows its sources as visible text, not behind hover (WCAG 1.4.13, 2.1.1; agency source rule)
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { askAndWait, setup, SOURCES } from './helpers.js';

describe('A3 sources', () => {
  it('A3 lists every source under a "Sources" heading, with title, section and a link', async () => {
    const { user } = setup();
    await askAndWait(user);
    const heading = screen.queryByRole('heading', { name: /sources/i });
    expect(heading, 'No heading named "Sources" near the answer').not.toBeNull();
    for (const s of SOURCES) {
      const link = screen.queryByRole('link', { name: new RegExp(`^${s.title}$`, 'i') });
      expect(link, `No link whose visible text names "${s.title}"`).not.toBeNull();
      expect(link!.getAttribute('href')).toBe(s.url);
      expect(link!.closest('[hidden], [aria-hidden="true"]'), 'The source is hidden').toBeNull();
      const item = link!.closest('li') ?? link!.parentElement!;
      expect(item.textContent, `The section "${s.section}" isn't shown as text`).toContain(s.section);
    }
  });

  it('A3 marks the answer with its source numbers', async () => {
    const { user } = setup();
    await askAndWait(user);
    const answer = screen.getByRole('region', { name: /answer/i });
    expect(within(answer).getAllByText(/\[\d\]|Source \d/).length).toBeGreaterThan(0);
  });
});
