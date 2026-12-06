import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/server/app.js';
import { PROFILES } from '../../src/server/profile.js';
import { redact } from '../../src/server/review-queue.js';
import { ReportReceipt, ReviewItem } from '../../src/shared/contract.js';

async function answered(question: string) {
  const { app, deps } = await buildApp({ profile: PROFILES.instant });
  const res = await app.inject({ method: 'POST', url: '/api/ask', payload: { question } });
  return { app, deps, answerId: res.json().answerId as string };
}

describe('POST /api/reports', () => {
  it('queues the answer the resident saw, with the reason, and confirms', async () => {
    const { app, answerId } = await answered('When is my pension paid?');
    const res = await app.inject({ method: 'POST', url: '/api/reports', payload: { answerId, reason: 'out_of_date' } });
    expect(res.statusCode).toBe(201);
    expect(ReportReceipt.parse(res.json()).message).toMatch(/staff/);
    const queue = ReviewItem.array().parse((await app.inject({ method: 'GET', url: '/api/reviews' })).json());
    expect(queue).toHaveLength(1);
    expect(queue[0]).toMatchObject({ answerId, reason: 'out_of_date', status: 'waiting', sourceIds: ['SPS-PAY-01'] });
    expect(queue[0]!.answer).toMatch(/^Pensions are paid/);
  });

  it('stores no identifiers from the question', async () => {
    const { app, answerId } = await answered('My PPO 1234 5678 9012, pension has not come, email ravi.k@example.com');
    await app.inject({ method: 'POST', url: '/api/reports', payload: { answerId, reason: 'wrong' } });
    const [item] = (await app.inject({ method: 'GET', url: '/api/reviews' })).json() as ReviewItem[];
    expect(item!.question).not.toMatch(/\d{4}|@/);
    expect(item!.question).toContain('pension has not come');
  });

  it('rejects an unknown answer (404) and a missing reason (400)', async () => {
    const { app, answerId } = await answered('When is my pension paid?');
    expect((await app.inject({ method: 'POST', url: '/api/reports', payload: { answerId: 'ans-9999', reason: 'wrong' } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'POST', url: '/api/reports', payload: { answerId } })).statusCode).toBe(400);
  });
});

describe('redact', () => {
  it('removes long numbers and emails, keeps short numbers and words', () => {
    expect(redact('PPO 1234-5678, phone 98765 43210, a@b.in, 2 months')).toBe('PPO [number removed], phone [number removed], [email removed], 2 months');
  });
});
