import { describe, expect, it } from 'vitest';
import { findAnswer, loadAnswers, loadSources } from '../../src/shared/faq.js';

const answers = loadAnswers();

describe('approved answers', () => {
  it('every answer cites at least one known source', () => {
    const sources = loadSources();
    for (const a of answers) {
      expect(a.sources.length).toBeGreaterThan(0);
      for (const id of a.sources) expect(sources.has(id), `${a.id} cites ${id}`).toBe(true);
    }
  });

  it('matches questions in residents’ own words', () => {
    expect(findAnswer('When will my pension be paid?', answers)?.id).toBe('A-PAY');
    expect(findAnswer('my pension has not come', answers)?.id).toBe('A-LATE');
    expect(findAnswer('how to give jeevan pramaan life certificate', answers)?.id).toBe('A-LC');
    expect(findAnswer('I want to change my bank account', answers)?.id).toBe('A-BANK');
  });

  it('returns null rather than guessing', () => {
    expect(findAnswer('Can I get a home loan against my pension?', answers)).toBeNull();
  });
});
