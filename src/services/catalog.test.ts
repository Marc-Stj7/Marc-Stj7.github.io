import { describe, expect, it } from 'vitest';
import { bundledDocumentFiles } from '../data/documents';
import { documentMetas } from '../data/documentMetas';
import { categories, projects, statusLabels } from '../data/projects';
import { buildCatalogSnapshot, CATALOG_VERSION, CatalogError, parseCatalog } from './catalog';

const T = '2026-12-21T10:00:00.000Z';

describe('catalogue : contrat commun aux deux versions', () => {
  it('produit un catalogue version 1 complet et daté', () => {
    const c = buildCatalogSnapshot(T);
    expect(c.version).toBe(CATALOG_VERSION);
    expect(c.generatedAt).toBe(T);
    expect(c.projects).toBe(projects);
    expect(c.documents).toBe(documentMetas);
  });
  it('relit sans erreur le catalogue qu’il produit, y compris après passage en JSON', () => {
    const c = buildCatalogSnapshot(T);
    expect(parseCatalog(JSON.parse(JSON.stringify(c)))).toEqual(JSON.parse(JSON.stringify(c)));
  });
  it('refuse une racine, une version ou une liste invalide', () => {
    expect(() => parseCatalog([])).toThrow(CatalogError);
    expect(() => parseCatalog({ ...buildCatalogSnapshot(T), version: 2 })).toThrow(/version attendue/);
    expect(() => parseCatalog({ ...buildCatalogSnapshot(T), tools: 'x' })).toThrow(/tools/);
    expect(() => parseCatalog({ ...buildCatalogSnapshot(T), generatedAt: 'hier' })).toThrow(/generatedAt/);
  });
  it('refuse un document privé ou rattaché à un projet inconnu', () => {
    const c = buildCatalogSnapshot(T);
    const prive = { ...c, documents: [{ ...documentMetas[0], file: '05-contenu.md' }] };
    expect(() => parseCatalog(prive)).toThrow(/fichier refusé/);
    const orphelin = { ...c, documents: [{ ...documentMetas[0], projectId: 'inconnu' }] };
    expect(() => parseCatalog(orphelin)).toThrow(/projet inconnu/);
  });
  it('refuse des projets en double', () => {
    const c = buildCatalogSnapshot(T);
    expect(() => parseCatalog({ ...c, projects: [...c.projects, c.projects[0]] })).toThrow(/double/);
  });
});

describe('catalogue : documents publiés', () => {
  it('embarque exactement les fichiers déclarés dans documentMetas.ts', () => {
    expect(bundledDocumentFiles()).toEqual(documentMetas.map((d) => d.file).sort());
  });
});

describe('catalogue : avancement et catégories', () => {
  it('a un libellé pour chaque avancement et chaque projet suivi', () => {
    for (const p of projects) if (p.status) expect(statusLabels[p.status], p.id).toBeTruthy();
    expect(Object.keys(statusLabels).sort()).toEqual(['design', 'done', 'in-progress', 'mvp']);
  });
  it('classe chaque projet dans une catégorie déclarée, sans catégorie vide', () => {
    const ids = categories.map((c) => c.id);
    for (const p of projects) expect(ids, p.id).toContain(p.category);
    for (const c of categories) expect(projects.some((p) => p.category === c.id), c.id).toBe(true);
  });
  it('donne un titre précis à chaque projet, jamais un libellé générique', () => {
    for (const p of projects) expect(p.title, p.id).not.toMatch(/^(Projets?|Scripts?)( \w+)?$/);
  });
});
