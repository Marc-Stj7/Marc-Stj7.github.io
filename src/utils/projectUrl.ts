import { documents } from '../data/documents';
import { categories, origins, projects } from '../data/projects';
import { skills } from '../data/skills';
import type { ProjectCategory, ProjectOrigin } from '../types';

export interface ProjectView {
  category: ProjectCategory | null;
  origin: ProjectOrigin | null;
  skill: string | null;
  projectId: string | null;
  docId: string | null;
  /** Projet dont le dossier de documents est ouvert. */
  folderId: string | null;
}

export const emptyView: ProjectView = { category: null, origin: null, skill: null, projectId: null, docId: null, folderId: null };

export function readView(search: string): ProjectView {
  const params = new URLSearchParams(search);
  return {
    category: categories.find((c) => c.id === params.get('categorie'))?.id ?? null,
    origin: origins.find((o) => o.id === params.get('type'))?.id ?? null,
    skill: skills.find((s) => s.id === params.get('competence'))?.id ?? null,
    projectId: projects.find((p) => p.id === params.get('projet'))?.id ?? null,
    docId: documents.find((d) => d.id === params.get('doc'))?.id ?? null,
    folderId: documents.find((d) => d.projectId === params.get('dossier'))?.projectId ?? null,
  };
}

/** Conserve les autres paramètres de l'URL. */
export function writeView(search: string, view: ProjectView): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of [['categorie', view.category], ['type', view.origin], ['competence', view.skill], ['projet', view.projectId], ['doc', view.docId], ['dossier', view.folderId]] as const) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const next = params.toString();
  return next ? `?${next}` : '';
}
