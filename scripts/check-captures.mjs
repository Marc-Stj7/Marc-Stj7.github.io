// Contrôle les captures d'écran : npm run captures:check  (ajouter -- --strict avant la mise en ligne).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkCaptures } from './captures-core.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const CAPTURES_DIR = join(root, 'public', 'captures');

/** Tous les fichiers de public/captures/<projet>/, indexés « projet/fichier ». */
export function readCaptureFiles(dir = CAPTURES_DIR) {
  const files = new Map();
  if (!existsSync(dir)) return files;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const full = join(d, name);
      if (statSync(full).isDirectory()) walk(full);
      else files.set(relative(dir, full).split(sep).join('/'), readFileSync(full));
    }
  };
  walk(dir);
  return files;
}

export function readProjectIds() {
  const source = readFileSync(join(root, 'src', 'data', 'projects.ts'), 'utf8');
  return [...source.matchAll(/^ {4}id: '([a-z0-9-]+)'/gm)].map((m) => m[1]);
}

export function readEntries() {
  return JSON.parse(readFileSync(join(root, 'src', 'data', 'screenshots.json'), 'utf8')).captures;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const strict = process.argv.includes('--strict');
  const { errors, warnings } = checkCaptures({ entries: readEntries(), files: readCaptureFiles(), projectIds: readProjectIds(), strict });
  for (const w of warnings) process.stdout.write(`avertissement ${w}\n`);
  for (const e of errors) process.stderr.write(`erreur ${e}\n`);
  process.stdout.write(`${errors.length} erreur(s), ${warnings.length} avertissement(s).\n`);
  process.exit(errors.length ? 1 : 0);
}
