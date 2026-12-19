/** Amène la liste des projets à l'écran (le défilement doux est coupé par prefers-reduced-motion dans index.css). */
export function scrollToProjects(): void {
  window.requestAnimationFrame(() => document.getElementById('projets')?.scrollIntoView({ block: 'start' }));
}
