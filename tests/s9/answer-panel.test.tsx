// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnswerPanel } from '../../src/web/AnswerPanel.js';
import { httpClient } from '../../src/web/api.js';
import { initial, reduce, type AnswerState } from '../../src/web/useAnswer.js';

describe('answer state and panel', () => {
  it('collects sources, then words, then done', () => {
    let s: AnswerState = { ...initial, status: 'waiting' };
    s = reduce(s, { type: 'source', answerId: 'a1', source: { id: 'S', title: 'T', section: 'Sec', url: 'https://x.example/', updated: '2026-01-01' } });
    s = reduce(s, { type: 'token', text: 'Hello ' });
    s = reduce(s, { type: 'token', text: 'there.' });
    s = reduce(s, { type: 'done', answerId: 'a1' });
    expect(s).toMatchObject({ status: 'done', answerId: 'a1', text: 'Hello there.' });
    expect(s.sources).toHaveLength(1);
  });

  it('shows nothing before a question, and the text once it arrives', () => {
    const { container, rerender } = render(<AnswerPanel state={initial} client={httpClient} />);
    expect(container.textContent).toBe('');
    rerender(<AnswerPanel state={{ ...initial, status: 'done', answerId: 'a1', text: 'Pensions are paid monthly.' }} client={httpClient} />);
    expect(within(screen.getByRole('region', { name: 'Answer' })).getByText('Pensions are paid monthly.')).toBeTruthy();
  });
});
