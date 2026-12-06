// The browser's answer client, behind a small port so tests can swap it.
// ask() reads GET /api/ask/stream (Server-Sent Events) with fetch and a stream reader rather than EventSource:
// the same wire format, but it can be cancelled with an AbortSignal and every event goes through the contract.
import { ReportReceipt, StreamEvent, type ReportRequest } from '../shared/contract.js';

export interface AnswerClient {
  ask(question: string, onEvent: (e: StreamEvent) => void, signal?: AbortSignal): Promise<void>;
  report(req: ReportRequest): Promise<ReportReceipt>;
}

export const httpClient: AnswerClient = {
  async ask(question, onEvent, signal) {
    const res = await fetch(`/api/ask/stream?q=${encodeURIComponent(question)}`, { signal, headers: { accept: 'text/event-stream' } });
    if (!res.ok || !res.body) {
      onEvent({ type: 'error', code: 'server', message: 'Something went wrong. Please try again.' });
      return;
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let i;
      while ((i = buf.indexOf('\n\n')) >= 0) {
        const data = buf.slice(0, i).split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim()).join('\n');
        buf = buf.slice(i + 2);
        if (data) onEvent(StreamEvent.parse(JSON.parse(data)));
      }
    }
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
