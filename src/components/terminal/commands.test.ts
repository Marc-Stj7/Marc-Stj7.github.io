import { describe, expect, it } from 'vitest';
import { interviewRex } from '../../data/interviewRex';
import { COMMANDS, isEffective, listed, runCommand, shortcuts, type Command } from './commands';

const text = (input: string) => {
  const r = runCommand(input);
  return r.kind === 'output' ? r.lines.map((l) => l.text).join('\n') : r.kind;
};

describe('runCommand', () => {
  it.each(['help', 'whoami', 'mindset', 'cypki --help', 'cypki doctor', 'cypki leaf verify', 'pipeline', 'opsec'])('%s produit une sortie sans erreur', (cmd) => {
    const r = runCommand(cmd);
    expect(r.kind === 'output' && r.lines.length > 0 && r.lines.every((l) => l.tone !== 'error')).toBe(true);
  });
  it('ignore la casse et les espaces', () => expect(text('  HELP ')).toBe(text('help')));
  it('ne renvoie rien pour une saisie vide', () => expect(text('   ')).toBe(''));
  it('vide l’écran', () => expect(runCommand('clear').kind).toBe('clear'));
  it('propose help si la commande est inconnue', () => expect(text('sudo')).toContain('help'));
  it('signale toujours la simulation de cypki', () => {
    for (const c of ['cypki', 'cypki --help', 'cypki doctor', 'cypki leaf verify']) expect(text(c)).toContain('Simulation');
  });
  it('transmet le code à unlock sans l’afficher', () => {
    expect(runCommand('unlock AbC')).toEqual({ kind: 'unlock', code: 'AbC' });
    expect(text('unlock')).toContain('unlock <code>');
  });
  it('refuse une commande cypki qui n’existe pas', () => {
    for (const c of ['revoke', 'status', 'verify']) expect(text(`cypki ${c}`)).toContain('inconnue');
  });
  it('reproduit l’aide réelle et n’annonce jamais un manque', () => {
    expect(text('cypki --help')).toContain('Usage: cypki [-hV]');
    for (const c of ['cypki', 'cypki doctor', 'cypki shell']) expect(text(c)).not.toMatch(/à compléter/i);
  });
  it('reconnaît chaque commande citée par l’aide', () => {
    const cited = text('cypki --help').split('Commands:')[1]?.trim().split('\n').map((l) => l.trim().split(/\s+/)[0]) ?? [];
    expect(cited.length).toBe(11);
    for (const c of cited) expect(text(`cypki ${c}`), c).toContain('existe');
  });
});

describe('effectivité des commandes', () => {
  const command = (run: Command['run'], extra: Partial<Command> = {}): Command => ({ usage: 'essai', summary: 'test', run, ...extra });
  const says = (value: string, tone: 'normal' | 'error' = 'normal'): Command['run'] => () => ({ kind: 'output', lines: [{ text: value, tone }] });

  it('chaque commande annoncée par l’aide répond vraiment', () => {
    const usages = listed(COMMANDS).map((c) => c.usage);
    expect(text('help').split('\n').map((l) => l.slice(0, 15).trim())).toEqual(usages);
    for (const u of usages) expect(text(u), u).not.toMatch(/^$|introuvable/);
  });
  it('sans contenu ou en erreur, une commande n’est ni annoncée ni exécutée', () => {
    for (const c of [command(() => ({ kind: 'output', lines: [] })), command(says(' ')), command(says('panne', 'error'))]) {
      expect(isEffective(c)).toBe(false);
      expect(listed([c])).toEqual([]);
      expect(runCommand('essai', [c])).toMatchObject({ lines: [{ tone: 'error' }] });
    }
  });
  it('elle revient seule dès qu’elle a un contenu', () => {
    const c = command(says('contenu'));
    expect(listed([c])).toEqual([c]);
    expect(runCommand('essai', [c])).toMatchObject({ lines: [{ text: 'contenu' }] });
  });
  it('une commande non annoncée répond, mais reste hors de l’aide', () => {
    const c = command(says('contenu'), { announced: false });
    expect(listed([c])).toEqual([]);
    expect(runCommand('essai', [c])).toMatchObject({ lines: [{ text: 'contenu' }] });
  });
  it('rex suit les retours d’expérience publiés', () => expect(listed(COMMANDS).some((c) => c.usage === 'rex')).toBe(interviewRex.length > 0));
  it('les boutons ne proposent que des commandes annoncées, et chaque nom est unique', () => {
    for (const s of shortcuts) expect(text(s), s).not.toContain('introuvable');
    const names = COMMANDS.map((c) => c.usage.split(' ')[0]);
    expect(new Set(names).size).toBe(names.length);
  });
});
