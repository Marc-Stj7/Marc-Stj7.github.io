import { useEffect, useRef } from 'react';

/** Trait de lecture sous la barre de navigation. Il suit le défilement du visiteur, sans rien animer de lui-même. */
export function ScrollProgress() {
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    // Hauteur gardée en mémoire : la relire à chaque image forcerait un calcul de mise en page pendant le défilement.
    let total = 0;
    const draw = () => {
      frame = 0;
      if (bar.current) bar.current.style.transform = `scaleX(${total > 0 ? Math.min(1, window.scrollY / total) : 0})`;
    };
    const plan = () => { frame ||= window.requestAnimationFrame(draw); };
    const measure = () => { total = document.documentElement.scrollHeight - window.innerHeight; plan(); };
    const size = new ResizeObserver(measure);
    size.observe(document.body);
    measure();
    window.addEventListener('scroll', plan, { passive: true });
    window.addEventListener('resize', measure);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('scroll', plan); window.removeEventListener('resize', measure); size.disconnect(); };
  }, []);
  return <span ref={bar} data-progress aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-brass" style={{ transform: 'scaleX(0)' }} />;
}
