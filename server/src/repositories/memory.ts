// Stockage en mémoire : tests, démonstration locale et repli quand DATABASE_URL est absent.
// Rien n'est conservé au redémarrage : à ne pas utiliser en production.
import { randomUUID } from 'node:crypto';
import { sameDigest } from '../security/digest.js';
import { CATALOG_VERSION, restrictToProjects, type CatalogSnapshot, type Project } from '../domain/catalog.js';
import type { AccessRequest, AuditEntry, ContactMessage, ExportRecord, StatRow } from '../domain/inbox.js';
import type { Repositories, StoredProject } from './ports.js';

export interface MemoryOptions {
  snapshot?: CatalogSnapshot;
  /** Empreinte SHA-256 (hex) du jeton d'administration accepté. */
  adminTokenSha256?: string;
}

const emptySnapshot = (): CatalogSnapshot => ({
  version: CATALOG_VERSION,
  generatedAt: new Date(0).toISOString(),
  profile: { name: '', status: '', seeking: '', education: [], role: '', domains: [], location: '', motto: '', aiApproach: '', openness: '', corePillars: [], links: [] },
  projects: [],
  tools: [],
  skills: [],
  documents: [],
  languages: [],
  interests: [],
  interviewRex: [],
});

const clone = <T>(value: T): T => structuredClone(value);

export function createMemoryRepositories(options: MemoryOptions = {}): Repositories {
  let base = clone(options.snapshot ?? emptySnapshot());
  const projects = new Map<string, StoredProject>(base.projects.map((p) => [p.id, { project: p, published: true }]));
  const contacts = new Map<string, ContactMessage>();
  const requests = new Map<string, AccessRequest>();
  const stats = new Map<string, StatRow>();
  const audit: AuditEntry[] = [];
  const exportsDone: ExportRecord[] = [];

  const snapshotOf = (publishedOnly: boolean, generatedAt: Date): CatalogSnapshot => {
    const all = [...projects.values()];
    const full: CatalogSnapshot = { ...clone(base), generatedAt: generatedAt.toISOString(), projects: all.map((s) => clone(s.project)) };
    const keep = new Set(all.filter((s) => s.published || !publishedOnly).map((s) => s.project.id));
    return restrictToProjects(full, keep);
  };

  return {
    kind: 'memory',
    catalog: {
      async getSnapshot({ publishedOnly, generatedAt }) {
        return snapshotOf(publishedOnly, generatedAt);
      },
      async getProject(id, { publishedOnly }) {
        const stored = projects.get(id);
        if (!stored || (publishedOnly && !stored.published)) return null;
        return clone(stored.project);
      },
      async listToolIds() {
        return base.tools.map((t) => t.id);
      },
      async upsertProject(stored) {
        const existed = projects.has(stored.project.id);
        projects.set(stored.project.id, clone(stored));
        return existed ? 'updated' : 'created';
      },
      async deleteProject(id) {
        const existed = projects.delete(id);
        if (existed) {
          base = {
            ...base,
            skills: base.skills.map((s) => ({ ...s, projectIds: s.projectIds.filter((p) => p !== id) })).filter((s) => s.projectIds.length > 0),
            documents: base.documents.filter((d) => d.projectId !== id),
          };
        }
        return existed;
      },
      async importSnapshot(snapshot) {
        base = clone(snapshot);
        projects.clear();
        for (const p of snapshot.projects) projects.set(p.id, { project: clone(p) as Project, published: true });
      },
    },
    inbox: {
      async addContactMessage(message) {
        const saved: ContactMessage = { ...message, id: randomUUID(), status: 'new' };
        contacts.set(saved.id, saved);
        return clone(saved);
      },
      async listContactMessages(status) {
        return [...contacts.values()].filter((m) => !status || m.status === status).map(clone);
      },
      async getContactMessage(id) {
        const m = contacts.get(id);
        return m ? clone(m) : null;
      },
      async setContactStatus(id, status, at) {
        const m = contacts.get(id);
        if (!m) return null;
        m.status = status;
        m.handledAt = at;
        return clone(m);
      },
      async addAccessRequest(request) {
        const saved: AccessRequest = { ...request, id: randomUUID(), status: 'pending' };
        requests.set(saved.id, saved);
        return clone(saved);
      },
      async listAccessRequests(status) {
        return [...requests.values()].filter((r) => !status || r.status === status).map(clone);
      },
      async getAccessRequest(id) {
        const r = requests.get(id);
        return r ? clone(r) : null;
      },
      async setAccessStatus(id, status, at) {
        const r = requests.get(id);
        if (!r) return null;
        r.status = status;
        r.handledAt = at;
        return clone(r);
      },
      async purgeIpFingerprints(before) {
        let purged = 0;
        for (const item of [...contacts.values(), ...requests.values()]) {
          if (item.ipHash !== undefined && item.receivedAt < before) {
            delete item.ipHash;
            purged += 1;
          }
        }
        return purged;
      },
    },
    stats: {
      async increment(day, type, target) {
        const key = `${day}|${type}|${target}`;
        const row = stats.get(key) ?? { day, type, target, count: 0 };
        row.count += 1;
        stats.set(key, row);
      },
      async summary(from, to) {
        return [...stats.values()].filter((r) => r.day >= from && r.day <= to).sort((a, b) => a.day.localeCompare(b.day) || b.count - a.count).map(clone);
      },
    },
    admin: {
      async findAdminByTokenHash(sha256) {
        return options.adminTokenSha256 && sameDigest(sha256, options.adminTokenSha256) ? { adminId: 'admin-memoire' } : null;
      },
      async addAudit(entry) {
        audit.unshift({ ...entry, id: randomUUID() });
      },
      async listAudit(limit) {
        return audit.slice(0, limit).map(clone);
      },
      async recordExport(record) {
        const saved = { ...record, id: randomUUID() };
        exportsDone.unshift(saved);
        return clone(saved);
      },
    },
    async ping() {
      return true;
    },
    async close() {},
  };
}
