import { describe, expect, it } from 'vitest';
import { apiOrigin, contentSecurityPolicy } from './csp';

describe('CSP du site', () => {
  it('reste fermée sur la version statique', () => {
    const csp = contentSecurityPolicy();
    expect(csp).toContain("connect-src 'self';");
    expect(csp).toContain("script-src 'self';");
    expect(csp).not.toContain('unsafe-eval');
  });
  it('n’ajoute que l’origine de l’API sur la version complète', () => {
    expect(contentSecurityPolicy('https://api.exemple.dev/v1')).toContain("connect-src 'self' https://api.exemple.dev;");
  });
  it('refuse un nom d’hôte qui injecterait une directive', () => {
    expect(() => contentSecurityPolicy('https://api.exemple.dev;script-src-elem')).toThrow(/nom d'hôte invalide/);
  });
  it('refuse une API sans TLS hors développement', () => {
    expect(() => contentSecurityPolicy('http://api.exemple.dev')).toThrow(/https requis/);
    expect(apiOrigin('http://127.0.0.1:3000/')).toBe('http://127.0.0.1:3000');
  });
});
