import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { withTransition } from '../../utils/motion';
import { applyPalette, palettes, readPalette, savePalette, type PaletteId } from '../../utils/palette';

/** Bouton rond de la barre : il ouvre les palettes, qui s'appliquent au clic. Le panneau reste ouvert pour comparer. */
export function PaletteMenu({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<PaletteId>(readPalette);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus(); } };
    const outside = (e: Event) => { if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  const choose = (id: PaletteId) => {
    savePalette(id);
    withTransition(() => { applyPalette(id); setActive(id); });
  };

  return (
    <div ref={box} className="relative lg:order-last">
      <button ref={toggle} type="button" aria-expanded={open} aria-controls="palettes" aria-label="Choisir les couleurs du site" title="Couleurs du site"
        onClick={() => { if (!open) onOpen(); setOpen(!open); }} className="grid size-11 place-items-center rounded-full border border-line hover:border-brass">
        <span aria-hidden="true" className="palette-dot size-6" />
      </button>
      <div id="palettes" role="group" aria-label="Couleurs du site" className={`${open ? 'flex' : 'hidden'} absolute top-[calc(100%+0.75rem)] right-0 gap-1 rounded-xl border border-line bg-deep p-2 shadow-lg`}>
        {palettes.map((p) => (
          <button key={p.id} type="button" aria-pressed={active === p.id} onClick={() => choose(p.id)} className="flex w-20 flex-col items-center gap-1 rounded-lg py-2 text-sm hover:bg-petrol">
            <span data-palette={p.id} aria-hidden="true" className="palette-dot grid size-11 place-items-center">
              {active === p.id && <span className="grid size-6 place-items-center rounded-full bg-deep text-paper"><Check size={16} /></span>}
            </span>
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
