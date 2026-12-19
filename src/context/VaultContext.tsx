import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { recruiterVault } from '../data/recruiterVault';
import type { RecruiterData } from '../types';
import { accessCodeFrom, openVault } from '../utils/cryptoVault';

interface Vault {
  data: RecruiterData | null;
  busy: boolean;
  failed: boolean;
  dialogOpen: boolean;
  unlock: (code: string) => Promise<boolean>;
  lock: () => void;
  openDialog: () => void;
  closeDialog: () => void;
}

const VaultContext = createContext<Vault | null>(null);

/** Lit le code du lien magique et l'efface aussitôt de la barre d'adresse. */
function takeAccessCode(): string | null {
  const code = accessCodeFrom(window.location.hash);
  if (window.location.hash.startsWith('#access=')) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  return code;
}

// Code du lien magique, consommé une seule fois par le premier effet qui l'exécute vraiment.
let pendingCode = takeAccessCode();

export function VaultProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RecruiterData | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const attempt = useRef(0);
  const latest = useRef<Promise<boolean>>(Promise.resolve(false));

  const unlock = useCallback((code: string) => {
    const current = ++attempt.current;
    setBusy(true);
    setFailed(false);
    const run = (async () => {
      const opened = await openVault(recruiterVault, code);
      // Une tentative plus récente (ou un verrouillage) a pris le relais : on rend son résultat,
      // pas un échec, sinon un code valide validé deux fois afficherait « Code non reconnu ».
      if (current !== attempt.current) return latest.current;
      setBusy(false);
      setFailed(!opened);
      if (opened) {
        setData(opened);
        setDialogOpen(false);
      }
      return opened !== null;
    })();
    latest.current = run;
    return run;
  }, []);

  const lock = useCallback(() => {
    attempt.current++;
    latest.current = Promise.resolve(false);
    setBusy(false);
    setData(null);
  }, []);

  useEffect(() => {
    const fromLink = async (code: string | null) => {
      if (code && !(await unlock(code))) setDialogOpen(true);
    };
    const onHashChange = () => void fromLink(takeAccessCode());
    const timer = window.setTimeout(() => {
      const code = pendingCode;
      pendingCode = null;
      void fromLink(code);
    });
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [unlock]);

  const value = useMemo<Vault>(() => ({
    data, busy, failed, dialogOpen, unlock, lock,
    openDialog: () => { setFailed(false); setDialogOpen(true); },
    closeDialog: () => setDialogOpen(false),
  }), [data, busy, failed, dialogOpen, unlock, lock]);

  return <VaultContext value={value}>{children}</VaultContext>;
}

export function useVault(): Vault {
  const vault = useContext(VaultContext);
  if (!vault) throw new Error('useVault doit être utilisé dans VaultProvider');
  return vault;
}
