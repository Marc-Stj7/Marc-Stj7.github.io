import { describe, expect, it, vi } from 'vitest';
import { apiOrigin } from '../utils/csp';
import { createApiProvider, selectProvider, sendFailureLabels, staticProvider } from './dataProvider';

const contact = { name: 'Awa', email: 'awa@example.org', subject: 'Stage', message: 'Bonjour, une question sur ton projet.' };
const access = { name: 'Awa', email: 'awa@example.org', organization: 'Banque X' };
type FetchArgs = Parameters<typeof globalThis.fetch>;
const respond = (status: number) => vi.fn(async (...args: FetchArgs) => (args.length > 0 ? new Response(status === 204 ? null : '{}', { status }) : Response.error()));

describe('fournisseur statique', () => {
  it('sert le catalogue sans réseau et refuse proprement les formulaires', async () => {
    expect(staticProvider.mode).toBe('static');
    expect(staticProvider.catalog().projects.length).toBeGreaterThan(0);
    expect(await staticProvider.warmUp()).toBe(false);
    expect(await staticProvider.sendContact(contact)).toEqual({ ok: false, reason: 'unavailable' });
    expect(await staticProvider.requestAccess(access)).toEqual({ ok: false, reason: 'unavailable' });
    await expect(staticProvider.sendEvent({ type: 'page_view', target: 'accueil' })).resolves.toBeUndefined();
  });
});

describe('fournisseur complet (API)', () => {
  it('n’accepte qu’une API en https, ou localhost en développement', () => {
    expect(apiOrigin('https://api.exemple.dev/chemin')).toBe('https://api.exemple.dev');
    expect(apiOrigin('http://localhost:3000')).toBe('http://localhost:3000');
    expect(() => apiOrigin('http://api.exemple.dev')).toThrow(/https requis/);
    expect(() => createApiProvider({ baseUrl: 'ftp://x.dev' })).toThrow();
  });

  it('garde le catalogue statique : aucun appel réseau pour l’afficher', () => {
    const fetch = respond(200);
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch });
    expect(p.catalog().version).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('envoie le formulaire de contact en JSON, sans cookie', async () => {
    const fetch = respond(202);
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch });
    expect(await p.sendContact(contact)).toEqual({ ok: true });
    const [url, init] = fetch.mock.calls[0] ?? [];
    expect(url).toBe('https://api.exemple.dev/api/v1/contact');
    expect(init?.method).toBe('POST');
    expect(init?.credentials).toBe('omit');
    expect(JSON.parse(String(init?.body))).toEqual(contact);
  });

  it('traduit chaque réponse d’erreur en une cause affichable', async () => {
    const cases: [number, string][] = [[400, 'invalid'], [413, 'invalid'], [429, 'rate-limited'], [500, 'server'], [503, 'server']];
    for (const [status, reason] of cases) {
      const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch: respond(status) });
      expect(await p.requestAccess(access), String(status)).toEqual({ ok: false, reason });
    }
    for (const reason of Object.keys(sendFailureLabels)) expect(sendFailureLabels[reason as keyof typeof sendFailureLabels].length).toBeGreaterThan(20);
  });

  it('signale une coupure réseau', async () => {
    const fetch = vi.fn(async () => { throw new TypeError('fetch failed'); });
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch });
    expect(await p.sendContact(contact)).toEqual({ ok: false, reason: 'network' });
  });

  it('abandonne après le délai quand le serveur dort trop longtemps', async () => {
    const fetch = vi.fn((_url: string | URL | Request, init?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
    }));
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch, wakeTimeoutMs: 20 });
    expect(await p.warmUp()).toBe(false);
    expect(await p.sendContact(contact)).toEqual({ ok: false, reason: 'timeout' });
  });

  it('préchauffe le serveur par /api/health', async () => {
    const fetch = respond(200);
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch });
    expect(await p.warmUp()).toBe(true);
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.exemple.dev/api/health');
  });

  it('compte les événements anonymes, sauf si le visiteur refuse le suivi', async () => {
    const fetch = respond(204);
    const accepte = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch, refusesTracking: () => false });
    await accepte.sendEvent({ type: 'project_open', target: 'cypki' });
    expect(fetch).toHaveBeenCalledTimes(1);
    const refuse = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch, refusesTracking: () => true });
    await refuse.sendEvent({ type: 'project_open', target: 'cypki' });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('ne lève jamais d’erreur pour une statistique perdue', async () => {
    const fetch = vi.fn(async () => { throw new TypeError('fetch failed'); });
    const p = createApiProvider({ baseUrl: 'https://api.exemple.dev', fetch, refusesTracking: () => false });
    await expect(p.sendEvent({ type: 'page_view', target: 'accueil' })).resolves.toBeUndefined();
  });
});

describe('choix du fournisseur', () => {
  it('reste statique sans VITE_API_URL', () => {
    expect(selectProvider(undefined)).toBe(staticProvider);
    expect(selectProvider('  ')).toBe(staticProvider);
    expect(selectProvider('https://api.exemple.dev').mode).toBe('full');
  });
});
