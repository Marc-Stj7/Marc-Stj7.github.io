// Stockage PostgreSQL : implémente les ports sur le schéma de db/migrations (MPD de docs/13-modele-donnees.md).
// Toutes les requêtes sont paramétrées ($1, $2…) : aucune valeur n'est concaténée dans le SQL.
import pg from 'pg';
import {
  CATALOG_VERSION,
  DELIVERABLES,
  restrictToProjects,
  type CatalogSnapshot,
  type Profile,
  type Project,
} from '../domain/catalog.js';
import type { AccessRequest, AccessStatus, AuditEntry, ContactMessage, ContactStatus, ExportRecord, StatRow } from '../domain/inbox.js';
import type { Repositories, StoredProject } from './ports.js';

type Row = Record<string, unknown>;
const str = (v: unknown): string => String(v);
const opt = (v: unknown): string | undefined => (v === null || v === undefined ? undefined : String(v));
const date = (v: unknown): Date => (v instanceof Date ? v : new Date(String(v)));

async function inTransaction<T>(pool: pg.Pool, work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

const groupBy = (rows: Row[], key: string): Map<string, Row[]> => {
  const map = new Map<string, Row[]>();
  for (const row of rows) {
    const k = str(row[key]);
    map.set(k, [...(map.get(k) ?? []), row]);
  }
  return map;
};

/** Assemble un projet à partir de sa ligne et de ses tables filles, sans champ optionnel vide. */
function toProject(row: Row, children: { decisions: Row[]; notes: Row[]; tools: Row[]; deliverables: Row[] }): Project {
  const project: Project = {
    id: str(row.id),
    title: str(row.titre),
    subtitle: str(row.sous_titre),
    category: str(row.categorie_code) as Project['category'],
    isFlagship: Boolean(row.est_phare),
    stack: children.tools.map((t) => str(t.outil_id)),
    problem: str(row.probleme),
    decisions: children.decisions.map((d) => ({ choice: str(d.choix), reason: str(d.raison) })),
    deliverables: DELIVERABLES.filter((code) => children.deliverables.some((d) => d.livrable_code === code)),
    securityNotes: children.notes.map((n) => str(n.texte)),
  };
  const origin = opt(row.cadre);
  if (origin) project.origin = origin as Project['origin'];
  const semester = opt(row.semestre);
  if (semester) project.semester = semester;
  const status = opt(row.statut);
  if (status) project.status = status as Project['status'];
  const aiRole = opt(row.role_ia);
  if (aiRole) project.aiRole = aiRole as Project['aiRole'];
  const dates = { start: opt(row.date_debut), mvpEnd: opt(row.date_fin_mvp), end: opt(row.date_fin) };
  if (dates.start || dates.mvpEnd || dates.end) {
    project.dates = Object.fromEntries(Object.entries(dates).filter(([, v]) => v !== undefined));
  }
  const diagram = opt(row.diagramme_mermaid);
  if (diagram) project.mermaidDiagram = diagram;
  if (row.extrait_code !== null && row.extrait_code !== undefined) {
    project.codeSnippet = { language: str(row.extrait_langage), filename: str(row.extrait_fichier), code: str(row.extrait_code) };
  }
  const repoUrl = opt(row.depot_url);
  if (repoUrl) project.repoUrl = repoUrl;
  const absence = opt(row.absence_documents);
  if (absence) project.documentsAbsence = absence as Project['documentsAbsence'];
  return project;
}

const toContact = (r: Row): ContactMessage => {
  const m: ContactMessage = {
    id: str(r.id), name: str(r.nom), email: str(r.email), subject: str(r.sujet), message: str(r.message),
    status: str(r.statut) as ContactStatus, ...(r.empreinte_ip ? { ipHash: str(r.empreinte_ip) } : {}), receivedAt: date(r.recu_le),
  };
  if (r.organisation) m.organization = str(r.organisation);
  if (r.traite_le) m.handledAt = date(r.traite_le);
  return m;
};

const toAccess = (r: Row): AccessRequest => {
  const a: AccessRequest = {
    id: str(r.id), name: str(r.nom), email: str(r.email), organization: str(r.organisation),
    status: str(r.statut) as AccessStatus, ...(r.empreinte_ip ? { ipHash: str(r.empreinte_ip) } : {}), receivedAt: date(r.recue_le),
  };
  if (r.poste) a.role = str(r.poste);
  if (r.message) a.message = str(r.message);
  if (r.traitee_le) a.handledAt = date(r.traitee_le);
  return a;
};

async function writeProjectChildren(client: pg.PoolClient, p: Project): Promise<void> {
  for (const table of ['decision_technique', 'note_securite', 'projet_outil', 'projet_livrable']) {
    await client.query(`DELETE FROM ${table} WHERE projet_id = $1`, [p.id]);
  }
  for (const [i, d] of p.decisions.entries()) {
    await client.query('INSERT INTO decision_technique (projet_id, choix, raison, ordre) VALUES ($1, $2, $3, $4)', [p.id, d.choice, d.reason, i + 1]);
  }
  for (const [i, n] of p.securityNotes.entries()) {
    await client.query('INSERT INTO note_securite (projet_id, texte, ordre) VALUES ($1, $2, $3)', [p.id, n, i + 1]);
  }
  for (const [i, t] of p.stack.entries()) {
    await client.query('INSERT INTO projet_outil (projet_id, outil_id, ordre) VALUES ($1, $2, $3)', [p.id, t, i + 1]);
  }
  for (const code of p.deliverables) {
    await client.query('INSERT INTO projet_livrable (projet_id, livrable_code) VALUES ($1, $2)', [p.id, code]);
  }
}

async function writeProject(client: pg.PoolClient, p: Project, published: boolean, order: number | null): Promise<void> {
  await client.query(
    `INSERT INTO projet (id, titre, sous_titre, probleme, categorie_code, est_phare, cadre, semestre, statut, role_ia,
       date_debut, date_fin_mvp, date_fin, diagramme_mermaid, extrait_langage, extrait_fichier, extrait_code,
       depot_url, absence_documents, est_publie, ordre)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
       COALESCE($21, (SELECT COALESCE(MAX(ordre), 0) + 1 FROM projet)))
     ON CONFLICT (id) DO UPDATE SET
       titre = EXCLUDED.titre, sous_titre = EXCLUDED.sous_titre, probleme = EXCLUDED.probleme,
       categorie_code = EXCLUDED.categorie_code, est_phare = EXCLUDED.est_phare, cadre = EXCLUDED.cadre,
       semestre = EXCLUDED.semestre, statut = EXCLUDED.statut, role_ia = EXCLUDED.role_ia,
       date_debut = EXCLUDED.date_debut, date_fin_mvp = EXCLUDED.date_fin_mvp, date_fin = EXCLUDED.date_fin,
       diagramme_mermaid = EXCLUDED.diagramme_mermaid, extrait_langage = EXCLUDED.extrait_langage,
       extrait_fichier = EXCLUDED.extrait_fichier, extrait_code = EXCLUDED.extrait_code,
       depot_url = EXCLUDED.depot_url, absence_documents = EXCLUDED.absence_documents,
       est_publie = EXCLUDED.est_publie, modifie_le = now()`,
    [
      p.id, p.title, p.subtitle, p.problem, p.category, p.isFlagship, p.origin ?? null, p.semester ?? null,
      p.status ?? null, p.aiRole ?? null, p.dates?.start ?? null, p.dates?.mvpEnd ?? null, p.dates?.end ?? null,
      p.mermaidDiagram ?? null, p.codeSnippet?.language ?? null, p.codeSnippet?.filename ?? null,
      p.codeSnippet?.code ?? null, p.repoUrl ?? null, p.documentsAbsence ?? null, published, order,
    ],
  );
  await writeProjectChildren(client, p);
}

export function createPostgresRepositories(pool: pg.Pool): Repositories {
  return {
    kind: 'postgres',
    catalog: {
      async getSnapshot({ publishedOnly, generatedAt }) {
        const q = async (sql: string, params: unknown[] = []) => (await pool.query(sql, params)).rows as Row[];
        const [profileRows, elements, links, tools, projects, decisions, notes, projectTools, deliverables, skills, skillProjects, documents, languages, interests, rex, rexThemes] = await Promise.all([
          q('SELECT * FROM profil WHERE id = 1'),
          q('SELECT type, texte FROM element_profil ORDER BY type, ordre'),
          q('SELECT libelle, url FROM lien_profil ORDER BY ordre'),
          q('SELECT id, libelle, type, description FROM outil ORDER BY ordre'),
          q('SELECT * FROM projet ORDER BY ordre'),
          q('SELECT projet_id, choix, raison FROM decision_technique ORDER BY projet_id, ordre'),
          q('SELECT projet_id, texte FROM note_securite ORDER BY projet_id, ordre'),
          q('SELECT projet_id, outil_id FROM projet_outil ORDER BY projet_id, ordre'),
          q('SELECT projet_id, livrable_code FROM projet_livrable'),
          q('SELECT id, libelle, domaine FROM competence ORDER BY ordre'),
          q('SELECT competence_id, projet_id FROM competence_projet ORDER BY competence_id, ordre'),
          q('SELECT id, projet_id, type, titre, resume, fichier FROM document ORDER BY ordre'),
          q('SELECT lp.langue_code, l.libelle, lp.niveau FROM langue_parlee lp JOIN langue l ON l.code = lp.langue_code ORDER BY lp.ordre'),
          q('SELECT id, libelle FROM centre_interet ORDER BY ordre'),
          q(`SELECT id, poste_vise, analyse_personnelle, action_corrective FROM rex_entretien ${publishedOnly ? 'WHERE est_publie' : ''} ORDER BY ordre`),
          q('SELECT rex_id, theme FROM rex_theme ORDER BY rex_id, ordre'),
        ]);
        const pr = profileRows[0];
        const textsOf = (type: string) => elements.filter((e) => e.type === type).map((e) => str(e.texte));
        const profile: Profile = pr
          ? {
              name: str(pr.nom), status: str(pr.statut), seeking: str(pr.recherche), role: str(pr.role),
              education: textsOf('formation'), domains: textsOf('domaine'), corePillars: textsOf('pilier'),
              location: str(pr.localisation), motto: str(pr.devise), aiApproach: str(pr.approche_ia),
              openness: str(pr.ouverture), links: links.map((l) => ({ label: str(l.libelle), url: str(l.url) })),
            }
          : { name: '', status: '', seeking: '', education: [], role: '', domains: [], location: '', motto: '', aiApproach: '', openness: '', corePillars: [], links: [] };
        if (pr?.principe) profile.principle = str(pr.principe);

        const byProject = { decisions: groupBy(decisions, 'projet_id'), notes: groupBy(notes, 'projet_id'), tools: groupBy(projectTools, 'projet_id'), deliverables: groupBy(deliverables, 'projet_id') };
        const skillLinks = groupBy(skillProjects, 'competence_id');
        const themes = groupBy(rexThemes, 'rex_id');
        const snapshot: CatalogSnapshot = {
          version: CATALOG_VERSION,
          generatedAt: generatedAt.toISOString(),
          profile,
          projects: projects.map((row) => toProject(row, {
            decisions: byProject.decisions.get(str(row.id)) ?? [],
            notes: byProject.notes.get(str(row.id)) ?? [],
            tools: byProject.tools.get(str(row.id)) ?? [],
            deliverables: byProject.deliverables.get(str(row.id)) ?? [],
          })),
          tools: tools.map((t) => ({ id: str(t.id), label: str(t.libelle), kind: str(t.type) as never, ...(t.description ? { description: str(t.description) } : {}) })),
          skills: skills.map((s) => ({ id: str(s.id), label: str(s.libelle), domain: str(s.domaine) as never, projectIds: (skillLinks.get(str(s.id)) ?? []).map((l) => str(l.projet_id)) })),
          documents: documents.map((d) => ({ id: str(d.id), projectId: str(d.projet_id), kind: str(d.type) as never, title: str(d.titre), summary: str(d.resume), file: str(d.fichier) })),
          languages: languages.map((l) => ({ id: str(l.langue_code), label: str(l.libelle), ...(l.niveau ? { level: str(l.niveau) } : {}) })),
          interests: interests.map((i) => ({ id: str(i.id), label: str(i.libelle) })),
          interviewRex: rex.map((r) => ({ id: str(r.id), targetRole: str(r.poste_vise), keyTopics: (themes.get(str(r.id)) ?? []).map((t) => str(t.theme)), selfAnalysis: str(r.analyse_personnelle), actionTaken: str(r.action_corrective) })),
        };
        if (!publishedOnly) return snapshot;
        const published = new Set(projects.filter((row) => row.est_publie === true).map((row) => str(row.id)));
        return restrictToProjects(snapshot, published);
      },

      async getProject(id, { publishedOnly }) {
        const { rows } = await pool.query(`SELECT * FROM projet WHERE id = $1 ${publishedOnly ? 'AND est_publie' : ''}`, [id]);
        const row = rows[0] as Row | undefined;
        if (!row) return null;
        const [decisions, notes, tools, deliverables] = await Promise.all([
          pool.query('SELECT choix, raison FROM decision_technique WHERE projet_id = $1 ORDER BY ordre', [id]),
          pool.query('SELECT texte FROM note_securite WHERE projet_id = $1 ORDER BY ordre', [id]),
          pool.query('SELECT outil_id FROM projet_outil WHERE projet_id = $1 ORDER BY ordre', [id]),
          pool.query('SELECT livrable_code FROM projet_livrable WHERE projet_id = $1', [id]),
        ]);
        return toProject(row, { decisions: decisions.rows, notes: notes.rows, tools: tools.rows, deliverables: deliverables.rows });
      },

      async listToolIds() {
        const { rows } = await pool.query('SELECT id FROM outil ORDER BY id');
        return (rows as Row[]).map((r) => str(r.id));
      },

      async upsertProject({ project, published }: StoredProject) {
        return inTransaction(pool, async (client) => {
          const existing = await client.query('SELECT 1 FROM projet WHERE id = $1 FOR UPDATE', [project.id]);
          await writeProject(client, project, published, null);
          return existing.rowCount ? 'updated' : 'created';
        });
      },

      async deleteProject(id) {
        const { rowCount } = await pool.query('DELETE FROM projet WHERE id = $1', [id]);
        return (rowCount ?? 0) > 0;
      },

      async importSnapshot(s) {
        await inTransaction(pool, async (client) => {
          for (const table of ['competence_projet', 'competence', 'document', 'projet', 'outil', 'element_profil', 'lien_profil', 'profil', 'langue_parlee', 'centre_interet', 'rex_entretien']) {
            await client.query(`DELETE FROM ${table}`);
          }
          const p = s.profile;
          await client.query(
            `INSERT INTO profil (id, nom, statut, recherche, role, localisation, devise, principe, approche_ia, ouverture)
             VALUES (1, $1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [p.name, p.status, p.seeking, p.role, p.location, p.motto, p.principle ?? null, p.aiApproach, p.openness],
          );
          const elements: [string, string[]][] = [['formation', p.education], ['domaine', p.domains], ['pilier', p.corePillars]];
          for (const [type, texts] of elements) {
            for (const [i, text] of texts.entries()) await client.query('INSERT INTO element_profil (type, texte, ordre) VALUES ($1, $2, $3)', [type, text, i + 1]);
          }
          for (const [i, l] of p.links.entries()) await client.query('INSERT INTO lien_profil (libelle, url, ordre) VALUES ($1, $2, $3)', [l.label, l.url, i + 1]);
          for (const [i, t] of s.tools.entries()) await client.query('INSERT INTO outil (id, libelle, type, description, ordre) VALUES ($1, $2, $3, $4, $5)', [t.id, t.label, t.kind, t.description ?? null, i + 1]);
          for (const [i, project] of s.projects.entries()) await writeProject(client, project, true, i + 1);
          for (const [i, skill] of s.skills.entries()) {
            await client.query('INSERT INTO competence (id, libelle, domaine, ordre) VALUES ($1, $2, $3, $4)', [skill.id, skill.label, skill.domain, i + 1]);
            for (const [j, projectId] of skill.projectIds.entries()) {
              await client.query('INSERT INTO competence_projet (competence_id, projet_id, ordre) VALUES ($1, $2, $3)', [skill.id, projectId, j + 1]);
            }
          }
          for (const [i, d] of s.documents.entries()) {
            await client.query('INSERT INTO document (id, projet_id, type, titre, resume, fichier, ordre) VALUES ($1, $2, $3, $4, $5, $6, $7)', [d.id, d.projectId, d.kind, d.title, d.summary, d.file, i + 1]);
          }
          for (const [i, l] of s.languages.entries()) {
            await client.query('INSERT INTO langue (code, libelle) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING', [l.id, l.label]);
            await client.query('INSERT INTO langue_parlee (langue_code, niveau, ordre) VALUES ($1, $2, $3)', [l.id, l.level ?? null, i + 1]);
          }
          for (const [i, interest] of s.interests.entries()) await client.query('INSERT INTO centre_interet (id, libelle, ordre) VALUES ($1, $2, $3)', [interest.id, interest.label, i + 1]);
          for (const [i, r] of s.interviewRex.entries()) {
            await client.query('INSERT INTO rex_entretien (id, poste_vise, analyse_personnelle, action_corrective, est_publie, ordre) VALUES ($1, $2, $3, $4, true, $5)', [r.id, r.targetRole, r.selfAnalysis, r.actionTaken, i + 1]);
            for (const [j, theme] of r.keyTopics.entries()) await client.query('INSERT INTO rex_theme (rex_id, ordre, theme) VALUES ($1, $2, $3)', [r.id, j + 1, theme]);
          }
        });
      },
    },

    inbox: {
      async addContactMessage(m) {
        const { rows } = await pool.query(
          `INSERT INTO message_contact (nom, email, organisation, sujet, message, empreinte_ip, recu_le)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [m.name, m.email, m.organization ?? null, m.subject, m.message, m.ipHash, m.receivedAt],
        );
        return toContact(rows[0] as Row);
      },
      async listContactMessages(status) {
        const { rows } = status
          ? await pool.query('SELECT * FROM message_contact WHERE statut = $1 ORDER BY recu_le DESC', [status])
          : await pool.query('SELECT * FROM message_contact ORDER BY recu_le DESC');
        return (rows as Row[]).map(toContact);
      },
      async getContactMessage(id) {
        const { rows } = await pool.query('SELECT * FROM message_contact WHERE id = $1', [id]);
        return rows[0] ? toContact(rows[0] as Row) : null;
      },
      async setContactStatus(id, status, at) {
        const { rows } = await pool.query('UPDATE message_contact SET statut = $2, traite_le = $3 WHERE id = $1 RETURNING *', [id, status, at]);
        return rows[0] ? toContact(rows[0] as Row) : null;
      },
      async addAccessRequest(r) {
        const { rows } = await pool.query(
          `INSERT INTO demande_acces (nom, email, organisation, poste, message, empreinte_ip, recue_le)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          [r.name, r.email, r.organization, r.role ?? null, r.message ?? null, r.ipHash, r.receivedAt],
        );
        return toAccess(rows[0] as Row);
      },
      async listAccessRequests(status) {
        const { rows } = status
          ? await pool.query('SELECT * FROM demande_acces WHERE statut = $1 ORDER BY recue_le DESC', [status])
          : await pool.query('SELECT * FROM demande_acces ORDER BY recue_le DESC');
        return (rows as Row[]).map(toAccess);
      },
      async getAccessRequest(id) {
        const { rows } = await pool.query('SELECT * FROM demande_acces WHERE id = $1', [id]);
        return rows[0] ? toAccess(rows[0] as Row) : null;
      },
      async setAccessStatus(id, status, at) {
        const { rows } = await pool.query('UPDATE demande_acces SET statut = $2, traitee_le = $3 WHERE id = $1 RETURNING *', [id, status, at]);
        return rows[0] ? toAccess(rows[0] as Row) : null;
      },
      async purgeIpFingerprints(before) {
        return inTransaction(pool, async (client) => {
          const a = await client.query('UPDATE message_contact SET empreinte_ip = NULL WHERE empreinte_ip IS NOT NULL AND recu_le < $1', [before]);
          const b = await client.query('UPDATE demande_acces SET empreinte_ip = NULL WHERE empreinte_ip IS NOT NULL AND recue_le < $1', [before]);
          return (a.rowCount ?? 0) + (b.rowCount ?? 0);
        });
      },
    },

    stats: {
      async increment(day, type, target) {
        await pool.query(
          `INSERT INTO statistique_jour (jour, type_evenement, cible, compteur) VALUES ($1, $2, $3, 1)
           ON CONFLICT (jour, type_evenement, cible) DO UPDATE SET compteur = statistique_jour.compteur + 1`,
          [day, type, target],
        );
      },
      async summary(from, to) {
        const { rows } = await pool.query(
          `SELECT to_char(jour, 'YYYY-MM-DD') AS day, type_evenement AS type, cible AS target, compteur AS count
           FROM statistique_jour WHERE jour BETWEEN $1 AND $2 ORDER BY jour, compteur DESC`,
          [from, to],
        );
        return (rows as Row[]).map((r): StatRow => ({ day: str(r.day), type: str(r.type) as StatRow['type'], target: str(r.target), count: Number(r.count) }));
      },
    },

    admin: {
      async findAdminByTokenHash(sha256, at) {
        const { rows } = await pool.query(
          `UPDATE jeton_api SET dernier_usage_le = $2
           WHERE empreinte_sha256 = $1 AND revoque_le IS NULL AND expire_le > $2
           RETURNING administrateur_id`,
          [sha256, at],
        );
        return rows[0] ? { adminId: str((rows[0] as Row).administrateur_id) } : null;
      },
      async addAudit(e) {
        await pool.query(
          'INSERT INTO journal_audit (administrateur_id, action, entite, entite_id, survenu_le) VALUES ($1, $2, $3, $4, $5)',
          [e.adminId, e.action, e.entity, e.entityId, e.at],
        );
      },
      async listAudit(limit) {
        const { rows } = await pool.query('SELECT * FROM journal_audit ORDER BY survenu_le DESC, id DESC LIMIT $1', [limit]);
        return (rows as Row[]).map((r): AuditEntry => ({
          id: str(r.id), adminId: r.administrateur_id ? str(r.administrateur_id) : null, action: str(r.action),
          entity: str(r.entite), entityId: r.entite_id ? str(r.entite_id) : null, at: date(r.survenu_le),
        }));
      },
      async recordExport(e) {
        const { rows } = await pool.query(
          'INSERT INTO export_statique (administrateur_id, lance_le, empreinte_sha256, nb_projets) VALUES ($1, $2, $3, $4) RETURNING id',
          [e.adminId, e.startedAt, e.sha256, e.projectCount],
        );
        return { ...e, id: str((rows[0] as Row).id) } satisfies ExportRecord;
      },
    },

    async ping() {
      try {
        await pool.query('SELECT 1');
        return true;
      } catch {
        return false;
      }
    },
    async close() {
      await pool.end();
    },
  };
}

/** Pool PostgreSQL avec TLS exigé hors réseau local (Neon impose TLS). */
/**
 * TLS vérifié partout (Neon l'exige), sauf base locale ou réseau Docker privé déclaré par « sslmode=disable »
 * (infra/docker-compose.full.yml). Jamais de TLS sans vérification du certificat.
 */
export function sslOption(databaseUrl: string): { rejectUnauthorized: true } | undefined {
  const local = /@(localhost|127\.0\.0\.1|\[::1\])[:/]/.test(databaseUrl);
  const disabled = /[?&]sslmode=disable(&|$)/.test(databaseUrl);
  return local || disabled ? undefined : { rejectUnauthorized: true };
}

export function createPool(databaseUrl: string): pg.Pool {
  const ssl = sslOption(databaseUrl);
  return new pg.Pool({ connectionString: databaseUrl, max: 5, idleTimeoutMillis: 30_000, ...(ssl ? { ssl } : {}) });
}

