// Schémas JSON de validation des entrées (Fastify les compile avec Ajv). Tout champ inconnu est refusé.
import { ACCESS_STATUSES, CONTACT_STATUSES, EVENT_TYPES } from '../domain/inbox.js';

export const EMAIL = '^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$';
export const SLUG = '^[a-z0-9]+(-[a-z0-9]+)*$';
export const DAY = '^\\d{4}-\\d{2}-\\d{2}$';
/** Au moins un caractère visible : « "   " » passerait minLength avant le trim() et finirait vide en base. */
export const VISIBLE = '\\S';

/** Champs anti-spam communs (RG-22) : un piège invisible et la durée de saisie mesurée par le formulaire. */
const antiSpam = {
  website: { type: 'string', maxLength: 200 },
  elapsedMs: { type: 'integer', minimum: 0, maximum: 86_400_000 },
} as const;

export const contactBody = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'email', 'subject', 'message'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100, pattern: VISIBLE },
    email: { type: 'string', maxLength: 254, pattern: EMAIL },
    organization: { type: 'string', maxLength: 150 },
    subject: { type: 'string', minLength: 1, maxLength: 150, pattern: VISIBLE },
    message: { type: 'string', minLength: 10, maxLength: 5000 },
    ...antiSpam,
  },
} as const;

export const accessBody = {
  type: 'object',
  additionalProperties: false,
  required: ['name', 'email', 'organization'],
  properties: {
    name: { type: 'string', minLength: 1, maxLength: 100, pattern: VISIBLE },
    email: { type: 'string', maxLength: 254, pattern: EMAIL },
    organization: { type: 'string', minLength: 2, maxLength: 150, pattern: VISIBLE },
    role: { type: 'string', maxLength: 150 },
    message: { type: 'string', maxLength: 2000 },
    ...antiSpam,
  },
} as const;

export const eventBody = {
  type: 'object',
  additionalProperties: false,
  required: ['type', 'target'],
  properties: {
    type: { type: 'string', enum: [...EVENT_TYPES] },
    target: { type: 'string', maxLength: 64, pattern: SLUG },
  },
} as const;

export const idParam = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'string', maxLength: 64, pattern: '^[A-Za-z0-9-]+$' } },
} as const;

export const contactStatusBody = {
  type: 'object', additionalProperties: false, required: ['status'],
  properties: { status: { type: 'string', enum: [...CONTACT_STATUSES] } },
} as const;

export const accessStatusBody = {
  type: 'object', additionalProperties: false, required: ['status'],
  properties: { status: { type: 'string', enum: [...ACCESS_STATUSES] } },
} as const;

export const statusQuery = (values: readonly string[]) => ({
  type: 'object', additionalProperties: false,
  properties: { status: { type: 'string', enum: [...values] } },
}) as const;

export const statsQuery = {
  type: 'object', additionalProperties: false,
  properties: { from: { type: 'string', pattern: DAY }, to: { type: 'string', pattern: DAY } },
} as const;

export const auditQuery = {
  type: 'object', additionalProperties: false,
  properties: { limit: { type: 'integer', minimum: 1, maximum: 200, default: 50 } },
} as const;

export const projectBody = {
  type: 'object', additionalProperties: false, required: ['project', 'published'],
  properties: { project: { type: 'object' }, published: { type: 'boolean' } },
} as const;
