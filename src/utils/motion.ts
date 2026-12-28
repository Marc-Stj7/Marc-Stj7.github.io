import { flushSync } from 'react-dom';

/** Vrai si le visiteur accepte les animations. Relu à chaque appel : le réglage peut changer en cours de visite. */
export const motionAllowed = (): boolean => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
type Entrance = (element: HTMLElement) => void;
const waiting = new Map<Element, Entrance>();
let observer: IntersectionObserver | undefined;

function show(element: Element): void {
  const enter = waiting.get(element);
  waiting.delete(element);
  observer?.unobserve(element);
  if (element instanceof HTMLElement) { element.style.opacity = ''; enter?.(element); }
}

/**
 * Joue une entrée la première fois que l'élément arrive à l'écran. Seul un élément situé sous l'écran est masqué
 * en attendant : ce qui est déjà visible ne clignote pas, et rien n'est masqué sans JavaScript ou en mouvement réduit.
 */
function whenSeen(element: HTMLElement | null, enter: Entrance): (() => void) | undefined {
  if (!element || !motionAllowed() || element.getBoundingClientRect().top < window.innerHeight) return undefined;
  observer ??= new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) show(e.target); });
  element.style.opacity = '0';
  waiting.set(element, enter);
  observer.observe(element);
  return () => { waiting.delete(element); observer?.unobserve(element); element.style.opacity = ''; };
}

/** Une carte ou une ligne de projet monte à sa place, puis son icône se pose comme un cachet. */
export const revealProject = (element: HTMLElement | null) => whenSeen(element, (el) => {
  el.animate([{ opacity: 0, transform: 'translateY(1.25rem)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
  el.querySelector('[data-icon]')?.animate([{ transform: 'scale(1.5) rotate(-14deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, delay: 120, easing: EASE, fill: 'backwards' });
});

/** Trace un trait de gauche à droite. Le rang décale le départ : les étapes se suivent. */
const drawStep = (rank: number) => (element: HTMLElement | null) => whenSeen(element, (el) => {
  el.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 450, delay: rank * 260, easing: EASE, fill: 'backwards' });
});
/** Références stables, une par étape : React ne relance pas le tracé à chaque rendu. */
export const drawSteps = [0, 1, 2, 3].map(drawStep);

/** Applique un changement d'état avec une transition de vue, si le navigateur la propose. */
export function withTransition(change: () => void): void {
  if (!motionAllowed() || typeof document.startViewTransition !== 'function') return change();
  document.startViewTransition(() => flushSync(change));
}
