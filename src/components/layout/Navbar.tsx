import { KeyRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useVault } from '../../context/VaultContext';
import type { Link } from '../../types';
import { ScrollProgress } from './ScrollProgress';

/** Section qui occupe le milieu de l'écran, ou null au-dessus de la première. */
function useCurrentSection(sections: Link[]): string | null {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) seen.add(`#${e.target.id}`); else seen.delete(`#${e.target.id}`); }
      setCurrent(sections.find((s) => seen.has(s.url))?.url ?? null);
    }, { rootMargin: '-45% 0px -54% 0px' });
    for (const s of sections) { const el = document.getElementById(s.url.slice(1)); if (el) observer.observe(el); }
    return () => observer.disconnect();
  }, [sections]);
  return current;
}

export function Navbar({ sections }: { sections: Link[] }) {
  const { data, openDialog } = useVault();
  const current = useCurrentSection(sections);
  return (
    <header style={{ viewTransitionName: 'entete' }} className="sticky top-0 z-20 border-b border-line bg-petrol">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:bg-brass focus:p-3 focus:text-deep">Aller au contenu</a>
      <nav aria-label="Navigation principale" className="wrap flex flex-wrap items-center gap-x-5 py-2">
        <a href="#contenu" className="mr-auto inline-flex min-h-11 items-center font-mono" translate="no">~/theportfolio</a>
        {sections.map((s) => (
          <a key={s.url} href={s.url} aria-current={current === s.url ? 'location' : undefined} className="nav-link inline-flex min-h-11 items-center">{s.label}</a>
        ))}
        {!data && (
          <button type="button" onClick={openDialog} className="btn"><KeyRound aria-hidden="true" size={18} className="mr-2" />Accès recruteur</button>
        )}
      </nav>
      <ScrollProgress />
    </header>
  );
}
