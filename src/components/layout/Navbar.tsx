import { KeyRound } from 'lucide-react';
import { useVault } from '../../context/VaultContext';
import type { Link } from '../../types';

export function Navbar({ sections }: { sections: Link[] }) {
  const { data, openDialog } = useVault();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-petrol">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:bg-brass focus:p-3 focus:text-deep">Aller au contenu</a>
      <nav aria-label="Navigation principale" className="wrap flex flex-wrap items-center gap-x-5 py-2">
        <a href="#contenu" className="mr-auto inline-flex min-h-11 items-center font-mono" translate="no">~/theportfolio</a>
        {sections.map((s) => (
          <a key={s.url} href={s.url} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{s.label}</a>
        ))}
        {!data && (
          <button type="button" onClick={openDialog} className="btn"><KeyRound aria-hidden="true" size={18} className="mr-2" />Accès recruteur</button>
        )}
      </nav>
    </header>
  );
}
