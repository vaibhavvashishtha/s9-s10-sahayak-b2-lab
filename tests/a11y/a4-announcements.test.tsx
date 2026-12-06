// @vitest-environment jsdom
// A4 · Status messages: a screen reader hears the answer once, a sentence at a time, not word by word (WCAG 4.1.3)
import { describe, expect, it } from 'vitest';
import { watchAnnouncements, type Announcement } from '../../src/web/dev/announcer-log.js';
import { askAndWait, SENTENCES, setup } from './helpers.js';

describe('A4 announcements while streaming', () => {
  it(`A4 announces at most one update per sentence (plus a start and an end message)`, async () => {
    const heard: Announcement[] = [];
    const stop = watchAnnouncements(document.body, (a) => heard.push(a));
    const { user } = setup();
    await askAndWait(user);
    stop();
    const said = heard.map((a) => a.text).join(' ');
    expect(heard.length, `${heard.length} announcements for ${SENTENCES} sentences. First few: ${heard.slice(0, 4).map((a) => JSON.stringify(a.text)).join(', ')}`).toBeLessThanOrEqual(SENTENCES + 2);
    expect(said, 'The answer itself is never announced').toContain('payment order number');
    expect(said, 'Nothing tells the resident the answer has finished').toMatch(/answer complete/i);
  });
});
