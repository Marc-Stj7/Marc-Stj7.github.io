import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const local = read('../src/palettes.css');
const block = (id) => local.split(`[data-palette='${id}']`)[1].split('}')[0];
const tokens = (css) => Object.fromEntries([...css.matchAll(/--color-(\w+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('palettes', () => {
  it('la palette par défaut est la même dans les deux fichiers', () => {
    expect(tokens(block('b'))).toEqual(tokens(read('../src/index.css').split('@theme {')[1].split('}')[0]));
  });
  it.each([['A', block('a')], ['B, par défaut', block('b')], ['C', block('c')]])('%s : contraste AA (4,5:1) du texte et des accents sur les deux fonds', (_, css) => {
    const t = tokens(css);
    for (const text of ['paper', 'mist', 'brass', 'azure', 'seal', 'valid']) {
      for (const bg of ['petrol', 'deep']) expect(contrast(t[text], t[bg]), `${text} sur ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
