import { KeyRound, Menu, Send, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useVault } from '../../context/VaultContext';
import { profile } from '../../data/profile';
import { recruiterVaultReady } from '../../data/release';
import type { Link } from '../../types';
import { PaletteMenu } from './PaletteMenu';
import { ScrollProgress } from './ScrollProgress';

export type NavSection = Link & { icon: LucideIcon };

const linkedin = profile.links.find((l) => l.label === 'LinkedIn');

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

export function Navbar({ sections }: { sections: NavSection[] }) {
  const { data, openDialog } = useVault();
  const current = useCurrentSection(sections);
  const [open, setOpen] = useState(false);
  const showVault = recruiterVaultReady && !data;
  // Avec deux boutons, la place manque sur ordinateur : les icônes restent dans le menu mobile.
  const iconClass = showVault ? 'lg:hidden' : 'lg:hidden xl:block';
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="topbar sticky top-0 z-20 bg-deep">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-brass focus:p-3 focus:text-deep">Aller au contenu</a>
      <nav aria-label="Navigation principale" className="wrap relative flex min-h-16 items-center gap-x-4">
        <a href="#contenu" className="mr-auto inline-flex min-h-11 items-center gap-3" translate="no" aria-label="MARCODY, haut de page">
          <img src="/marque/embleme.webp" width={270} height={168} alt="" className="h-11 w-auto" />
          <span className={`leading-none ${showVault ? 'lg:hidden xl:block' : ''}`}>
            <span className="block text-2xl font-bold tracking-wide">MARCO<span className="text-brass">DY</span></span>
            <span className="mt-1 hidden text-xs whitespace-nowrap text-mist sm:block lg:hidden xl:block">Concevoir, sécuriser, innover</span>
          </span>
        </a>
        <PaletteMenu onOpen={() => setOpen(false)} />
        <button ref={toggle} type="button" className="btn px-3 lg:hidden" aria-expanded={open} aria-controls="menu-principal" onClick={() => setOpen((o) => !o)}>
          {open ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
        </button>
        <div id="menu-principal" className={`${open ? 'flex' : 'hidden'} topbar-menu flex-col gap-x-4 gap-y-1 lg:flex xl:gap-x-6 lg:flex-row lg:items-center`}>
          {sections.map(({ url, label, icon: Icon }) => (
            <a key={url} href={url} onClick={() => setOpen(false)} aria-current={current === url ? 'location' : undefined} className="nav-link inline-flex min-h-11 items-center gap-2">
              <Icon aria-hidden="true" size={18} className={`shrink-0 text-azure ${iconClass}`} />{label}
            </a>
          ))}
          {linkedin && (
            <a href={linkedin.url} rel="noreferrer" className="btn border-brass whitespace-nowrap max-lg:mt-2"><Send aria-hidden="true" size={18} className={`mr-2 text-brass ${showVault ? iconClass : ''}`} />Me contacter</a>
          )}
          {showVault && (
            <button type="button" onClick={() => { setOpen(false); openDialog(); }} className="btn whitespace-nowrap"><KeyRound aria-hidden="true" size={18} className={`mr-2 ${iconClass}`} />Accès recruteur</button>
          )}
        </div>
      </nav>
      <ScrollProgress />
    </header>
  );
}
