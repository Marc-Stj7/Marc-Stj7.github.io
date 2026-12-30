// Remplace le catalogue de la base par un snapshot validé, par exemple dist/data/catalog.v1.json de la version statique.
// Usage : npm run db:seed -- <chemin-du-snapshot.json>
import { readFile } from 'node:fs/promises';
import { validateSnapshot } from '../src/domain/catalog.js';
import { createPool, createPostgresRepositories } from '../src/repositories/postgres.js';

const [file] = process.argv.slice(2);
const url = process.env.DATABASE_URL;
if (!file) throw new Error('Indiquer le chemin du snapshot : npm run db:seed -- ../dist/data/catalog.v1.json');
if (!url) throw new Error('DATABASE_URL est requis.');

const snapshot = validateSnapshot(JSON.parse(await readFile(file, 'utf8')));
const repos = createPostgresRepositories(createPool(url));
try {
  await repos.catalog.importSnapshot(snapshot);
  process.stdout.write(`Catalogue importé : ${snapshot.projects.length} projets, ${snapshot.tools.length} outils, ${snapshot.skills.length} compétences.\n`);
} finally {
  await repos.close();
}
