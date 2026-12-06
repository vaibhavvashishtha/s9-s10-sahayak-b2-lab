import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/server/app.js';
import { PROFILES } from '../../src/server/profile.js';
import { AnswerPayload } from '../../src/shared/contract.js';

const app = async () => (await buildApp({ profile: PROFILES.instant })).app;

describe('POST /api/ask', () => {
  it('returns the whole answer with its sources, and logs it for reports', async () => {
    const { app: a, deps } = await buildApp({ profile: PROFILES.instant });
    const res = await a.inject({ method: 'POST', url: '/api/ask', payload: { question: 'When is my pension paid?' } });
    expect(res.statusCode).toBe(200);
    const body = AnswerPayload.parse(res.json());
    expect(body.sources[0]!.id).toBe('SPS-PAY-01');
    expect(deps.answers.get(body.answerId)?.sourceIds).toEqual(['SPS-PAY-01']);
  });

  it('refuses to answer without a source (422 no_source)', async () => {
    const res = await (await app()).inject({ method: 'POST', url: '/api/ask', payload: { question: 'Can I get a loan against my pension?' } });
    expect(res.statusCode).toBe(422);
    expect(res.json().code).toBe('no_source');
  });

  it('rejects an empty question (400)', async () => {
    const res = await (await app()).inject({ method: 'POST', url: '/api/ask', payload: { question: ' ' } });
    expect(res.statusCode).toBe(400);
  });
});
