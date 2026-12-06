// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AskForm } from '../../src/web/AskForm.js';
import { ratio } from '../../scripts/contrast.js';
import { colors, pairs } from '../../src/web/tokens.js';

afterEach(cleanup);

describe('AskForm', () => {
  it('has a labelled input, a hint and a named button', async () => {
    const onAsk = vi.fn();
    const user = userEvent.setup();
    render(<AskForm onAsk={onAsk} busy={false} />);
    const input = screen.getByRole('textbox', { name: 'Your question' });
    expect(input.getAttribute('aria-describedby')).toBe('question-hint');
    await user.type(input, 'When is my pension paid?');
    await user.click(screen.getByRole('button', { name: 'Ask' }));
    expect(onAsk).toHaveBeenCalledWith('When is my pension paid?');
  });
});

describe('tokens', () => {
  it('every pair meets its contrast minimum', () => {
    for (const p of pairs) expect(ratio(colors[p.fg], colors[p.bg]), p.use).toBeGreaterThanOrEqual(p.kind === 'text' ? 4.5 : 3);
  });
});
