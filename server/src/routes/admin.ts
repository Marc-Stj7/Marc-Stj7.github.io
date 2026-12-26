// Routes d'administration : jeton Bearer obligatoire, chaque modification est tracée dans le journal d'audit (RG-31).
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { SnapshotError, validateProject } from '../domain/catalog.js';
import { ACCESS_STATUSES, CONTACT_STATUSES, canMoveAccess, canMoveContact, utcDay, type AccessStatus, type ContactStatus } from '../domain/inbox.js';
import { sha256Hex } from '../security/digest.js';
import { exportStatic } from '../services/exportService.js';
import type { AppContext } from './context.js';
import { accessStatusBody, auditQuery, contactStatusBody, idParam, projectBody, statsQuery, statusQuery } from './schemas.js';

declare module 'fastify' {
  interface FastifyRequest {
    adminId: string | null;
  }
}

const TOKEN = /^Bearer ([A-Za-z0-9._~-]{32,200})$/;
const adminLimit = { rateLimit: { max: 60, timeWindow: '1 minute' } };

export async function adminRoutes(app: FastifyInstance, { repos, now }: AppContext): Promise<void> {
  app.decorateRequest('adminId', null);

  app.addHook('onRequest', async (req: FastifyRequest, reply: FastifyReply) => {
    const match = TOKEN.exec(req.headers.authorization ?? '');
    const admin = match?.[1] ? await repos.admin.findAdminByTokenHash(sha256Hex(match[1]), now()) : null;
    if (!admin) {
      return reply.code(401).header('WWW-Authenticate', 'Bearer').send({ error: 'unauthorized' });
    }
    req.adminId = admin.adminId;
  });

  const audit = (req: FastifyRequest, action: string, entity: string, entityId: string | null) =>
    repos.admin.addAudit({ adminId: req.adminId, action, entity, entityId, at: now() });

  app.get<{ Querystring: { status?: ContactStatus } }>('/messages', { schema: { querystring: statusQuery(CONTACT_STATUSES) }, config: adminLimit }, async (req) =>
    repos.inbox.listContactMessages(req.query.status));

  app.patch<{ Params: { id: string }; Body: { status: ContactStatus } }>(
    '/messages/:id',
    { schema: { params: idParam, body: contactStatusBody }, config: adminLimit },
    async (req, reply) => {
      const current = await repos.inbox.getContactMessage(req.params.id);
      if (!current) return reply.code(404).send({ error: 'not_found' });
      if (!canMoveContact(current.status, req.body.status)) {
        return reply.code(409).send({ error: 'invalid_transition', from: current.status, to: req.body.status });
      }
      const updated = await repos.inbox.setContactStatus(current.id, req.body.status, now());
      await audit(req, `contact.${req.body.status}`, 'message_contact', current.id);
      return updated;
    },
  );

  app.get<{ Querystring: { status?: AccessStatus } }>('/access-requests', { schema: { querystring: statusQuery(ACCESS_STATUSES) }, config: adminLimit }, async (req) =>
    repos.inbox.listAccessRequests(req.query.status));

  app.patch<{ Params: { id: string }; Body: { status: AccessStatus } }>(
    '/access-requests/:id',
    { schema: { params: idParam, body: accessStatusBody }, config: adminLimit },
    async (req, reply) => {
      const current = await repos.inbox.getAccessRequest(req.params.id);
      if (!current) return reply.code(404).send({ error: 'not_found' });
      if (!canMoveAccess(current.status, req.body.status)) {
        return reply.code(409).send({ error: 'invalid_transition', from: current.status, to: req.body.status });
      }
      const updated = await repos.inbox.setAccessStatus(current.id, req.body.status, now());
      await audit(req, `access.${req.body.status}`, 'demande_acces', current.id);
      return updated;
    },
  );

  app.get<{ Querystring: { from?: string; to?: string } }>('/stats', { schema: { querystring: statsQuery }, config: adminLimit }, async (req, reply) => {
    const today = now();
    const to = req.query.to ?? utcDay(today);
    const from = req.query.from ?? utcDay(new Date(today.getTime() - 29 * 86_400_000));
    // Les dates ISO se comparent comme du texte. Une plage inversée est une erreur, pas une liste vide.
    if (from > to) return reply.code(400).send({ error: 'validation', message: 'from doit être antérieur ou égal à to' });
    return { from, to, rows: await repos.stats.summary(from, to) };
  });

  app.get<{ Params: { id: string } }>('/projects/:id', { schema: { params: idParam }, config: adminLimit }, async (req, reply) => {
    const project = await repos.catalog.getProject(req.params.id, { publishedOnly: false });
    return project ?? reply.code(404).send({ error: 'not_found' });
  });

  app.put<{ Params: { id: string }; Body: { project: unknown; published: boolean } }>(
    '/projects/:id',
    { schema: { params: idParam, body: projectBody }, config: adminLimit },
    async (req, reply) => {
      try {
        const project = validateProject(req.body.project, new Set(await repos.catalog.listToolIds()));
        if (project.id !== req.params.id) return reply.code(400).send({ error: 'validation', message: 'L’identifiant de l’URL et celui du projet diffèrent.' });
        const result = await repos.catalog.upsertProject({ project, published: req.body.published });
        await audit(req, `project.${result === 'created' ? 'create' : 'update'}`, 'projet', project.id);
        return reply.code(result === 'created' ? 201 : 200).send({ id: project.id, result, published: req.body.published });
      } catch (error) {
        if (error instanceof SnapshotError) return reply.code(400).send({ error: 'validation', problems: error.problems });
        throw error;
      }
    },
  );

  app.delete<{ Params: { id: string } }>('/projects/:id', { schema: { params: idParam }, config: adminLimit }, async (req, reply) => {
    const deleted = await repos.catalog.deleteProject(req.params.id);
    if (!deleted) return reply.code(404).send({ error: 'not_found' });
    await audit(req, 'project.delete', 'projet', req.params.id);
    return reply.code(204).send();
  });

  app.post('/exports', { config: adminLimit }, async (req, reply) => {
    const result = await exportStatic(repos, now(), req.adminId);
    await audit(req, 'export.create', 'export_statique', result.record.id);
    return reply.code(201).send({ export: result.record, snapshot: result.snapshot });
  });

  app.get<{ Querystring: { limit: number } }>('/audit', { schema: { querystring: auditQuery }, config: adminLimit }, async (req) =>
    repos.admin.listAudit(req.query.limit));
}
