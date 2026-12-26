import { describe, expect, it } from 'vitest';
import { categories } from './projects';
import { illustrations } from './illustrations';

// Fichiers réellement présents dans public/illustrations/ (chargés comme texte, jamais publiés par ce test).
const files = import.meta.glob('/public/illustrations/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

describe('illustrations', () => {
  it('chaque catégorie de projet a un fichier SVG existant et valide', () => {
    for (const c of categories) {
      const path = illustrations[c.id];
      expect(path, c.id).toBeTruthy();
      const svg = files[`/public${path}`];
      expect(svg, path).toBeDefined();
      expect(svg, path).toMatch(/^<svg[^>]+viewBox=/);
    }
  });
});
