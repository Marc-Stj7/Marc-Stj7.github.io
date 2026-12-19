import { describe, expect, it } from 'vitest';
import { projects } from '../data/projects';
import { readView, writeView } from './projectUrl';

describe('vue des projets dans l’URL', () => {
  it('relit ce qu’elle écrit', () => {
    const view = { category: 'pki-security', projectId: 'cypki' } as const;
    expect(readView(writeView('', view))).toEqual(view);
  });
  it('ignore les valeurs inconnues', () => expect(readView('?categorie=x&projet=<script>')).toEqual({ category: null, projectId: null }));
  it('garde les autres paramètres', () => expect(writeView('?a=1&projet=cypki', { category: null, projectId: null })).toBe('?a=1'));
});

describe('données des projets', () => {
  it('compte 8 projets aux identifiants uniques', () => expect(new Set(projects.map((p) => p.id)).size).toBe(8));
  it('n’a que des dépôts en https', () => {
    for (const p of projects) if (p.repoUrl) expect(p.repoUrl).toMatch(/^https:\/\//);
  });
});
