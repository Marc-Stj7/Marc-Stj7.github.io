// Messages de contact, demandes d'accès recruteur et événements statistiques.
// Les transitions d'état suivent les diagrammes d'états de docs/14-uml.md (RG-20 à RG-27 de docs/02-daf.md).

export const CONTACT_STATUSES = ['new', 'read', 'handled', 'archived', 'spam'] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const ACCESS_STATUSES = ['pending', 'accepted', 'refused', 'code-sent', 'expired'] as const;
export type AccessStatus = (typeof ACCESS_STATUSES)[number];

const contactTransitions: Record<ContactStatus, readonly ContactStatus[]> = {
  new: ['read', 'spam'],
  read: ['handled', 'spam'],
  handled: ['archived'],
  archived: [],
  spam: [],
};

const accessTransitions: Record<AccessStatus, readonly AccessStatus[]> = {
  pending: ['accepted', 'refused'],
  accepted: ['code-sent', 'refused'],
  'code-sent': ['expired'],
  refused: [],
  expired: [],
};

export const canMoveContact = (from: ContactStatus, to: ContactStatus): boolean => contactTransitions[from].includes(to);
export const canMoveAccess = (from: AccessStatus, to: AccessStatus): boolean => accessTransitions[from].includes(to);

export interface NewContactMessage {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  ipHash: string;
  receivedAt: Date;
}

/** Après 30 jours, l'empreinte IP est effacée (RG-24) : `ipHash` devient absent. */
export interface ContactMessage extends Omit<NewContactMessage, 'ipHash'> {
  id: string;
  status: ContactStatus;
  ipHash?: string;
  handledAt?: Date;
}

export interface NewAccessRequest {
  name: string;
  email: string;
  organization: string;
  role?: string;
  message?: string;
  ipHash: string;
  receivedAt: Date;
}

/** Aucun code recruteur n'est jamais stocké : il reste dans KeePassXC (docs/06-securite.md). */
export interface AccessRequest extends Omit<NewAccessRequest, 'ipHash'> {
  id: string;
  status: AccessStatus;
  ipHash?: string;
  handledAt?: Date;
}

/** RG-24 : durée de conservation des empreintes IP, utiles seulement contre les abus récents. */
export const IP_RETENTION_DAYS = 30;

/** Date avant laquelle les empreintes IP doivent être effacées. */
export const ipRetentionCutoff = (now: Date): Date => new Date(now.getTime() - IP_RETENTION_DAYS * 86_400_000);

export const EVENT_TYPES = ['page_view', 'project_open', 'document_open', 'skill_filter'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** Compteur agrégé par jour : ni adresse IP, ni cookie, ni identifiant de visiteur. */
export interface StatRow {
  day: string;
  type: EventType;
  target: string;
  count: number;
}

export interface AuditEntry {
  id: string;
  adminId: string | null;
  action: string;
  entity: string;
  entityId: string | null;
  at: Date;
}

export interface ExportRecord {
  id: string;
  adminId: string | null;
  startedAt: Date;
  sha256: string;
  projectCount: number;
}

/** Jour UTC au format AAAA-MM-JJ. */
export const utcDay = (d: Date): string => d.toISOString().slice(0, 10);
