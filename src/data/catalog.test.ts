import { describe, expect, it } from 'vitest';
import { projects } from './projects';
import { skills } from './skills';
import { tools } from './tools';

const toolIds = tools.map((t) => t.id);
const projectIds = projects.map((p) => p.id);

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
