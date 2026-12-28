// Calcule l'empreinte SHA-256 d'un jeton d'administration saisi en mode masqué.
// Le jeton est généré et conservé dans KeePassXC : il n'apparaît ni en argument, ni à l'écran, ni dans un fichier.
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { sha256Hex } from '../src/security/digest.js';

const muted = new Writable({ write: (_chunk, _encoding, done) => done() });
process.stdout.write('Jeton d’administration (saisie masquée, 32 caractères au moins) : ');
const lines = createInterface({ input: process.stdin, output: muted, terminal: Boolean(process.stdin.isTTY), historySize: 0 });
const token = await new Promise<string>((resolve) => lines.once('line', (line) => { lines.close(); resolve(line.trim()); }));
process.stdout.write('\n');
if (!/^[A-Za-z0-9._~-]{32,200}$/.test(token)) {
  process.stderr.write('Jeton refusé : 32 à 200 caractères parmi A-Z, a-z, 0-9, « . _ ~ - ».\n');
  process.exit(1);
}
const hash = sha256Hex(token);
process.stdout.write(`Empreinte : ${hash}\n`);
process.stdout.write('Mode mémoire : ADMIN_TOKEN_SHA256=<empreinte> dans .env\n');
process.stdout.write('PostgreSQL, première fois seulement :\n');
process.stdout.write("  INSERT INTO administrateur (identifiant) VALUES ('<identifiant>');\n");
process.stdout.write('PostgreSQL, à chaque nouveau jeton :\n');
process.stdout.write('  INSERT INTO jeton_api (administrateur_id, empreinte_sha256, libelle, expire_le)\n');
process.stdout.write(`  SELECT id, '${hash}', 'poste principal', now() + interval '90 days' FROM administrateur WHERE identifiant = '<identifiant>';\n`);
