// Politique de sécurité du contenu et origine de l'API. Module pur : vite.config.ts l'utilise au build.

/**
 * Origine de l'API validée : https, ou http://localhost en développement. Lève une erreur sinon.
 * Le nom d'hôte est limité aux lettres, chiffres, points et tirets (même règle que server/src/config.ts) :
 * un caractère comme « ; » injecterait une directive dans la CSP.
 */
export function apiOrigin(baseUrl: string): string {
  const url = new URL(baseUrl);
  if (!/^[a-z0-9.-]+$/.test(url.hostname)) throw new Error(`Adresse d'API refusée (nom d'hôte invalide) : ${baseUrl}`);
  const local = url.protocol === 'http:' && (url.hostname === 'localhost' || url.hostname === '127.0.0.1');
  if (url.protocol !== 'https:' && !local) throw new Error(`Adresse d'API refusée (https requis) : ${url.origin}`);
  return url.origin;
}

/**
 * CSP du site, identique à infra/nginx.conf hors frame-ancestors (ignoré dans une balise meta).
 * Version complète : seule l'origine de l'API s'ajoute à connect-src.
 * 'unsafe-inline' ne concerne que les styles : Mermaid en injecte dans ses diagrammes.
 */
export function contentSecurityPolicy(api?: string): string {
  const connect = api ? `'self' ${apiOrigin(api)}` : "'self'";
  return `default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src ${connect}; base-uri 'none'; form-action 'none'`;
}
