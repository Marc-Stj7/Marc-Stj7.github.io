// Applique dans l'ordre les migrations SQL de db/migrations non encore appliquées, chacune dans une transaction.
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { createPool } from '../src/repositories/postgres.js';

// Compilé, ce fichier est dans dist/scripts/ ; lu par Vitest, il est dans scripts/.
const here = fileURLToPath(new URL('.', import.meta.url));
export const MIGRATIONS_DIR = here.includes(`${sep}dist${sep}`) ? join(here, '..', '..', 'db', 'migrations') : join(here, '..', 'db', 'migrations');

export async function migrate(pool: pg.Pool, log: (message: string) => void = () => {}, dir = MIGRATIONS_DIR): Promise<string[]> {
  await pool.query('CREATE TABLE IF NOT EXISTS schema_migrations (version varchar(100) PRIMARY KEY, applique_le timestamptz NOT NULL DEFAULT now())');
  const done = new Set((await pool.query('SELECT version FROM schema_migrations')).rows.map((r: { version: string }) => r.version));
  const files = (await readdir(dir)).filter((f) => /^\d{3}_[a-z0-9_]+\.sql$/.test(f)).sort();
  const applied: string[] = [];
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(join(dir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [file]);
      await client.query('COMMIT');
      applied.push(file);
      log(`appliquée : ${file}`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  return applied;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL est requis.');
  const pool = createPool(url);
  try {
    const applied = await migrate(pool, (m) => process.stdout.write(`${m}\n`));
    process.stdout.write(applied.length ? `${applied.length} migration(s) appliquée(s).\n` : 'Base déjà à jour.\n');
  } finally {
    await pool.end();
  }
}
