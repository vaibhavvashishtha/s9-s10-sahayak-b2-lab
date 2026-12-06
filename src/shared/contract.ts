// The agreed contract between the Sahayak server and the browser. Don't change it: the review-queue team and the
// accessibility auditors work from the same shapes.
import { z } from 'zod';

export const AskRequest = z.object({ question: z.string().trim().min(3).max(400) });
export type AskRequest = z.infer<typeof AskRequest>;

// One source the answer is based on. `section` is the heading inside the guidance page; `url` is public.
export const Source = z.object({
  id: z.string(),
  title: z.string(),
  section: z.string(),
  url: z.string().url(),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type Source = z.infer<typeof Source>;

// The whole answer, as the prototype's POST /api/ask returns it.
export const AnswerPayload = z.object({
  answerId: z.string(),
  text: z.string(),
  sources: z.array(Source),
});
export type AnswerPayload = z.infer<typeof AnswerPayload>;

// The stream (GET /api/ask/stream?q=...), one event per Server-Sent Events message. Sources come FIRST, before any
// token, so the interface can show where an answer comes from even if the connection drops halfway.
export const StreamEvent = z.discriminatedUnion('type', [
  z.object({ type: z.literal('source'), answerId: z.string(), source: Source }),
  z.object({ type: z.literal('token'), text: z.string() }),
  z.object({ type: z.literal('done'), answerId: z.string() }),
  z.object({ type: z.literal('error'), code: z.enum(['no_source', 'bad_request', 'server']), message: z.string() }),
]);
export type StreamEvent = z.infer<typeof StreamEvent>;

export const ReportReason = z.enum(['wrong', 'out_of_date', 'unclear', 'other']);
export type ReportReason = z.infer<typeof ReportReason>;

export const ReportRequest = z.object({ answerId: z.string(), reason: ReportReason });
export type ReportRequest = z.infer<typeof ReportRequest>;

// What staff see in the review queue. No resident identifiers: the question is stored only after redact().
export const ReviewItem = z.object({
  id: z.string(),
  answerId: z.string(),
  question: z.string(),
  answer: z.string(),
  sourceIds: z.array(z.string()),
  reason: ReportReason,
  reportedAt: z.string(),
  status: z.enum(['waiting', 'checked']),
});
export type ReviewItem = z.infer<typeof ReviewItem>;

export const ReportReceipt = z.object({ reviewId: z.string(), message: z.string() });
export type ReportReceipt = z.infer<typeof ReportReceipt>;
