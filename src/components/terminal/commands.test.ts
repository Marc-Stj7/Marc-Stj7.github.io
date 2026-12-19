import { describe, expect, it } from 'vitest';
import { runCommand } from './commands';

const text = (input: string) => {
  const r = runCommand(input);
  return r.kind === 'output' ? r.lines.map((l) => l.text).join('\n') : r.kind;
};

describe('runCommand', () => {
  it.each(['help', 'whoami', 'mindset', 'cypki --help', 'cypki status', 'cypki verify', 'pipeline', 'opsec', 'rex'])('%s produit une sortie sans erreur', (cmd) => {
    const r = runCommand(cmd);
    expect(r.kind === 'output' && r.lines.length > 0 && r.lines.every((l) => l.tone !== 'error')).toBe(true);
  });
  it('ignore la casse et les espaces', () => expect(text('  HELP ')).toBe(text('help')));
  it('ne renvoie rien pour une saisie vide', () => expect(text('   ')).toBe(''));
  it('vide l’écran', () => expect(runCommand('clear').kind).toBe('clear'));
  it('propose help si la commande est inconnue', () => expect(text('sudo')).toContain('help'));
  it('signale toujours la simulation de cypki', () => {
    for (const c of ['cypki', 'cypki --help', 'cypki status', 'cypki verify']) expect(text(c)).toContain('Simulation');
  });
  it('transmet le code à unlock sans l’afficher', () => {
    expect(runCommand('unlock AbC')).toEqual({ kind: 'unlock', code: 'AbC' });
    expect(text('unlock')).toContain('unlock <code>');
  });
  it('refuse une option cypki inconnue', () => expect(text('cypki revoke')).toContain('inconnue'));
});
