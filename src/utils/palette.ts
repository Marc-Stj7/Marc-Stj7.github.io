export type PaletteId = 'a' | 'b' | 'c';

export const palettes: { id: PaletteId; label: string }[] = [
  { id: 'b', label: 'MARCODY' },
  { id: 'a', label: 'Pétrole' },
  { id: 'c', label: 'Claire' },
];

const KEY = 'palette';
export const DEFAULT_PALETTE: PaletteId = 'b';

/** Palette mémorisée par le visiteur. Une valeur inconnue, ou un stockage bloqué, donne celle par défaut. */
export function readPalette(): PaletteId {
  try {
    const saved = window.localStorage.getItem(KEY);
    return palettes.find((p) => p.id === saved)?.id ?? DEFAULT_PALETTE;
  } catch { return DEFAULT_PALETTE; }
}

export function applyPalette(id: PaletteId): void {
  document.documentElement.dataset.palette = id;
  const background = window.getComputedStyle(document.documentElement).getPropertyValue('--color-petrol').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
}

/** Seul le nom de la palette est gardé dans le navigateur : ni donnée personnelle, ni secret. */
export function savePalette(id: PaletteId): void {
  try { window.localStorage.setItem(KEY, id); } catch { /* Stockage bloqué : le choix vaut pour cette visite. */ }
}
