// Couche d'accès aux données. Deux fournisseurs, une même interface :
// - statique : tout vient du site, aucun appel réseau (GitHub Pages seul) ;
// - complet : catalogue toujours statique (« statique d'abord »), API Fastify pour le contact,
//   les demandes d'accès et les statistiques anonymes. Voir docs/03-dat.md.
import type { AccessRequestForm, CatalogSnapshot, ContactForm, SiteEvent } from '../types';
import { apiOrigin } from '../utils/csp';
import { buildCatalogSnapshot } from './catalog';

export type SendFailure = 'unavailable' | 'invalid' | 'rate-limited' | 'timeout' | 'network' | 'server';
export type SendResult = { ok: true } | { ok: false; reason: SendFailure };

/** Messages affichés à l'utilisateur, un par cause d'échec. */
export const sendFailureLabels: Record<SendFailure, string> = {
  unavailable: 'Le formulaire n’est pas disponible sur cette version du site. Utilisez les liens de contact.',
  invalid: 'Un champ est invalide. Vérifiez l’adresse e-mail et la longueur du message.',
  'rate-limited': 'Trop d’envois en peu de temps. Réessayez dans dix minutes.',
  timeout: 'Le serveur n’a pas répondu à temps. Il se réveille peut-être : réessayez dans une minute.',
  network: 'Connexion impossible. Vérifiez votre connexion à Internet.',
  server: 'Le serveur a rencontré une erreur. Réessayez plus tard ou utilisez les liens de contact.',
};

export interface DataProvider {
  readonly mode: 'static' | 'full';
  /** Le catalogue vient toujours du site lui-même : aucune attente, même serveur endormi. */
  catalog(): CatalogSnapshot;
  /** Réveille le serveur (hébergement gratuit mis en veille). Vrai s'il répond. */
  warmUp(): Promise<boolean>;
  /** Statistique anonyme, sans identifiant de visiteur. Ne lève jamais d'erreur. */
  sendEvent(event: SiteEvent): Promise<void>;
  sendContact(form: ContactForm): Promise<SendResult>;
  requestAccess(form: AccessRequestForm): Promise<SendResult>;
}

let snapshot: CatalogSnapshot | undefined;
const staticCatalog = (): CatalogSnapshot => (snapshot ??= buildCatalogSnapshot(new Date().toISOString()));

export const staticProvider: DataProvider = {
  mode: 'static',
  catalog: staticCatalog,
  warmUp: async () => false,
  sendEvent: async () => undefined,
  sendContact: async () => ({ ok: false, reason: 'unavailable' }),
  requestAccess: async () => ({ ok: false, reason: 'unavailable' }),
};

export interface ApiProviderOptions {
  /** Origine de l'API, en https (ou http://localhost en développement). */
  baseUrl: string;
  fetch?: typeof globalThis.fetch;
  /** Délai d'un appel ordinaire. */
  timeoutMs?: number;
  /** Délai quand le serveur peut dormir : préchauffage et formulaires (environ une minute chez Render). */
  wakeTimeoutMs?: number;
  /** Vrai si le visiteur refuse le suivi (Do Not Track ou Global Privacy Control) : aucune statistique envoyée. */
  refusesTracking?: () => boolean;
}

const browserRefusesTracking = (): boolean => {
  const nav = globalThis.navigator as (Navigator & { globalPrivacyControl?: boolean }) | undefined;
  return nav?.doNotTrack === '1' || nav?.globalPrivacyControl === true;
};

export function createApiProvider(options: ApiProviderOptions): DataProvider {
  const origin = apiOrigin(options.baseUrl);
  const doFetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  const timeoutMs = options.timeoutMs ?? 8000;
  const wakeTimeoutMs = options.wakeTimeoutMs ?? 60_000;
  const refusesTracking = options.refusesTracking ?? browserRefusesTracking;

  async function call(path: string, init: RequestInit, timeout: number): Promise<SendResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await doFetch(`${origin}${path}`, { ...init, signal: controller.signal, credentials: 'omit', mode: 'cors' });
      if (res.ok) return { ok: true };
      if (res.status === 400 || res.status === 413) return { ok: false, reason: 'invalid' };
      if (res.status === 429) return { ok: false, reason: 'rate-limited' };
      return { ok: false, reason: 'server' };
    } catch (error) {
      return { ok: false, reason: controller.signal.aborted || (error instanceof DOMException && error.name === 'AbortError') ? 'timeout' : 'network' };
    } finally {
      clearTimeout(timer);
    }
  }

  const post = (path: string, body: unknown, timeout: number) =>
    call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, timeout);

  return {
    mode: 'full',
    catalog: staticCatalog,
    warmUp: async () => (await call('/api/health', { method: 'GET' }, wakeTimeoutMs)).ok,
    sendEvent: async (event) => {
      if (refusesTracking()) return;
      await post('/api/v1/events', event, timeoutMs);
    },
    sendContact: (form) => post('/api/v1/contact', form, wakeTimeoutMs),
    requestAccess: (form) => post('/api/v1/access-requests', form, wakeTimeoutMs),
  };
}

/** Fournisseur selon la configuration du build : complet si VITE_API_URL est défini, statique sinon. */
export function selectProvider(apiUrl: string | undefined): DataProvider {
  const url = apiUrl?.trim();
  return url ? createApiProvider({ baseUrl: url }) : staticProvider;
}

export const dataProvider: DataProvider = selectProvider(import.meta.env.VITE_API_URL);
