import { describe, expect, it } from 'vitest';
import { demos } from '../data/demos';
import { originLabel, projects } from '../data/projects';
import { emptyView, readView, writeView } from './projectUrl';

describe('vue des projets dans l’URL', () => {
  it('relit ce qu’elle écrit', () => {
    const view = { category: 'pki-security', origin: 'academic', skill: 'pki-x509', projectId: 'cypki', docId: 'cdc', folderId: 'quizy' } as const;
    expect(readView(writeView('', view))).toEqual(view);
  });
  it('ignore les valeurs inconnues', () => expect(readView('?categorie=x&projet=<script>')).toEqual(emptyView));
  it('ignore une compétence ou un document inconnu', () => {
    const v = readView('?competence=x&doc=../../etc/passwd');
    expect(v.skill).toBeNull();
    expect(v.docId).toBeNull();
    expect(readView('?dossier=smartmaterio').folderId).toBeNull();
  });
  it('ignore un type inconnu', () => expect(readView('?type=pirate').origin).toBeNull());
  it('garde les autres paramètres', () => expect(writeView('?a=1&projet=cypki', emptyView)).toBe('?a=1'));
});

describe('données des projets', () => {
  it('a des identifiants de projet uniques', () => expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length));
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
    const aPreciser: string[] = [];
    const vague = /^(projets?|applications?|scripts?|outils?|exercices?|divers)\b/i;
    for (const p of projects) if (!aPreciser.includes(p.id)) expect(p.title, p.id).not.toMatch(vague);
  });
  it('classe la gestion scolaire en académique et DiscoveryOfCSS en personnel', () => {
    expect(projects.find((p) => p.id === 'gestion-scolaire')?.origin).toBe('academic');
    expect(projects.find((p) => p.id === 'discovery-of-css')?.origin).toBe('personal');
  });
  it('n’a que des dépôts en https', () => {
    for (const p of projects) if (p.repoUrl) expect(p.repoUrl).toMatch(/^https:\/\//);
    for (const [id, link] of Object.entries(demos)) { expect(projects.some((p) => p.id === id), id).toBe(true); expect(link).toMatch(/^https:\/\//); }
  });
});
