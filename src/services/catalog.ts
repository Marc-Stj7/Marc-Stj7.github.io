// Catalogue du site au format commun aux deux versions (docs/12-formats-donnees.md, « Contrat du catalogue »).
// Aucun accès au navigateur ici : vite.config.ts réutilise ce module pour écrire dist/data/catalog.v1.json.
import { documentMetas } from '../data/documentMetas';
import { interests } from '../data/interests';
import { interviewRex } from '../data/interviewRex';
import { languages } from '../data/languages';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { skills } from '../data/skills';
import { tools } from '../data/tools';
import type { CatalogSnapshot } from '../types';

export const CATALOG_VERSION = 1;
/** Chemin du catalogue publié, relatif à la base du site. */
export const CATALOG_FILE = 'data/catalog.v1.json';

/** Le catalogue de la version statique, construit depuis src/data. */
export function buildCatalogSnapshot(generatedAt: string): CatalogSnapshot {
  return { version: CATALOG_VERSION, generatedAt, profile, projects, tools, skills, documents: documentMetas, languages, interests, interviewRex };
}

export class CatalogError extends Error {
  constructor(readonly problems: string[]) {
    super(`Catalogue invalide : ${problems.slice(0, 3).join(' ; ')}${problems.length > 3 ? ' ; …' : ''}`);
    this.name = 'CatalogError';
  }
}

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const LISTS = ['projects', 'tools', 'skills', 'documents', 'languages', 'interests', 'interviewRex'] as const;

/**
 * Contrôle de forme d'un catalogue reçu (fichier JSON ou API). La validation complète, champ par champ,
 * est faite par le serveur à l'import (server/src/domain/catalog.ts) ; ici on refuse ce qui casserait l'affichage.
 */
export function parseCatalog(value: unknown): CatalogSnapshot {
  if (!isRec(value)) throw new CatalogError(['la racine doit être un objet']);
  const problems: string[] = [];
  if (value.version !== CATALOG_VERSION) problems.push(`version attendue : ${CATALOG_VERSION}`);
  if (typeof value.generatedAt !== 'string' || Number.isNaN(Date.parse(value.generatedAt))) problems.push('generatedAt doit être une date ISO 8601');
  if (!isRec(value.profile) || typeof value.profile.name !== 'string') problems.push('profile manquant');
  for (const key of LISTS) {
    const list = value[key];
    if (!Array.isArray(list) || !list.every(isRec)) problems.push(`${key} doit être une liste d'objets`);
  }
  const projectsIn = Array.isArray(value.projects) ? value.projects.filter(isRec) : [];
  const ids = new Set(projectsIn.map((p) => p.id));
  if (projectsIn.some((p) => typeof p.id !== 'string') || ids.size !== projectsIn.length) problems.push('projects : identifiants absents ou en double');
  const docs = Array.isArray(value.documents) ? value.documents.filter(isRec) : [];
  for (const d of docs) {
    if (typeof d.file !== 'string' || /05-contenu/.test(d.file)) problems.push(`document ${String(d.id)} : fichier refusé`);
    if (!ids.has(d.projectId)) problems.push(`document ${String(d.id)} : projet inconnu`);
  }
  if (problems.length > 0) throw new CatalogError(problems);
  return value as unknown as CatalogSnapshot;
}
