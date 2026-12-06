import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/server/app.js';
import { PROFILES } from '../../src/server/profile.js';
import { StreamEvent } from '../../src/shared/contract.js';

async function events(q: string) {
  const { app, deps } = await buildApp({ profile: PROFILES.instant });
  const res = await app.inject({ method: 'GET', url: `/api/ask/stream?q=${encodeURIComponent(q)}` });
  const list = res.body.split('\n\n').filter(Boolean).map((b) => StreamEvent.parse(JSON.parse(b.replace(/^data: /, ''))));
  return { res, list, deps };
}

describe('GET /api/ask/stream', () => {
  it('is an event stream: sources first, then words, then done', async () => {
    const { res, list, deps } = await events('When is my pension paid?');
    expect(res.headers['content-type']).toMatch(/^text\/event-stream/);
    const firstToken = list.findIndex((e) => e.type === 'token');
    expect(list.slice(0, firstToken).every((e) => e.type === 'source')).toBe(true);
    expect(firstToken).toBeGreaterThan(0);
    expect(list.at(-1)!.type).toBe('done');
    expect(list.filter((e) => e.type === 'token').length).toBeGreaterThan(80);
    const done = list.at(-1) as { answerId: string };
    expect(deps.answers.get(done.answerId)?.text).toMatch(/^Pensions are paid/);
  });

  it('sends no_source instead of guessing', async () => {
    const { list } = await events('Can I get a loan against my pension?');
    expect(list).toEqual([expect.objectContaining({ type: 'error', code: 'no_source' })]);
  });
});
