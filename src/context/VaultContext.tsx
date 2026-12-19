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

const codeAtLoad = takeAccessCode();

export function VaultProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RecruiterData | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const attempt = useRef(0);

  const unlock = useCallback(async (code: string) => {
    const current = ++attempt.current;
    setBusy(true);
    setFailed(false);
    const opened = await openVault(recruiterVault, code);
    if (current !== attempt.current) return false;
    setBusy(false);
    setFailed(!opened);
    if (opened) {
      setData(opened);
      setDialogOpen(false);
    }
    return opened !== null;
  }, []);

  const lock = useCallback(() => {
    attempt.current++;
    setBusy(false);
    setData(null);
  }, []);

  useEffect(() => {
    const fromLink = async (code: string | null) => {
      if (code && !(await unlock(code))) setDialogOpen(true);
    };
    const onHashChange = () => void fromLink(takeAccessCode());
    const timer = window.setTimeout(() => void fromLink(codeAtLoad));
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
