// @vitest-environment node
// Le MLD de docs/13-modele-donnees.md et le MPD (migration SQL) doivent décrire les mêmes tables et colonnes.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const sql = read('../db/migrations/001_schema_initial.sql');
const doc = read('../../docs/13-modele-donnees.md');

/** Tables et colonnes du MPD : CREATE TABLE nom ( colonne type … ). */
function mpd(): Map<string, string[]> {
  const tables = new Map<string, string[]>();
  for (const [, name, body] of sql.matchAll(/CREATE TABLE (\w+) \(([\s\S]*?)\n\);/g)) {
    const columns = (body ?? '').split('\n').map((l) => l.trim())
      .filter((l) => /^[a-z0-9_]+\s+(varchar|char|smallint|integer|bigint|boolean|text|timestamptz|date|uuid)/.test(l))
      .map((l) => l.split(/\s+/)[0] ?? '');
    tables.set(name ?? '', columns);
  }
  return tables;
}

/** Tables et colonnes du MLD : « - nom (**cle**, #etrangere, colonne) ». */
function mld(): Map<string, string[]> {
  const tables = new Map<string, string[]>();
  for (const [, name, columns] of doc.matchAll(/^- ([a-z_]+) \((.+)\)$/gm)) {
    tables.set(name ?? '', (columns ?? '').replace(/\*\*/g, '').split(',').map((c) => c.trim().replace(/^#/, '')));
  }
  return tables;
}

describe('modèle de données : MLD et MPD', () => {
  it('liste les mêmes 27 tables', () => {
    expect([...mld().keys()].sort()).toEqual([...mpd().keys()].sort());
    expect(mpd().size).toBe(27);
  });
  it('donne les mêmes colonnes, dans le même ordre', () => {
    const logical = mld();
    for (const [table, columns] of mpd()) expect(logical.get(table), table).toEqual(columns);
  });
  it('documente chaque table dans le dictionnaire de données', () => {
    for (const table of mpd().keys()) expect(doc, table).toContain(`### ${table}`);
  });
});
