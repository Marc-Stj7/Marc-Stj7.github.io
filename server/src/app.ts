// Assemblage de l'API : plugins de sécurité, en-têtes, gestion d'erreurs et routes.
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import type { AppConfig } from './config.js';
import type { Repositories } from './repositories/ports.js';
import { adminRoutes } from './routes/admin.js';
import { publicRoutes } from './routes/public.js';

export interface AppDeps {
  config: AppConfig;
  repos: Repositories;
  now?: () => Date;
  logger?: FastifyServerOptions['logger'];
}

export async function buildApp({ config, repos, now = () => new Date(), logger = false }: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    logger,
    bodyLimit: 16 * 1024,
    // Un nombre N : on ne croit que les N sauts de proxy les plus proches, jamais un X-Forwarded-For forgé par le client.
    trustProxy: typeof config.trustProxy === 'number' ? (_address: string, hop: number) => hop < (config.trustProxy as number) : config.trustProxy,
    // Un champ inconnu est une erreur 400, pas un champ ignoré en silence.
    ajv: { customOptions: { removeAdditional: false } },
  });

  await app.register(cors, {
    origin: config.allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  });
  await app.register(rateLimit, { global: false });

  app.addHook('onSend', async (_req, reply, payload) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Referrer-Policy', 'no-referrer');
    reply.header('X-Frame-Options', 'DENY');
    reply.header('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
    if (!reply.hasHeader('Cache-Control')) reply.header('Cache-Control', 'no-store');
    return payload;
  });

  app.setErrorHandler((error: { validation?: unknown; statusCode?: number; message: string }, req, reply) => {
    if (error.validation) return reply.code(400).send({ error: 'validation', message: error.message });
    const status = error.statusCode ?? 500;
    if (status < 500) return reply.code(status).send({ error: status === 429 ? 'too_many_requests' : 'request_error', message: error.message });
    req.log.error(error);
    return reply.code(500).send({ error: 'internal' });
  });
  app.setNotFoundHandler((_req, reply) => reply.code(404).send({ error: 'not_found' }));

  const context = { config, repos, now };
  await app.register(async (instance) => publicRoutes(instance, context));
  await app.register(async (instance) => adminRoutes(instance, context), { prefix: '/api/v1/admin' });
  return app;
}
