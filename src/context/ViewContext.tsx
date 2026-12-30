import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { readView, writeView, type ProjectView } from '../utils/projectUrl';

interface ViewState {
  view: ProjectView;
  update: (change: Partial<ProjectView>) => void;
}

const ViewContext = createContext<ViewState | null>(null);

/** État des filtres, de la fiche et du document ouverts, gardé dans l'URL (partageable, survit au rechargement). */
export function ViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ProjectView>(() => readView(window.location.search));
  const latest = useRef(view);

  useEffect(() => {
    latest.current = view;
  }, [view]);

  useEffect(() => {
    const sync = () => setView(readView(window.location.search));
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const update = useCallback((change: Partial<ProjectView>) => {
    const previous = latest.current;
    const next = { ...previous, ...change };
    latest.current = next;
    setView(next);
    const { pathname, search, hash } = window.location;
    const url = pathname + writeView(search, next) + hash;
    // Passer du dossier à la fiche remplace l'entrée au lieu d'en ajouter une.
    const opened = (!previous.projectId && next.projectId && !previous.folderId) || (!previous.docId && next.docId) || (!previous.folderId && next.folderId);
    const onlyCloses = Object.values(change).every((v) => v === null) && ((previous.projectId && !next.projectId) || (previous.docId && !next.docId) || (previous.folderId && !next.folderId));
    // Ouvrir une fiche ou un document ajoute une entrée : le bouton Retour la ferme au lieu de quitter le site.
    if (opened) window.history.pushState({ overlay: true }, '', url);
    // Fermer revient à l'entrée d'avant, sauf si la page a été ouverte directement sur la fiche.
    else if (onlyCloses && (window.history.state as { overlay?: boolean } | null)?.overlay) window.history.back();
    else window.history.replaceState(window.history.state, '', url);
  }, []);

  const value = useMemo(() => ({ view, update }), [view, update]);
  return <ViewContext value={value}>{children}</ViewContext>;
}

export function useView(): ViewState {
  const state = useContext(ViewContext);
  if (!state) throw new Error('useView doit être utilisé dans ViewProvider');
  return state;
}
