import { categories, origins, projects } from '../data/projects';
import type { ProjectCategory, ProjectOrigin } from '../types';

export interface ProjectView { category: ProjectCategory | null; origin: ProjectOrigin | null; projectId: string | null }

export function readView(search: string): ProjectView {
  const params = new URLSearchParams(search);
  return {
    category: categories.find((c) => c.id === params.get('categorie'))?.id ?? null,
    origin: origins.find((o) => o.id === params.get('type'))?.id ?? null,
    projectId: projects.find((p) => p.id === params.get('projet'))?.id ?? null,
  };
}

/** Conserve les autres paramètres de l'URL. */
export function writeView(search: string, view: ProjectView): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of [['categorie', view.category], ['type', view.origin], ['projet', view.projectId]] as const) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const next = params.toString();
  return next ? `?${next}` : '';
}
