// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { loadConfig, ConfigError } from '../src/config.js';
import { SnapshotError, validateSnapshot } from '../src/domain/catalog.js';
import { canMoveAccess, canMoveContact } from '../src/domain/inbox.js';
import { sameDigest, sha256Hex } from '../src/security/digest.js';
import { looksAutomated } from '../src/routes/public.js';
import { sslOption } from '../src/repositories/postgres.js';
import { fixture } from './helpers.js';

describe('validation du snapshot', () => {
  it('accepte la fixture', () => expect(fixture().projects).toHaveLength(2));

  // Élément `index` d'une liste du snapshot, à modifier dans le test.
  const item = (s: Record<string, unknown>, key: string, index: number): Record<string, unknown> => {
    const found = (s[key] as Record<string, unknown>[])[index];
    if (!found) throw new Error(`${key}[${index}] absent de la fixture`);
    return found;
  };
  it.each([
    ['outil inconnu dans une pile', (s: Record<string, unknown>) => { item(s, 'projects', 0).stack = ['fantome']; }, /outil inconnu/],
    ['compétence sans projet', (s: Record<string, unknown>) => { item(s, 'skills', 0).projectIds = []; }, /au moins un projet/],
    ['dates dans le désordre', (s: Record<string, unknown>) => { item(s, 'projects', 1).dates = { start: '2026-12', mvpEnd: '2026-11' }; }, /désordre/],
    ['dépôt en http', (s: Record<string, unknown>) => { item(s, 'projects', 1).repoUrl = 'http://exemple.org'; }, /https/],
    ['document d’un projet inconnu', (s: Record<string, unknown>) => { item(s, 'documents', 0).projectId = 'absent'; }, /projet inconnu/],
    ['mauvaise version', (s: Record<string, unknown>) => { s.version = 2; }, /version/],
  ])('refuse : %s', (_label, mutate, expected) => {
    const s = JSON.parse(JSON.stringify(fixture())) as Record<string, unknown>;
    mutate(s);
    expect(() => validateSnapshot(s)).toThrow(SnapshotError);
    expect(() => validateSnapshot(s)).toThrow(expected);
  });
});

describe('transitions d’état', () => {
  it('suit le cycle des messages', () => {
    expect(canMoveContact('new', 'read')).toBe(true);
    expect(canMoveContact('new', 'archived')).toBe(false);
    expect(canMoveContact('spam', 'read')).toBe(false);
  });
  it('suit le cycle des demandes d’accès', () => {
    expect(canMoveAccess('pending', 'accepted')).toBe(true);
    expect(canMoveAccess('pending', 'code-sent')).toBe(false);
    expect(canMoveAccess('refused', 'accepted')).toBe(false);
  });
});

describe('configuration', () => {
  it('a des valeurs par défaut sûres hors production', () => {
    const c = loadConfig({});
    expect(c.port).toBe(3000);
    expect(c.allowedOrigins).toEqual(['http://localhost:5173']);
    expect(c.ipHashSalt).toHaveLength(64);
    expect(c.databaseUrl).toBeUndefined();
  });
  it.each([
    [undefined, false], ['false', false], ['true', true], ['1', 1], [' 2 ', 2],
  ])('TRUST_PROXY %j vaut %j', (raw, expected) => {
    expect(loadConfig(raw === undefined ? {} : { TRUST_PROXY: raw }).trustProxy).toBe(expected);
  });
  it.each([
    ['origine en http public', { ALLOWED_ORIGINS: 'http://exemple.org' }],
    ['port invalide', { PORT: '70000' }],
    ['TRUST_PROXY inconnu', { TRUST_PROXY: 'oui' }],
    ['TRUST_PROXY trop grand', { TRUST_PROXY: '99' }],
    ['empreinte de jeton invalide', { ADMIN_TOKEN_SHA256: 'abc' }],
    ['production sans sel', { NODE_ENV: 'production', DATABASE_URL: 'postgres://u:p@h/db' }],
    ['production sans base', { NODE_ENV: 'production', IP_HASH_SALT: 'x'.repeat(40) }],
  ])('refuse : %s', (_label, env) => {
    expect(() => loadConfig(env)).toThrow(ConfigError);
  });
});

describe('sécurité', () => {
  it('compare les empreintes en temps constant', () => {
    expect(sameDigest(sha256Hex('a'), sha256Hex('a'))).toBe(true);
    expect(sameDigest(sha256Hex('a'), sha256Hex('b'))).toBe(false);
    expect(sameDigest('', '')).toBe(false);
  });
  it('repère un envoi automatisé', () => {
    expect(looksAutomated({ website: 'x' })).toBe(true);
    expect(looksAutomated({ elapsedMs: 2999 })).toBe(true);
    expect(looksAutomated({ website: '', elapsedMs: 3000 })).toBe(false);
    expect(looksAutomated({})).toBe(false);
  });
});

describe('connexion PostgreSQL', () => {
  it('vérifie toujours le certificat TLS d’une base distante', () => {
    expect(sslOption('postgres://u:p@ep-exemple.eu-central-1.aws.neon.tech/neondb?sslmode=require')).toEqual({ rejectUnauthorized: true });
  });
  it('se passe de TLS en local ou sur un réseau Docker privé déclaré', () => {
    expect(sslOption('postgres://u:p@localhost:5432/portfolio')).toBeUndefined();
    expect(sslOption('postgres://u:p@127.0.0.1:55432/portfolio_test')).toBeUndefined();
    expect(sslOption('postgres://u:p@db:5432/portfolio?sslmode=disable')).toBeUndefined();
    expect(sslOption('postgres://u:p@db:5432/portfolio?sslmode=disabled')).toEqual({ rejectUnauthorized: true });
  });
});
