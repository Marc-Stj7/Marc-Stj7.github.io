// Écrit le snapshot publié de la base dans un fichier, pour reconstruire la version statique.
// Usage : npm run export:static -- <fichier-de-sortie.json>   (défaut : catalog.v1.json)
import { writeFile } from 'node:fs/promises';
import { createPool, createPostgresRepositories } from '../src/repositories/postgres.js';
import { exportStatic } from '../src/services/exportService.js';

const [file = 'catalog.v1.json'] = process.argv.slice(2);
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL est requis.');

const repos = createPostgresRepositories(createPool(url));
try {
  const { json, record } = await exportStatic(repos, new Date(), null);
  await writeFile(file, json, 'utf8');
  process.stdout.write(`Export écrit dans ${file} : ${record.projectCount} projets, empreinte SHA-256 ${record.sha256}.\n`);
} finally {
  await repos.close();
}
