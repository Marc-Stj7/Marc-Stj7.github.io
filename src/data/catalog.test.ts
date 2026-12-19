import { describe, expect, it } from 'vitest';
import { absenceLabels, documents, documentsStatus } from './documents';
import { interests } from './interests';
import { parseMarkdown, headingsOf } from '../utils/markdown';
import { projects } from './projects';
import { skills } from './skills';
import { tools } from './tools';

const toolIds = tools.map((t) => t.id);
const projectIds = projects.map((p) => p.id);

describe('catalogue : documents', () => {
  it('a des identifiants et des fichiers uniques', () => {
    expect(new Set(documents.map((d) => d.id)).size).toBe(documents.length);
    expect(new Set(documents.map((d) => d.file)).size).toBe(documents.length);
  });
  it('ne contient jamais le fichier privé 05-contenu.md', () => {
    for (const d of documents) expect(d.file).not.toMatch(/05-contenu\.md$/);
  });
  it('appartient à un seul projet existant', () => {
    for (const d of documents) expect(projectIds, d.id).toContain(d.projectId);
  });
  it('donne pour chaque projet ses documents ou une raison claire', () => {
    for (const p of projects) {
      const { docs, reason } = documentsStatus(p);
      expect(docs.length > 0 || (reason ?? '').length > 20, p.id).toBe(true);
    }
  });
  it('affiche la raison déclarée d’une absence et les livrables existants', () => {
    const sansDocs = projects.find((p) => documentsStatus(p).docs.length === 0 && p.deliverables.length > 0);
    if (!sansDocs) throw new Error('projet sans document avec livrables attendu');
    expect(sansDocs.id).toBe('notes-personnelles');
    expect(documentsStatus(sansDocs).reason).toContain('Livrables existants');
    const reason = documentsStatus({ ...sansDocs, documentsAbsence: 'private-repo' }).reason;
    expect(reason).toContain(absenceLabels['private-repo']);
  });
  it('a des centres d’intérêt uniques', () => {
    expect(new Set(interests.map((i) => i.id)).size).toBe(interests.length);
  });
  it('se charge, s’analyse et a un sommaire', async () => {
    for (const d of documents) {
      const blocks = parseMarkdown(await d.load());
      expect(blocks.length, d.id).toBeGreaterThan(5);
      expect(headingsOf(blocks).length, d.id).toBeGreaterThan(1);
    }
  });
});

describe('catalogue : projets, outils et compétences', () => {
  it('déclare chaque outil une seule fois, en minuscules sans espace', () => {
    expect(new Set(toolIds).size).toBe(toolIds.length);
    expect(new Set(tools.map((t) => t.label)).size).toBe(tools.length);
    for (const id of toolIds) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('ne cite dans une pile que des outils déclarés', () => {
    for (const p of projects) for (const id of p.stack) expect(toolIds, `${p.id} : outil « ${id} » inconnu`).toContain(id);
  });
  it('n’a pas d’outil déclaré mais jamais utilisé', () => {
    const used = new Set(projects.flatMap((p) => p.stack));
    for (const id of toolIds) expect(used.has(id), `outil « ${id} » sans projet`).toBe(true);
  });
  it('n’a que des compétences prouvées par des projets existants', () => {
    expect(new Set(skills.map((s) => s.id)).size).toBe(skills.length);
    for (const s of skills) {
      expect(s.projectIds.length, `${s.id} sans preuve`).toBeGreaterThan(0);
      for (const id of s.projectIds) expect(projectIds, `${s.id} : projet « ${id} » inconnu`).toContain(id);
    }
  });
});
