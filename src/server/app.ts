// Builds the Fastify app and its dependencies. Tests call buildApp() and use app.inject(); `npm run dev` listens on port 3090.
// PROFILE=3g (or `npm run dev:3g`) slows the network and the model to the rural 3G profile in the brief.
import Fastify from 'fastify';
import { AnswerLog } from './answer-log.js';
import { ScriptedModel } from './model/scripted.js';
import { profileFrom, type Profile } from './profile.js';
import { ReviewQueue } from './review-queue.js';
import { registerRoutes, type ServerDeps } from './routes.js';

export async function buildApp(opts: { logger?: boolean; profile?: Profile } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  const profile = opts.profile ?? profileFrom(process.env.PROFILE);
  const deps: ServerDeps = { model: new ScriptedModel(profile), profile, answers: new AnswerLog(), reviews: new ReviewQueue() };
  app.get('/api/health', async () => ({ ok: true, profile: profile.name }));
  await registerRoutes(app, deps);
  return { app, deps };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { app } = await buildApp({ logger: true });
  await app.listen({ port: Number(process.env.PORT ?? 3090), host: '127.0.0.1' });
}
