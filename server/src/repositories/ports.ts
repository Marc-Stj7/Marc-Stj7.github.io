// Ports de persistance : l'application ne connaît que ces interfaces.
// Deux implémentations : memory.ts (tests, démonstration sans base) et postgres.ts (production, schéma de docs/13-modele-donnees.md).
import type { CatalogSnapshot, Project } from '../domain/catalog.js';
import type {
  AccessRequest,
  AccessStatus,
  AuditEntry,
  ContactMessage,
  ContactStatus,
  EventType,
  ExportRecord,
  NewAccessRequest,
  NewContactMessage,
  StatRow,
} from '../domain/inbox.js';

export interface StoredProject {
  project: Project;
  /** Un projet non publié reste invisible du public et absent de l'export statique (RG-05). */
  published: boolean;
}

export interface CatalogRepository {
  /** Snapshot complet ; `publishedOnly` retire les projets non publiés et ce qui les cite. */
  getSnapshot(options: { publishedOnly: boolean; generatedAt: Date }): Promise<CatalogSnapshot>;
  getProject(id: string, options: { publishedOnly: boolean }): Promise<Project | null>;
  /** Identifiants de tous les outils déclarés, utilisés ou non. */
  listToolIds(): Promise<string[]>;
  /** Crée ou remplace un projet. Renvoie `created` ou `updated`. */
  upsertProject(stored: StoredProject): Promise<'created' | 'updated'>;
  deleteProject(id: string): Promise<boolean>;
  /** Remplace tout le catalogue par un snapshot validé (amorçage depuis la version statique). */
  importSnapshot(snapshot: CatalogSnapshot): Promise<void>;
}

export interface InboxRepository {
  addContactMessage(message: NewContactMessage): Promise<ContactMessage>;
  listContactMessages(status?: ContactStatus): Promise<ContactMessage[]>;
  getContactMessage(id: string): Promise<ContactMessage | null>;
  setContactStatus(id: string, status: ContactStatus, at: Date): Promise<ContactMessage | null>;
  addAccessRequest(request: NewAccessRequest): Promise<AccessRequest>;
  listAccessRequests(status?: AccessStatus): Promise<AccessRequest[]>;
  getAccessRequest(id: string): Promise<AccessRequest | null>;
  setAccessStatus(id: string, status: AccessStatus, at: Date): Promise<AccessRequest | null>;
  /** RG-24 : efface les empreintes IP reçues avant `before`. Renvoie le nombre d'enregistrements modifiés. */
  purgeIpFingerprints(before: Date): Promise<number>;
}

export interface StatsRepository {
  increment(day: string, type: EventType, target: string): Promise<void>;
  /** Compteurs entre deux jours inclus (AAAA-MM-JJ). */
  summary(from: string, to: string): Promise<StatRow[]>;
}

export interface AdminRepository {
  /** Administrateur dont un jeton actif a cette empreinte SHA-256, ou null. Le jeton lui-même n'est jamais stocké. */
  findAdminByTokenHash(sha256: string, at: Date): Promise<{ adminId: string } | null>;
  addAudit(entry: Omit<AuditEntry, 'id'>): Promise<void>;
  listAudit(limit: number): Promise<AuditEntry[]>;
  recordExport(record: Omit<ExportRecord, 'id'>): Promise<ExportRecord>;
}

export interface Repositories {
  kind: 'memory' | 'postgres';
  catalog: CatalogRepository;
  inbox: InboxRepository;
  stats: StatsRepository;
  admin: AdminRepository;
  /** Vrai si le stockage répond. */
  ping(): Promise<boolean>;
  close(): Promise<void>;
}
