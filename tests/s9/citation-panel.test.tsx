// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AnswerPanel } from '../../src/web/AnswerPanel.js';
import { httpClient } from '../../src/web/api.js';
import { initial, type AnswerState } from '../../src/web/useAnswer.js';

afterEach(cleanup);
const src = { id: 'SPS-PAY-01', title: 'Pension payment dates', section: 'Monthly payment schedule', url: 'https://pensions.example.gov.in/guidance/payments#schedule', updated: '2026-09-15' };

describe('CitationPanel', () => {
  it('shows the source before the first word arrives', () => {
    const s: AnswerState = { ...initial, status: 'waiting', answerId: 'a1', sources: [src] };
    render(<AnswerPanel state={s} client={httpClient} />);
    const list = screen.getByRole('region', { name: 'Sources' });
    expect(within(list).getByRole('link', { name: 'Pension payment dates' }).getAttribute('href')).toBe(src.url);
    expect(list.textContent).toContain('Monthly payment schedule');
    expect(list.textContent).toContain('15 September 2026');
  });

  it('adds numbered markers to a finished answer', () => {
    const s: AnswerState = { ...initial, status: 'done', answerId: 'a1', text: 'Pensions are paid monthly.', sources: [src] };
    render(<AnswerPanel state={s} client={httpClient} />);
    expect(screen.getByRole('link', { name: 'Source 1: Pension payment dates' }).getAttribute('href')).toBe('#source-1');
  });
});
