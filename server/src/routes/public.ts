// Routes publiques : santé (préchauffage), catalogue, formulaires et statistiques anonymes.
import type { FastifyInstance } from 'fastify';
import { utcDay, type EventType } from '../domain/inbox.js';
import { ipFingerprint } from '../security/digest.js';
import type { AppContext } from './context.js';
import { accessBody, contactBody, eventBody, idParam } from './schemas.js';

interface ContactBody { name: string; email: string; organization?: string; subject: string; message: string; website?: string; elapsedMs?: number }
interface AccessBody { name: string; email: string; organization: string; role?: string; message?: string; website?: string; elapsedMs?: number }

/** RG-22 : piège rempli ou formulaire envoyé en moins de 3 secondes. Réponse identique pour ne rien apprendre au robot. */
export const looksAutomated = (b: { website?: string; elapsedMs?: number }): boolean =>
  (b.website ?? '').trim() !== '' || (b.elapsedMs !== undefined && b.elapsedMs < 3000);

const clean = (v: string | undefined): string | undefined => {
  const t = v?.trim();
  return t ? t : undefined;
};

/** Longueur minimale vérifiée après trim() : le schéma JSON ne voit que la valeur brute. */
const tooShort = (value: string, min: number): boolean => value.trim().length < min;

export async function publicRoutes(app: FastifyInstance, { repos, config, now }: AppContext): Promise<void> {
  app.get('/api/health', async (_req, reply) => {
    const database = await repos.ping();
    return reply.code(database ? 200 : 503).send({ status: database ? 'ok' : 'degraded', storage: repos.kind });
  });

  app.get('/api/v1/catalog', async (_req, reply) => {
    const snapshot = await repos.catalog.getSnapshot({ publishedOnly: true, generatedAt: now() });
    return reply.header('Cache-Control', 'public, max-age=300').send(snapshot);
  });

  app.get<{ Params: { id: string } }>('/api/v1/projects/:id', { schema: { params: idParam } }, async (req, reply) => {
    const project = await repos.catalog.getProject(req.params.id, { publishedOnly: true });
    if (!project) return reply.code(404).send({ error: 'not_found' });
    return reply.header('Cache-Control', 'public, max-age=300').send(project);
  });

  const formLimit = { rateLimit: { max: 5, timeWindow: '10 minutes' } };

  app.post<{ Body: ContactBody }>('/api/v1/contact', { schema: { body: contactBody }, config: formLimit }, async (req, reply) => {
    const b = req.body;
    if (tooShort(b.message, 10)) return reply.code(400).send({ error: 'validation', message: 'body/message doit contenir au moins 10 caractères visibles' });
    if (!looksAutomated(b)) {
      const organization = clean(b.organization);
      await repos.inbox.addContactMessage({
        name: b.name.trim(), email: b.email.trim().toLowerCase(), subject: b.subject.trim(), message: b.message.trim(),
        ...(organization ? { organization } : {}),
        ipHash: ipFingerprint(req.ip, config.ipHashSalt), receivedAt: now(),
      });
    }
    return reply.code(202).send({ status: 'received' });
  });

  app.post<{ Body: AccessBody }>('/api/v1/access-requests', { schema: { body: accessBody }, config: formLimit }, async (req, reply) => {
    const b = req.body;
    if (tooShort(b.organization, 2)) return reply.code(400).send({ error: 'validation', message: 'body/organization doit contenir au moins 2 caractères visibles' });
    if (!looksAutomated(b)) {
      const role = clean(b.role);
      const message = clean(b.message);
      await repos.inbox.addAccessRequest({
        name: b.name.trim(), email: b.email.trim().toLowerCase(), organization: b.organization.trim(),
        ...(role ? { role } : {}), ...(message ? { message } : {}),
        ipHash: ipFingerprint(req.ip, config.ipHashSalt), receivedAt: now(),
      });
    }
    return reply.code(202).send({ status: 'received' });
  });

  app.post<{ Body: { type: EventType; target: string } }>(
    '/api/v1/events',
    { schema: { body: eventBody }, config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
    async (req, reply) => {
      await repos.stats.increment(utcDay(now()), req.body.type, req.body.target);
      return reply.code(204).send();
    },
  );
}
