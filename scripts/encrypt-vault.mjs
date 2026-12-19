#!/usr/bin/env node
// Usage : node scripts/encrypt-vault.mjs <fichier-donnees.json>
// Le fichier reste hors du dépôt. Les codes sont demandés en saisie masquée, jamais en argument.
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { codeProblem, sealVault } from './vault-core.mjs';

const ROOT = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
const TARGET = resolve(ROOT, 'src/data/recruiterVault.ts');

function readData(path) {
  const full = realpathSync(resolve(path));
  const inside = relative(ROOT, full);
  if (!inside.startsWith('..') && !isAbsolute(inside)) throw new Error('Placez le fichier de données hors du dépôt, pour ne pas le publier par erreur.');
  const { phone, email, availability, links = [] } = JSON.parse(readFileSync(full, 'utf8'));
  for (const [name, value] of Object.entries({ phone, email, availability })) {
    if (typeof value !== 'string' || !value.trim()) throw new Error(`Champ « ${name} » manquant ou vide.`);
  }
  if (!Array.isArray(links) || links.some((l) => typeof l?.label !== 'string' || !/^https:\/\//.test(l?.url ?? ''))) throw new Error('Chaque lien demande « label » et une « url » en https.');
  return { phone, email, availability, links: links.map(({ label, url }) => ({ label, url })) };
}

async function readCodes() {
  const muted = new Writable({ write: (_chunk, _encoding, done) => done() });
  const lines = createInterface({ input: process.stdin, output: muted, terminal: Boolean(process.stdin.isTTY), historySize: 0 });
  const codes = [];
  const ask = () => console.error(`Code ${codes.length + 1} (saisie masquée, ligne vide pour terminer) :`);
  ask();
  for await (const raw of lines) {
    const code = raw.trim();
    if (!code) break;
    const problem = codeProblem(code);
    if (problem) console.error(`Code refusé : ${problem}.`);
    else codes.push(code);
    ask();
  }
  lines.close();
  return codes;
}

try {
  const args = process.argv.slice(2);
  if (args.length !== 1) throw new Error('Usage : node scripts/encrypt-vault.mjs <fichier-donnees.json>');
  const data = readData(args[0]);
  const payload = await sealVault({ data, codes: await readCodes() });
  writeFileSync(TARGET, `import type { EncryptedVaultPayload } from '../types';\n\n// Généré par scripts/encrypt-vault.mjs. Ne pas modifier à la main.\nexport const recruiterVault: EncryptedVaultPayload = ${JSON.stringify(payload, null, 2)};\n`);
  console.error(`Coffre écrit pour ${payload.keys.length} code(s) : src/data/recruiterVault.ts`);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Échec du chiffrement.');
  process.exitCode = 1;
}
