import type { ProjectScreenshot } from '../types';
import data from './screenshots.json';

const all = data.captures as ProjectScreenshot[];

/** Captures d'un projet, avec leur adresse publique. Vide : le bloc « Captures » n'apparaît pas. */
export function screenshotsOf(projectId: string): (ProjectScreenshot & { src: string })[] {
  return all.filter((s) => s.projectId === projectId).map((s) => ({ ...s, src: `/captures/${s.projectId}/${s.file}` }));
}

export const screenshotCount = all.length;
