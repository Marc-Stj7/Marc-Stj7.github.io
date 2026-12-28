import { describe, expect, it } from 'vitest';
import { runCommand } from './commands';

const text = (input: string) => {
  const r = runCommand(input);
  return r.kind === 'output' ? r.lines.map((l) => l.text).join('\n') : r.kind;
};

describe('runCommand', () => {
  it.each(['help', 'whoami', 'mindset', 'cypki --help', 'cypki doctor', 'cypki leaf verify', 'pipeline', 'opsec', 'rex'])('%s produit une sortie sans erreur', (cmd) => {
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
