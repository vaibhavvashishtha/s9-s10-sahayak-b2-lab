// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Announcer, completeSentences } from '../../src/web/Announcer.js';

afterEach(cleanup);

describe('completeSentences', () => {
  it('holds back the sentence still being written', () => {
    expect(completeSentences('Pensions are paid monthly. The money usu', false)).toEqual(['Pensions are paid monthly.']);
  });
  it('releases the last sentence once the answer is done', () => {
    expect(completeSentences('One. Two', true)).toEqual(['One.', 'Two']);
  });
  it('does not split on a full stop inside a number', () => {
    expect(completeSentences('The rate is 4.5 per cent. Next', false)).toEqual(['The rate is 4.5 per cent.']);
  });
});

describe('Announcer', () => {
  it('announces each finished sentence once, and the end of the answer with the last one', () => {
    const base = { answerId: 'a1', sources: [], error: null };
    const { container, rerender } = render(<Announcer state={{ ...base, status: 'streaming', text: 'One. Tw' }} />);
    expect(container.textContent).toBe('One.');
    rerender(<Announcer state={{ ...base, status: 'done', text: 'One. Two.' }} />);
    expect(container.textContent).toBe('Two. Answer complete. 0 sources listed below.');
  });
});
