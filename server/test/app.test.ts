// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ipRetentionCutoff } from '../src/domain/inbox.js';
import { auth, fixture, makeApp, NOW, ORIGIN, validContact } from './helpers.js';

describe('santé et en-têtes', () => {
  it('répond à /api/health avec le type de stockage', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok', storage: 'memory' });
  });

  it('pose les en-têtes de sécurité et interdit le cache par défaut', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/health' });
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('n’autorise que les origines déclarées (CORS)', async () => {
    const { app } = await makeApp();
    const ok = await app.inject({ method: 'GET', url: '/api/health', headers: { origin: ORIGIN } });
    expect(ok.headers['access-control-allow-origin']).toBe(ORIGIN);
    const ko = await app.inject({ method: 'GET', url: '/api/health', headers: { origin: 'https://evil.example' } });
    expect(ko.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('renvoie un 404 JSON pour une route inconnue', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/inconnue' });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: 'not_found' });
  });
});

describe('catalogue public', () => {
  it('sert le snapshot publié, mis en cache 5 minutes', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/v1/catalog' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['cache-control']).toBe('public, max-age=300');
    const body = res.json();
    expect(body.version).toBe(1);
    expect(body.generatedAt).toBe(NOW.toISOString());
    expect(body.projects.map((p: { id: string }) => p.id)).toEqual(['cypki', 'theportfolio']);
  });

  it('cache un projet dépublié, ses compétences, ses documents et ses outils (RG-05)', async () => {
    const { app, repos } = await makeApp();
    const [, portfolio] = fixture().projects;
    if (!portfolio) throw new Error('fixture incomplète');
    await repos.catalog.upsertProject({ project: portfolio, published: false });
    const body = (await app.inject({ method: 'GET', url: '/api/v1/catalog' })).json();
    expect(body.projects.map((p: { id: string }) => p.id)).toEqual(['cypki']);
    expect(body.skills.map((s: { id: string }) => s.id)).toEqual(['pki-x509']);
    expect(body.documents).toEqual([]);
    expect(body.tools.map((t: { id: string }) => t.id).sort()).toEqual(['java', 'pki']);
    expect((await app.inject({ method: 'GET', url: '/api/v1/projects/theportfolio' })).statusCode).toBe(404);
  });

  it('sert un projet publié par son identifiant', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/v1/projects/cypki' });
    expect(res.statusCode).toBe(200);
    expect(res.json().title).toBe('cypki');
  });
});

describe('formulaire de contact', () => {
  it('enregistre un message valide, sans adresse IP en clair', async () => {
    const { app, repos } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/contact', payload: validContact });
    expect(res.statusCode).toBe(202);
    const [saved] = await repos.inbox.listContactMessages();
    expect(saved?.email).toBe('awa.diop@example.org');
    expect(saved?.status).toBe('new');
    expect(saved?.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(saved)).not.toContain('127.0.0.1');
  });

  it.each([
    ['e-mail invalide', { ...validContact, email: 'pas-un-email' }],
    ['message trop court', { ...validContact, message: 'court' }],
    ['champ inconnu', { ...validContact, admin: true }],
    ['nom manquant', { ...validContact, name: undefined }],
  ])('refuse : %s', async (_label, payload) => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/contact', payload });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('validation');
  });

  it.each([
    ['piège rempli', { ...validContact, website: 'https://spam.example' }],
    ['envoi en moins de 3 secondes', { ...validContact, elapsedMs: 800 }],
  ])('ignore sans le dire : %s (RG-22)', async (_label, payload) => {
    const { app, repos } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/contact', payload });
    expect(res.statusCode).toBe(202);
    expect(await repos.inbox.listContactMessages()).toHaveLength(0);
  });

  it.each([
    ['nom fait d’espaces', { name: '   ' }],
    ['objet fait d’espaces', { subject: '     ' }],
    ['message de 10 espaces', { message: ' '.repeat(10) }],
    ['message trop court une fois nettoyé', { message: '  bonjour  ' }],
  ])('refuse en 400 sans rien enregistrer : %s', async (_label, patch) => {
    const { app, repos } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/contact', payload: { ...validContact, ...patch } });
    expect(res.statusCode).toBe(400);
    expect(await repos.inbox.listContactMessages()).toHaveLength(0);
  });

  it('limite à 5 envois par 10 minutes et par adresse (RG-23)', async () => {
    const { app } = await makeApp();
    const codes: number[] = [];
    for (let i = 0; i < 6; i += 1) codes.push((await app.inject({ method: 'POST', url: '/api/v1/contact', payload: validContact })).statusCode);
    expect(codes).toEqual([202, 202, 202, 202, 202, 429]);
  });
});

describe('demandes d’accès recruteur', () => {
  it('enregistre une demande en attente, sans aucun code', async () => {
    const { app, repos } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/access-requests', payload: { name: 'Awa Diop', email: 'awa@example.org', organization: 'Banque exemple', role: 'Responsable SSI', elapsedMs: 9000 } });
    expect(res.statusCode).toBe(202);
    const [saved] = await repos.inbox.listAccessRequests();
    expect(saved?.status).toBe('pending');
    expect(Object.keys(saved ?? {})).not.toContain('code');
  });

  it.each([
    ['organisation faite d’espaces', { organization: '   ' }],
    ['organisation trop courte une fois nettoyée', { organization: 'a  ' }],
    ['nom fait d’espaces', { name: '  ' }],
  ])('refuse en 400 sans rien enregistrer : %s', async (_label, patch) => {
    const { app, repos } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/access-requests', payload: { name: 'Awa', email: 'awa@example.org', organization: 'Banque exemple', elapsedMs: 9000, ...patch } });
    expect(res.statusCode).toBe(400);
    expect(await repos.inbox.listAccessRequests()).toHaveLength(0);
  });

  it('exige l’organisation', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/access-requests', payload: { name: 'Awa', email: 'awa@example.org' } });
    expect(res.statusCode).toBe(400);
  });
});

describe('conservation des empreintes IP (RG-24)', () => {
  it('efface les empreintes de plus de 30 jours et garde les récentes', async () => {
    const { repos } = await makeApp();
    const base = { name: 'Awa', email: 'awa@example.org', subject: 'Stage', message: 'Message de test assez long.', ipHash: 'a'.repeat(64) };
    await repos.inbox.addContactMessage({ ...base, receivedAt: new Date('2026-11-01T00:00:00Z') });
    await repos.inbox.addContactMessage({ ...base, receivedAt: new Date('2026-12-20T00:00:00Z') });
    await repos.inbox.addAccessRequest({ name: 'Awa', email: 'awa@example.org', organization: 'Banque', ipHash: 'b'.repeat(64), receivedAt: new Date('2026-10-01T00:00:00Z') });
    expect(await repos.inbox.purgeIpFingerprints(ipRetentionCutoff(NOW))).toBe(2);
    const messages = await repos.inbox.listContactMessages();
    expect(messages.filter((m) => m.ipHash !== undefined)).toHaveLength(1);
    expect((await repos.inbox.listAccessRequests())[0]?.ipHash).toBeUndefined();
    expect(await repos.inbox.purgeIpFingerprints(ipRetentionCutoff(NOW))).toBe(0);
  });
});

describe('statistiques anonymes', () => {
  it('compte un événement par jour UTC, type et cible (RG-28)', async () => {
    const { app, repos } = await makeApp();
    for (let i = 0; i < 3; i += 1) {
      expect((await app.inject({ method: 'POST', url: '/api/v1/events', payload: { type: 'project_open', target: 'cypki' } })).statusCode).toBe(204);
    }
    expect(await repos.stats.summary('2026-12-21', '2026-12-21')).toEqual([{ day: '2026-12-21', type: 'project_open', target: 'cypki', count: 3 }]);
  });

  it('refuse un type ou une cible hors liste', async () => {
    const { app } = await makeApp();
    expect((await app.inject({ method: 'POST', url: '/api/v1/events', payload: { type: 'click', target: 'cypki' } })).statusCode).toBe(400);
    expect((await app.inject({ method: 'POST', url: '/api/v1/events', payload: { type: 'page_view', target: '../etc/passwd' } })).statusCode).toBe(400);
  });
});

describe('administration', () => {
  it.each([
    ['sans jeton', {}],
    ['jeton inconnu', { authorization: 'Bearer un-autre-jeton-0123456789-abcdefghijklm' }],
    ['schéma Basic', { authorization: 'Basic YWRtaW46YWRtaW4=' }],
  ])('refuse %s (401)', async (_label, headers) => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/v1/admin/messages', headers });
    expect(res.statusCode).toBe(401);
    expect(res.headers['www-authenticate']).toBe('Bearer');
  });

  it('limite aussi les essais de faux jetons, toutes routes confondues (RG-23)', async () => {
    const { app } = await makeApp();
    const codes: number[] = [];
    for (let i = 0; i < 61; i += 1) codes.push((await app.inject({ method: 'GET', url: i % 2 ? '/api/v1/admin/audit' : '/api/v1/admin/messages' })).statusCode);
    expect(codes.slice(0, 60).every((c) => c === 401)).toBe(true);
    expect(codes[60]).toBe(429);
    expect((await app.inject({ method: 'GET', url: '/api/health' })).statusCode).toBe(200);
  });

  it('fait avancer un message selon ses transitions et trace l’action (RG-21, RG-31)', async () => {
    const { app } = await makeApp();
    await app.inject({ method: 'POST', url: '/api/v1/contact', payload: validContact });
    const [message] = (await app.inject({ method: 'GET', url: '/api/v1/admin/messages?status=new', headers: auth })).json();
    const skip = await app.inject({ method: 'PATCH', url: `/api/v1/admin/messages/${message.id}`, headers: auth, payload: { status: 'archived' } });
    expect(skip.statusCode).toBe(409);
    expect(skip.json()).toEqual({ error: 'invalid_transition', from: 'new', to: 'archived' });
    const read = await app.inject({ method: 'PATCH', url: `/api/v1/admin/messages/${message.id}`, headers: auth, payload: { status: 'read' } });
    expect(read.statusCode).toBe(200);
    expect(read.json().status).toBe('read');
    const auditLog = (await app.inject({ method: 'GET', url: '/api/v1/admin/audit', headers: auth })).json();
    expect(auditLog[0]).toMatchObject({ action: 'contact.read', entity: 'message_contact', entityId: message.id });
  });

  it('suit le cycle d’une demande d’accès jusqu’à l’envoi du code (RG-25)', async () => {
    const { app } = await makeApp();
    await app.inject({ method: 'POST', url: '/api/v1/access-requests', payload: { name: 'Awa', email: 'awa@example.org', organization: 'Banque exemple', elapsedMs: 9000 } });
    const [request] = (await app.inject({ method: 'GET', url: '/api/v1/admin/access-requests', headers: auth })).json();
    for (const status of ['accepted', 'code-sent', 'expired']) {
      const res = await app.inject({ method: 'PATCH', url: `/api/v1/admin/access-requests/${request.id}`, headers: auth, payload: { status } });
      expect(res.statusCode, status).toBe(200);
    }
  });

  it('crée, modifie, dépublie et supprime un projet', async () => {
    const { app } = await makeApp();
    const project = { id: 'quizy', title: 'Quizy', subtitle: 'Quiz et examens blancs', category: 'ai-augmented', isFlagship: true, stack: ['react'], problem: 'Réviser.', decisions: [], deliverables: ['cdc'], securityNotes: [] };
    const created = await app.inject({ method: 'PUT', url: '/api/v1/admin/projects/quizy', headers: auth, payload: { project, published: true } });
    expect(created.statusCode).toBe(201);
    const updated = await app.inject({ method: 'PUT', url: '/api/v1/admin/projects/quizy', headers: auth, payload: { project: { ...project, status: 'mvp' }, published: false } });
    expect(updated.statusCode).toBe(200);
    expect((await app.inject({ method: 'GET', url: '/api/v1/projects/quizy' })).statusCode).toBe(404);
    expect((await app.inject({ method: 'GET', url: '/api/v1/admin/projects/quizy', headers: auth })).json().status).toBe('mvp');
    expect((await app.inject({ method: 'DELETE', url: '/api/v1/admin/projects/quizy', headers: auth })).statusCode).toBe(204);
    expect((await app.inject({ method: 'DELETE', url: '/api/v1/admin/projects/quizy', headers: auth })).statusCode).toBe(404);
  });

  it('refuse un projet invalide en listant les problèmes', async () => {
    const { app } = await makeApp();
    const bad = { id: 'x', title: 'X', subtitle: 'X', category: 'inconnue', isFlagship: false, stack: ['outil-fantome'], problem: 'X', decisions: [], deliverables: [], securityNotes: [], semester: 'S1' };
    const res = await app.inject({ method: 'PUT', url: '/api/v1/admin/projects/x', headers: auth, payload: { project: bad, published: true } });
    expect(res.statusCode).toBe(400);
    expect(res.json().problems.join(' ')).toMatch(/catégorie inconnue.*outil inconnu|outil inconnu.*catégorie inconnue|semestre/);
  });

  it('refuse un identifiant d’URL différent de celui du projet', async () => {
    const { app } = await makeApp();
    const [cypki] = fixture().projects;
    const res = await app.inject({ method: 'PUT', url: '/api/v1/admin/projects/autre', headers: auth, payload: { project: cypki, published: true } });
    expect(res.statusCode).toBe(400);
  });

  it('exporte le snapshot publié avec son empreinte et trace l’export', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'POST', url: '/api/v1/admin/exports', headers: auth });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.export.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(body.export.projectCount).toBe(2);
    expect(body.snapshot.projects).toHaveLength(2);
  });

  it('refuse une plage de statistiques inversée (from > to) en 400', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/v1/admin/stats?from=2026-12-21&to=2026-12-01', headers: auth });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('validation');
  });

  it('accepte une plage d’un seul jour (from = to)', async () => {
    const { app } = await makeApp();
    const res = await app.inject({ method: 'GET', url: '/api/v1/admin/stats?from=2026-12-21&to=2026-12-21', headers: auth });
    expect(res.statusCode).toBe(200);
  });

  it('résume les statistiques des 30 derniers jours par défaut', async () => {
    const { app } = await makeApp();
    await app.inject({ method: 'POST', url: '/api/v1/events', payload: { type: 'page_view', target: 'accueil' } });
    const res = await app.inject({ method: 'GET', url: '/api/v1/admin/stats', headers: auth });
    expect(res.json()).toEqual({ from: '2026-11-22', to: '2026-12-21', rows: [{ day: '2026-12-21', type: 'page_view', target: 'accueil', count: 1 }] });
  });
});
