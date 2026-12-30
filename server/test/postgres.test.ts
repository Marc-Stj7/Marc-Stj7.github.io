// @vitest-environment node
// Tests d'intégration sur une vraie base : lancés seulement si TEST_DATABASE_URL est défini (base jetable, vidée à chaque exécution).
// Exemple : TEST_DATABASE_URL=postgres://portfolio:portfolio@127.0.0.1:55432/portfolio_test npm test
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { migrate } from '../scripts/migrate.js';
import { createPostgresRepositories } from '../src/repositories/postgres.js';
import type { Repositories } from '../src/repositories/ports.js';
import { sha256Hex } from '../src/security/digest.js';
import { auth, ADMIN_TOKEN, fixture, makeApp, validContact } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;

describe.skipIf(!url)('PostgreSQL : MPD et dépôt SQL', () => {
  let pool: pg.Pool;
  let repos: Repositories;

  beforeAll(async () => {
    pool = new pg.Pool({ connectionString: url });
    await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await migrate(pool);
    repos = createPostgresRepositories(pool);
  });
  afterAll(async () => { await pool.end(); });

  it('applique les migrations une seule fois', async () => {
    expect(await migrate(pool)).toEqual([]);
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> 'schema_migrations'");
    expect(rows[0].n).toBe(27);
  });

  it('relit à l’identique un snapshot importé', async () => {
    const snapshot = fixture();
    await repos.catalog.importSnapshot(snapshot);
    const back = await repos.catalog.getSnapshot({ publishedOnly: true, generatedAt: new Date(snapshot.generatedAt) });
    // Ordre des listes compris : la fixture déclare ses outils hors de l'ordre alphabétique.
    expect(back).toEqual(snapshot);
  });

  it.each([
    ['semestre sans cadre académique (RG-03)', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, cadre, semestre, ordre) VALUES ('a', 't', 's', 'p', 'foundations', 'personal', 'S1', 90)"],
    ['dates dans le désordre (RG-04)', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, date_debut, date_fin_mvp, ordre) VALUES ('b', 't', 's', 'p', 'foundations', '2026-12', '2026-01', 91)"],
    ['extrait de code incomplet', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, extrait_code, ordre) VALUES ('c', 't', 's', 'p', 'foundations', 'x', 92)"],
    ['dépôt en http', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, depot_url, ordre) VALUES ('d', 't', 's', 'p', 'foundations', 'http://x', 93)"],
    ['identifiant non conforme', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, ordre) VALUES ('Mauvais Id', 't', 's', 'p', 'foundations', 94)"],
    ['catégorie inconnue', "INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, ordre) VALUES ('e', 't', 's', 'p', 'inconnue', 95)"],
    ['fichier privé 05-contenu', "INSERT INTO document (id, projet_id, type, titre, resume, fichier, ordre) VALUES ('prive', 'cypki', 'cdc', 't', 'r', '05-contenu.md', 90)"],
    ['statut de message inconnu', "INSERT INTO message_contact (nom, email, sujet, message, statut) VALUES ('n', 'e@x.org', 's', 'message assez long', 'perdu')"],
    ['jeton expiré à sa création', "INSERT INTO administrateur (id, identifiant) VALUES ('00000000-0000-0000-0000-000000000001', 'x'); INSERT INTO jeton_api (administrateur_id, empreinte_sha256, libelle, cree_le, expire_le) VALUES ('00000000-0000-0000-0000-000000000001', repeat('a', 64), 'x', now(), now() - interval '1 day')"],
  ])('refuse en base : %s', async (_label, sql) => {
    await expect(pool.query(`BEGIN; ${sql}; COMMIT;`)).rejects.toThrow();
    await pool.query('ROLLBACK');
  });

  it('crée, dépublie et supprime un projet avec ses tables filles', async () => {
    const [cypki] = fixture().projects;
    if (!cypki) throw new Error('fixture incomplète');
    const copy = { ...cypki, id: 'copie', decisions: [{ choice: 'c', reason: 'r' }], securityNotes: ['n'], deliverables: ['cdc' as const] };
    expect(await repos.catalog.upsertProject({ project: copy, published: false })).toBe('created');
    expect(await repos.catalog.getProject('copie', { publishedOnly: true })).toBeNull();
    expect(await repos.catalog.getProject('copie', { publishedOnly: false })).toEqual(copy);
    expect(await repos.catalog.upsertProject({ project: { ...copy, title: 'Copie' }, published: true })).toBe('updated');
    expect((await repos.catalog.getProject('copie', { publishedOnly: true }))?.title).toBe('Copie');
    expect(await repos.catalog.deleteProject('copie')).toBe(true);
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM decision_technique WHERE projet_id = 'copie'");
    expect(rows[0].n).toBe(0);
  });

  it('cumule les statistiques du jour', async () => {
    await repos.stats.increment('2026-12-21', 'page_view', 'accueil');
    await repos.stats.increment('2026-12-21', 'page_view', 'accueil');
    expect(await repos.stats.summary('2026-12-01', '2026-12-31')).toEqual([{ day: '2026-12-21', type: 'page_view', target: 'accueil', count: 2 }]);
  });

  it('efface en base les empreintes IP de plus de 30 jours (RG-24)', async () => {
    await repos.inbox.addContactMessage({ name: 'Awa', email: 'awa@example.org', subject: 'Ancien', message: 'Message de test assez long.', ipHash: 'c'.repeat(64), receivedAt: new Date('2026-10-01T00:00:00Z') });
    await repos.inbox.addContactMessage({ name: 'Awa', email: 'awa@example.org', subject: 'Récent', message: 'Message de test assez long.', ipHash: 'd'.repeat(64), receivedAt: new Date('2026-12-20T00:00:00Z') });
    expect(await repos.inbox.purgeIpFingerprints(new Date('2026-11-21T00:00:00Z'))).toBeGreaterThanOrEqual(1);
    const bySubject = new Map((await repos.inbox.listContactMessages()).map((m) => [m.subject, m]));
    expect(bySubject.get('Ancien')?.ipHash).toBeUndefined();
    expect(bySubject.get('Récent')?.ipHash).toBe('d'.repeat(64));
  });

  it('n’accepte qu’un jeton actif, non révoqué et non expiré', async () => {
    const { rows } = await pool.query("INSERT INTO administrateur (identifiant) VALUES ('marcel') RETURNING id");
    const adminId = rows[0].id as string;
    await pool.query("INSERT INTO jeton_api (administrateur_id, empreinte_sha256, libelle, expire_le) VALUES ($1, $2, 'test', now() + interval '1 day')", [adminId, sha256Hex(ADMIN_TOKEN)]);
    await pool.query("INSERT INTO jeton_api (administrateur_id, empreinte_sha256, libelle, expire_le, revoque_le) VALUES ($1, $2, 'révoqué', now() + interval '1 day', now())", [adminId, sha256Hex('revoque')]);
    expect(await repos.admin.findAdminByTokenHash(sha256Hex(ADMIN_TOKEN), new Date())).toEqual({ adminId });
    expect(await repos.admin.findAdminByTokenHash(sha256Hex('revoque'), new Date())).toBeNull();
    expect(await repos.admin.findAdminByTokenHash(sha256Hex(ADMIN_TOKEN), new Date(Date.now() + 2 * 86_400_000))).toBeNull();
  });

  it('fait tourner l’API complète sur PostgreSQL : contact, traitement, export', async () => {
    const { app } = await makeApp(repos);
    expect((await app.inject({ method: 'GET', url: '/api/health' })).json()).toEqual({ status: 'ok', storage: 'postgres' });
    expect((await app.inject({ method: 'POST', url: '/api/v1/contact', payload: validContact })).statusCode).toBe(202);
    const [message] = (await app.inject({ method: 'GET', url: '/api/v1/admin/messages', headers: auth })).json();
    expect(message.email).toBe('awa.diop@example.org');
    expect((await app.inject({ method: 'PATCH', url: `/api/v1/admin/messages/${message.id}`, headers: auth, payload: { status: 'read' } })).statusCode).toBe(200);
    const exported = await app.inject({ method: 'POST', url: '/api/v1/admin/exports', headers: auth });
    expect(exported.statusCode).toBe(201);
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM export_statique');
    expect(rows[0].n).toBe(1);
    const audit = (await app.inject({ method: 'GET', url: '/api/v1/admin/audit', headers: auth })).json();
    expect(audit.map((a: { action: string }) => a.action)).toEqual(['export.create', 'contact.read']);
  });
});
