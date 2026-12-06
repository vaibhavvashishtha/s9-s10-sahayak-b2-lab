// The answer API. POST /api/ask is the prototype: it waits for the whole answer, then sends it in one response.
// GET /api/ask/stream sends the same answer as Server-Sent Events: the sources first, then the words as the model
// writes them, then `done`. One-way, plain HTTP, works through proxies: no WebSocket needed.
import type { FastifyInstance } from 'fastify';
import { AnswerPayload, AskRequest, ReportRequest, type StreamEvent } from '../shared/contract.js';
import type { AnswerLog } from './answer-log.js';
import type { AnswerModel } from './model/port.js';
import { sleep, type Profile } from './profile.js';
import type { ReviewQueue } from './review-queue.js';

export interface ServerDeps {
  model: AnswerModel;
  profile: Profile;
  answers: AnswerLog;
  reviews: ReviewQueue;
}

const THANKS = 'Thank you. A member of staff will check this answer within 2 working days.';
const NO_SOURCE = "I can't find that in State Pension Services guidance, so I won't guess. Call 1800-000-0000 (free) or visit any office.";

export async function registerRoutes(app: FastifyInstance, deps: ServerDeps) {
  app.post('/api/ask', async (req, reply) => {
    const body = AskRequest.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ code: 'bad_request', message: 'Please type a question.' });
    await sleep(deps.profile.firstByteMs);
    const gen = deps.model.answer(body.data.question);
    if (!gen) return reply.code(422).send({ code: 'no_source', message: NO_SOURCE });
    let text = '';
    for await (const t of gen.tokens) text += t;
    deps.answers.add({ answerId: gen.answerId, question: body.data.question, text, sourceIds: gen.sources.map((s) => s.id), at: new Date().toISOString() });
    req.log.info({ answerId: gen.answerId, sources: gen.sources.length }, 'answered');
    return AnswerPayload.parse({ answerId: gen.answerId, text, sources: gen.sources });
  });

  app.get('/api/ask/stream', async (req, reply) => {
    const body = AskRequest.safeParse({ question: (req.query as { q?: string }).q ?? '' });
    reply.hijack(); // we write the response ourselves, event by event
    reply.raw.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache, no-transform',
      connection: 'keep-alive',
      'x-accel-buffering': 'no', // stop proxies from holding the stream back
    });
    const send = (e: StreamEvent) => reply.raw.write(`data: ${JSON.stringify(e)}\n\n`);
    let closed = false;
    reply.raw.on('close', () => { closed = true; });
    await sleep(deps.profile.firstByteMs);
    if (!body.success) {
      send({ type: 'error', code: 'bad_request', message: 'Please type a question.' });
    } else {
      const gen = deps.model.answer(body.data.question);
      if (!gen) {
        send({ type: 'error', code: 'no_source', message: NO_SOURCE });
      } else {
        for (const source of gen.sources) send({ type: 'source', answerId: gen.answerId, source });
        let text = '';
        for await (const t of gen.tokens) {
          if (closed) break; // the resident left: stop generating
          text += t;
          send({ type: 'token', text: t });
        }
        if (!closed) {
          deps.answers.add({ answerId: gen.answerId, question: body.data.question, text, sourceIds: gen.sources.map((s) => s.id), at: new Date().toISOString() });
          send({ type: 'done', answerId: gen.answerId });
          req.log.info({ answerId: gen.answerId, sources: gen.sources.length }, 'streamed');
        }
      }
    }
    reply.raw.end();
  });

  // Report a problem: the answer goes to staff, with the reason. Only the answer id comes from the browser; what
  // was said comes from the server's own log, so a report can't be used to plant text in the queue.
  app.post('/api/reports', async (req, reply) => {
    const body = ReportRequest.safeParse(req.body);
    if (!body.success) return reply.code(400).send({ code: 'bad_request', message: 'Choose what is wrong with the answer.' });
    const answer = deps.answers.get(body.data.answerId);
    if (!answer) return reply.code(404).send({ code: 'not_found', message: 'That answer has expired. Please ask again.' });
    const item = deps.reviews.add(answer, body.data.reason);
    req.log.info({ reviewId: item.id, answerId: item.answerId, reason: item.reason }, 'reported');
    return reply.code(201).send({ reviewId: item.id, message: THANKS });
  });

  // Staff view of the queue. In production this sits behind the agency's staff sign-in; the lab leaves it open.
  app.get('/api/reviews', async () => deps.reviews.list());
}
