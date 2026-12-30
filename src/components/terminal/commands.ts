import { recruiterVaultReady } from '../../data/release';
import { interviewRex } from '../../data/interviewRex';
import { phases } from '../../data/pipeline';
import { opsec, profile } from '../../data/profile';

export type Tone = 'normal' | 'muted' | 'error' | 'ok';
export interface OutputLine { text: string; tone: Tone }
export type CommandResult = { kind: 'output'; lines: OutputLine[] } | { kind: 'clear' } | { kind: 'unlock'; code: string };

const line = (text: string, tone: Tone = 'normal'): OutputLine => ({ text, tone });
const output = (...lines: OutputLine[]): CommandResult => ({ kind: 'output', lines });

const HELP: [string, string][] = [
  ['whoami', 'profil et devise'],
  ['mindset', "apprentissage et usage de l’IA"],
  ['cypki --help', 'aide de cypki (simulation)'],
  ['pipeline', 'les 4 phases de travail'],
  ['opsec', 'gestion des secrets'],
  ['rex', "retours d’expérience d’entretiens"],
  // Annoncée seulement quand le coffre contient les vraies coordonnées.
  ...(recruiterVaultReady ? [['unlock <code>', 'ouvrir le coffre recruteur'] as [string, string]] : []),
  ['clear', "vider l’écran"],
];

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

export function runCommand(input: string): CommandResult {
  const [name = '', ...args] = input.trim().split(/\s+/);
  switch (name.toLowerCase()) {
    case '':
      return output();
    case 'help':
      return output(...HELP.map(([cmd, text]) => line(`${cmd.padEnd(15)}${text}`)));
    case 'whoami':
      return output(line(profile.name), line(`${profile.role} (${profile.status.toLowerCase()})`), line(profile.seeking, 'ok'), ...profile.education.map((e) => line(`Parcours : ${e}`)), ...profile.domains.map((d) => line(`- ${d}`)), line(profile.location), line(profile.motto, 'ok'), ...(profile.principle ? [line(profile.principle, 'ok')] : []));
    case 'mindset':
      return output(line(profile.motto, 'ok'), ...(profile.principle ? [line(`Principe : ${profile.principle}`)] : []), line(profile.aiApproach), line(profile.openness));
    case 'cypki':
      return cypki(args);
    case 'pipeline':
      return output(...phases.map((p, i) => line(`${i + 1}. ${p.title} : ${p.outputs.join(', ')}`)));
    case 'opsec':
      return output(...opsec.map((rule) => line(`- ${rule}`)));
    case 'rex':
      return interviewRex.length
        ? output(...interviewRex.flatMap((r) => [line(r.targetRole, 'ok'), line(r.selfAnalysis), line(`Action : ${r.actionTaken}`)]))
        : output(line("Aucun retour d’expérience publié pour le moment.", 'muted'));
    case 'unlock':
      return args[0] ? { kind: 'unlock', code: args[0] } : output(line('Ajoutez votre code : unlock <code>', 'error'));
    case 'clear':
      return { kind: 'clear' };
    default:
      return output(line(`${name} : commande introuvable. Tapez help pour voir la liste.`, 'error'));
  }
}
