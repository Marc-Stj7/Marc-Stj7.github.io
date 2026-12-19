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
    const next = { ...latest.current, ...change };
    latest.current = next;
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, '', pathname + writeView(search, next) + hash);
    setView(next);
  }, []);

  const value = useMemo(() => ({ view, update }), [view, update]);
  return <ViewContext value={value}>{children}</ViewContext>;
}

export function useView(): ViewState {
  const state = useContext(ViewContext);
  if (!state) throw new Error('useView doit être utilisé dans ViewProvider');
  return state;
}
