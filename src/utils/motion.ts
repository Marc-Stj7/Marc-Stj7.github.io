import { flushSync } from 'react-dom';

/** Vrai si le visiteur accepte les animations. Relu à chaque appel : le réglage peut changer en cours de visite. */
export const motionAllowed = (): boolean => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const STAGGER = 70;
type Entrance = (element: HTMLElement, delay: number) => void;
const waiting = new Map<Element, Entrance>();
let observer: IntersectionObserver | undefined;

function forget(element: Element): void {
  waiting.delete(element);
  observer?.unobserve(element);
  element.removeAttribute('data-attente');
}

/** Les frères qui arrivent ensemble à l'écran entrent en cascade : le délai repart de zéro à chaque rangée. */
function onSeen(entries: IntersectionObserverEntry[]): void {
  const ranks = new Map<Element | null, number>();
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    const rank = ranks.get(target.parentElement) ?? 0;
    ranks.set(target.parentElement, rank + 1);
    const enter = waiting.get(target);
    forget(target);
    if (target instanceof HTMLElement) enter?.(target, Math.min(rank, 5) * STAGGER);
  }
}

/** Joue une entrée une seule fois, au premier passage à l'écran. Sans JavaScript ou en mouvement réduit, rien n'est masqué. */
function whenSeen(element: HTMLElement | null, enter: Entrance): (() => void) | undefined {
  if (!element || !motionAllowed() || !('IntersectionObserver' in window)) return undefined;
  observer ??= new IntersectionObserver(onSeen, { rootMargin: '0px 0px -5% 0px' });
  element.setAttribute('data-attente', '');
  waiting.set(element, enter);
  observer.observe(element);
  return () => forget(element);
}

const rise: Entrance = (element, delay) => {
  element.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay, easing: EASE, fill: 'backwards' });
};

/**
 * Apparition au défilement de toutes les sections de la page : chaque carte d'une grille, sinon chaque bloc.
 * Le titre principal reste affiché d'emblée. À appeler avant le premier affichage (useLayoutEffect) ;
 * les cartes ajoutées ensuite par un filtre s'affichent tout de suite.
 */
export function revealSections(root: HTMLElement | null): () => void {
  const blocks = [...(root?.querySelectorAll<HTMLElement>('section[id] > :not(h1, dialog)') ?? [])];
  const targets = blocks.flatMap((block) => {
    const grids = block.matches('.grid') ? [block] : [...block.querySelectorAll('.grid')];
    return grids.length > 0 ? grids.flatMap((g) => [...g.children]) : [block];
  }).filter((e) => e instanceof HTMLElement);
  const stops = targets.map((e) => whenSeen(e, rise));
  return () => { for (const stop of stops) stop?.(); };
}

/** Trace la flèche « shift left » de droite à gauche : du contrôle vers la conception. */
export const drawShiftLeft = (element: HTMLElement | null) => whenSeen(element, (el) => {
  el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 480, easing: EASE });
});

/** Applique un changement d'état avec une transition de vue, si le navigateur la propose. */
export function withTransition(change: () => void): void {
  if (!motionAllowed() || typeof document.startViewTransition !== 'function') return change();
  const root = document.documentElement;
  root.dataset.transition = '';
  const end = () => { delete root.dataset.transition; };
  document.startViewTransition(() => flushSync(change)).finished.then(end, end);
}
