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
  ['cypki --help', 'simulation de cypki (aussi : status, verify)'],
  ['pipeline', 'les 4 phases de travail'],
  ['opsec', 'gestion des secrets'],
  ['rex', "retours d’expérience d’entretiens"],
  ['unlock <code>', 'ouvrir le coffre recruteur'],
  ['clear', "vider l’écran"],
];

function cypki(args: string[]): CommandResult {
  const sub = args[0] ?? '--help';
  if (!['--help', 'status', 'verify'].includes(sub)) {
    return output(line(`cypki : option « ${sub} » inconnue. Essayez cypki --help.`, 'error'));
  }
  return output(
    line("Simulation : ce site n’exécute pas cypki.", 'muted'),
    line("cypki est une interface en ligne de commande pour piloter, inspecter et automatiser les opérations d’une PKI."),
    line(`Sortie réelle de « cypki ${sub} » : à compléter.`, 'muted'),
  );
}

export function runCommand(input: string): CommandResult {
  const [name = '', ...args] = input.trim().split(/\s+/);
  switch (name.toLowerCase()) {
    case '':
      return output();
    case 'help':
      return output(...HELP.map(([cmd, text]) => line(`${cmd.padEnd(15)}${text}`)));
    case 'whoami':
      return output(line(profile.name), line(`${profile.role} (${profile.status.toLowerCase()})`), line(profile.seeking, 'ok'), ...profile.education.map((e) => line(`Diplôme : ${e}`)), ...profile.domains.map((d) => line(`- ${d}`)), line(profile.location), line(profile.motto, 'ok'), ...(profile.principle ? [line(profile.principle, 'ok')] : []));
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
