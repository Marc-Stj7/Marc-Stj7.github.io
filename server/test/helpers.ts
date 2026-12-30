import { readFileSync } from 'node:fs';
import { buildApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { validateSnapshot, type CatalogSnapshot } from '../src/domain/catalog.js';
import { createMemoryRepositories } from '../src/repositories/memory.js';
import type { Repositories } from '../src/repositories/ports.js';
import { sha256Hex } from '../src/security/digest.js';

export const ADMIN_TOKEN = 'jeton-de-test-0123456789-abcdefghijklmnop';
export const ORIGIN = 'https://marc-stj7.github.io';
export const NOW = new Date('2026-12-21T10:00:00.000Z');

export const fixture = (): CatalogSnapshot =>
  validateSnapshot(JSON.parse(readFileSync(new URL('./fixtures/catalog.v1.json', import.meta.url), 'utf8')));

export async function makeApp(repos?: Repositories) {
  const config = loadConfig({ ALLOWED_ORIGINS: ORIGIN, IP_HASH_SALT: 'sel-de-test-0123456789-0123456789-abc' });
  const store = repos ?? createMemoryRepositories({ snapshot: fixture(), adminTokenSha256: sha256Hex(ADMIN_TOKEN) });
  const app = await buildApp({ config, repos: store, now: () => NOW });
  return { app, repos: store };
}

export const auth = { authorization: `Bearer ${ADMIN_TOKEN}` };

export const validContact = {
  name: 'Awa Diop',
  email: 'Awa.Diop@example.org',
  organization: 'Banque exemple',
  subject: 'Stage DevSecOps',
  message: 'Bonjour, votre profil nous intéresse pour un stage.',
  website: '',
  elapsedMs: 12_000,
};
