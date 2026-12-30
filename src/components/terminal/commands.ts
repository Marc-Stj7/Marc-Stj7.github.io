import { recruiterVaultReady } from '../../data/release';
import { interviewRex } from '../../data/interviewRex';
import { phases } from '../../data/pipeline';
import { opsec, profile } from '../../data/profile';

export type Tone = 'normal' | 'muted' | 'error' | 'ok';
export interface OutputLine { text: string; tone: Tone }
export type CommandResult = { kind: 'output'; lines: OutputLine[] } | { kind: 'clear' } | { kind: 'unlock'; code: string };

const line = (text: string, tone: Tone = 'normal'): OutputLine => ({ text, tone });
const output = (...lines: OutputLine[]): CommandResult => ({ kind: 'output', lines });

// Sortie réelle de `cypki --help`, recopiée par l'auteur le 27/12/2026. Ne rien y ajouter.
const CYPKI_HELP = `Usage: cypki [-hV] [--no-color] [-gw=<workspaceId>] [--lang=<language>]
             [COMMAND]
PKI Management CLI — Bouncy Castle 1.78.1 | Java 21
Tapez 'cypki <commande> --help' pour l'aide contextuelle.
      -gw, --global-workspace=<workspaceId>
                          Workspace cible (défaut : actif dans le registre)
  -h, --help              Show this help message and exit.
      --lang=<language>   Langue : fr | en
      --no-color          Désactiver les couleurs ANSI
  -V, --version           Print version information and exit.
Commands:
  workspace  Gestion des workspaces Cypki (ROOT / SUB / ISOLATED)
  seed       Gestion des Root CA (Seeds)
  branch     Gestion des Intermediate CA (Branches)
  leaf       Gestion des certificats finaux (Leaf)
  crl        Gestion des listes de révocation (CRL)
  document   Signature et chiffrement de documents
  show       Inspecter un fichier PEM/DER (détection automatique du type)
  doctor     Diagnostiquer l'état de santé de la PKI du workspace
  config     Consulter et modifier la configuration du workspace actif
  map        Cartographier la PKI (workspaces, roots, branches, leafs)
  shell      Lancer le shell interactif Cypki (CIS) — JLine 3 + Picocli`;

const CYPKI_COMMANDS = ['workspace', 'seed', 'branch', 'leaf', 'crl', 'document', 'show', 'doctor', 'config', 'map', 'shell'];

function cypki(args: string[]): CommandResult {
  const sub = args[0] ?? '--help';
  const simulation = line('Simulation : ce site n’exécute pas cypki.', 'muted');
  if (sub === '--help' || sub === '-h') return output(simulation, ...CYPKI_HELP.split('\n').map((l) => line(l)));
  if (CYPKI_COMMANDS.includes(sub)) return output(simulation, line(`« cypki ${sub} » existe, mais sa sortie n’est pas reproduite ici. Essayez cypki --help.`));
  return output(line(`cypki : commande « ${sub} » inconnue. Essayez cypki --help.`, 'error'));
}

export interface Command {
  /** Ce que le visiteur tape, tel que l'aide l'affiche. Le premier mot est le nom de la commande. */
  usage: string;
  summary: string;
  /** Sans contenu, renvoyer `output()` : la commande disparaît alors de l'aide et du terminal. */
  run: (args: string[]) => CommandResult;
  /** Bouton sous le terminal. */
  shortcut?: boolean;
  /** À false : la commande répond, mais l'aide ne l'annonce pas encore. */
  announced?: boolean;
}

/** Registre unique : l'aide, les boutons et l'exécution en découlent. Ajouter une commande, c'est ajouter une entrée ici. */
export const COMMANDS: Command[] = [
  { usage: 'whoami', summary: 'profil et devise', shortcut: true, run: () => output(line(profile.name), line(`${profile.role} (${profile.status.toLowerCase()})`), line(profile.seeking, 'ok'), ...profile.education.map((e) => line(`Parcours : ${e}`)), ...profile.domains.map((d) => line(`- ${d}`)), line(profile.location), line(profile.motto, 'ok'), ...(profile.principle ? [line(profile.principle, 'ok')] : [])) },
  { usage: 'mindset', summary: 'apprentissage et usage de l’IA', run: () => output(line(profile.motto, 'ok'), ...(profile.principle ? [line(`Principe : ${profile.principle}`)] : []), line(profile.aiApproach), line(profile.openness)) },
  { usage: 'cypki --help', summary: 'aide de cypki (simulation)', shortcut: true, run: cypki },
  { usage: 'pipeline', summary: 'les 4 phases de travail', shortcut: true, run: () => output(...phases.map((p, i) => line(`${i + 1}. ${p.title} : ${p.outputs.join(', ')}`))) },
  { usage: 'opsec', summary: 'gestion des secrets', run: () => output(...opsec.map((rule) => line(`- ${rule}`))) },
  { usage: 'rex', summary: 'retours d’expérience d’entretiens', run: () => output(...interviewRex.flatMap((r) => [line(r.targetRole, 'ok'), line(r.selfAnalysis), line(`Action : ${r.actionTaken}`)])) },
  // Annoncée seulement quand le coffre contient les vraies coordonnées.
  { usage: 'unlock <code>', summary: 'ouvrir le coffre recruteur', announced: recruiterVaultReady, run: ([code]) => (code ? { kind: 'unlock', code } : output(line('Ajoutez votre code : unlock <code>', 'error'))) },
  { usage: 'clear', summary: 'vider l’écran', run: () => ({ kind: 'clear' }) },
];

/** Exécute vraiment la commande annoncée : elle est effective si elle agit, ou si elle affiche un contenu sans erreur. */
export function isEffective({ usage, run }: Command): boolean {
  const result = run(usage.split(' ').slice(1));
  return result.kind !== 'output' || (result.lines.some((l) => l.text.trim() !== '') && result.lines.every((l) => l.tone !== 'error'));
}

export const listed = (commands: Command[]): Command[] => commands.filter((c) => c.announced !== false && isEffective(c));

/** Boutons sous le terminal. */
export const shortcuts = ['help', ...listed(COMMANDS).filter((c) => c.shortcut).map((c) => c.usage)];

export function runCommand(input: string, commands: Command[] = COMMANDS): CommandResult {
  const [typed = '', ...args] = input.trim().split(/\s+/);
  const name = typed.toLowerCase();
  if (name === '') return output();
  if (name === 'help') return output(...listed(commands).map((c) => line(`${c.usage.padEnd(15)}${c.summary}`)));
  const command = commands.find((c) => c.usage.split(' ')[0] === name);
  return command && isEffective(command) ? command.run(args) : output(line(`${typed} : commande introuvable. Tapez help pour voir la liste.`, 'error'));
}
