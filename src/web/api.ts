// The browser's answer client, behind a small port so tests and the latency script can swap it.
// The prototype client waits for POST /api/ask to finish, then hands the whole answer over at once.
import { AnswerPayload, ReportReceipt, type ReportRequest, type StreamEvent } from '../shared/contract.js';

export interface AnswerClient {
  ask(question: string, onEvent: (e: StreamEvent) => void, signal?: AbortSignal): Promise<void>;
  report(req: ReportRequest): Promise<ReportReceipt>;
}

export const httpClient: AnswerClient = {
  async ask(question, onEvent, signal) {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
      signal,
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { code?: string; message?: string };
      onEvent({ type: 'error', code: err.code === 'no_source' ? 'no_source' : 'server', message: err.message ?? 'Something went wrong. Please try again.' });
      return;
    }
    const a = AnswerPayload.parse(await res.json());
    for (const source of a.sources) onEvent({ type: 'source', answerId: a.answerId, source });
    onEvent({ type: 'token', text: a.text });
    onEvent({ type: 'done', answerId: a.answerId });
  },

  async report(req) {
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`Report API returned ${res.status}`);
    return ReportReceipt.parse(await res.json());
  },
};
