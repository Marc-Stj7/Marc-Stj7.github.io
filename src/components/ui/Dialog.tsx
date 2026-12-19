import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props { title: string; closeLabel: string; onClose: () => void; narrow?: boolean; wide?: boolean; children: ReactNode }

export function Dialog({ title, closeLabel, onClose, narrow = false, wide = false, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Effet de layout : close() doit précéder le retrait du DOM, sinon le navigateur ne rend pas le focus.
  useLayoutEffect(() => {
    const element = ref.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`m-auto max-h-[90dvh] ${narrow ? 'w-[min(32rem,calc(100%-1.5rem))]' : wide ? 'w-[min(76rem,calc(100%-1.5rem))]' : 'w-[min(56rem,calc(100%-1.5rem))]'} overflow-y-auto overscroll-contain rounded-lg border border-line bg-petrol p-0 text-paper backdrop:bg-deep/85`}
    >
      <div className="p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="min-w-0 text-3xl break-words">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="btn size-11 shrink-0 p-0"><X aria-hidden="true" size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
