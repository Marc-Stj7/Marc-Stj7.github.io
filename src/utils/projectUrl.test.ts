import { describe, expect, it } from 'vitest';
import { originLabel, projects } from '../data/projects';
import { readView, writeView } from './projectUrl';

describe('vue des projets dans l’URL', () => {
  it('relit ce qu’elle écrit', () => {
    const view = { category: 'pki-security', origin: 'academic', projectId: 'cypki' } as const;
    expect(readView(writeView('', view))).toEqual(view);
  });
  it('ignore les valeurs inconnues', () => expect(readView('?categorie=x&projet=<script>')).toEqual({ category: null, origin: null, projectId: null }));
  it('ignore un type inconnu', () => expect(readView('?type=pirate').origin).toBeNull());
  it('garde les autres paramètres', () => expect(writeView('?a=1&projet=cypki', { category: null, origin: null, projectId: null })).toBe('?a=1'));
});

describe('données des projets', () => {
  it('compte 8 projets aux identifiants uniques', () => expect(new Set(projects.map((p) => p.id)).size).toBe(8));
  it('n’affecte un semestre qu’à un projet classé', () => {
    for (const p of projects) if (p.semester) expect(['academic', 'diploma']).toContain(p.origin);
  });
  it('formate le cadre du projet', () => {
    expect(originLabel({ origin: 'academic', semester: 'S5' })).toBe('Projet académique, S5');
    expect(originLabel({ origin: 'personal' })).toBe('Projet personnel');
    expect(originLabel({})).toBeNull();
  });
  it('évite les titres vagues', () => {
    // Titres encore génériques, à remplacer par le vrai nom du projet (retirer l’identifiant ensuite).
    const aPreciser = ['projets-angular', 'projets-php', 'scripts-sysadmin'];
    const vague = /^(projets?|applications?|scripts?|outils?|exercices?|divers)\b/i;
    for (const p of projects) if (!aPreciser.includes(p.id)) expect(p.title, p.id).not.toMatch(vague);
  });
  it('classe la gestion scolaire en académique et DiscoveryOfCSS en personnel', () => {
    expect(projects.find((p) => p.id === 'gestion-scolaire')?.origin).toBe('academic');
    expect(projects.find((p) => p.id === 'discovery-of-css')?.origin).toBe('personal');
  });
  it('n’a que des dépôts en https', () => {
    for (const p of projects) if (p.repoUrl) expect(p.repoUrl).toMatch(/^https:\/\//);
  });
});
