import { Activity, EyeOff, FileCheck, Fingerprint, Pause, PenLine, Play, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { securityPrinciples } from '../../data/pitch';

const ICONS: Record<(typeof securityPrinciples)[number], LucideIcon> = {
  Confidentialité: EyeOff,
  Intégrité: FileCheck,
  Disponibilité: Activity,
  Authentification: Fingerprint,
  'Non-répudiation': PenLine,
};

/** Un nuage protégé, et les principes de sécurité en orbite. Le mouvement est en CSS (index.css) ; hors de l'écran, il s'arrête. */
export function SecurityOrbit() {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!stage.current || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? true));
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={stage} data-orbit={paused || !visible ? 'pause' : 'marche'} className="orbit">
      <svg aria-hidden="true" viewBox="0 0 160 110" className="orbit-cloud">
        <path d="M42 96a28 28 0 0 1-3-55.8A42 42 0 0 1 119 45a26 26 0 0 1 1 51Z" fill="var(--color-deep)" stroke="var(--color-azure)" strokeWidth="3" strokeLinejoin="round" />
        <path d="M69 60v-8a11 11 0 0 1 22 0v8" fill="none" stroke="var(--color-brass)" strokeWidth="4" strokeLinecap="round" />
        <rect x="62" y="59" width="36" height="26" rx="4" fill="var(--color-brass)" />
        <path d="M80 69v6" stroke="var(--color-deep)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <ul aria-label="Principes de sécurité">
        {securityPrinciples.map((name, i) => {
          const Icon = ICONS[name];
          return (
            <li key={name} className="orbit-x" style={{ '--i': i } as CSSProperties}>
              <span className="orbit-y">
                <span className="orbit-label"><Icon aria-hidden="true" size={22} className="text-brass" />{name}</span>
              </span>
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Relancer l’animation' : 'Mettre l’animation en pause'} className="orbit-pause">
        {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
      </button>
    </div>
  );
}
