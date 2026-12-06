// The answer API. The prototype waits for the whole answer, then sends it in one response.
import type { FastifyInstance } from 'fastify';
import { AnswerPayload, AskRequest } from '../shared/contract.js';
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
}
