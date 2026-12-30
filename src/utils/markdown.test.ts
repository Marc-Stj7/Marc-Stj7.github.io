import { describe, expect, it } from 'vitest';
import { classifyLink, headingsOf, parseInline, parseMarkdown, plainText, slugify } from './markdown';

describe('markdown : blocs', () => {
  it('lit titres, paragraphes et identifiants uniques', () => {
    const blocks = parseMarkdown('# Titre\n\nUn **gras** et `code`.\n\n## Suite\n\n## Suite');
    expect(blocks.map((b) => b.t)).toEqual(['heading', 'p', 'heading', 'heading']);
    expect(headingsOf(blocks).map((h) => h.id)).toEqual(['suite', 'suite-1']);
  });
  it('lit une liste imbriquée', () => {
    const [list] = parseMarkdown('- un\n  - un-un\n  - un-deux\n- deux\n');
    expect(list?.t).toBe('list');
    if (list?.t === 'list') {
      expect(list.items).toHaveLength(2);
      expect(list.items[0]?.children).toHaveLength(2);
      expect(plainText(list.items[0]?.children[1]?.c ?? [])).toBe('un-deux');
    }
  });
  it('lit une liste numérotée avec suite de ligne', () => {
    const [list] = parseMarkdown('1. Premier\n   suite\n2. Second');
    if (list?.t === 'list') {
      expect(list.ordered).toBe(true);
      expect(plainText(list.items[0]?.c ?? [])).toBe('Premier suite');
    } else throw new Error('liste attendue');
  });
  it('lit un tableau', () => {
    const [table] = parseMarkdown('| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |');
    expect(table?.t).toBe('table');
    if (table?.t === 'table') { expect(table.head).toHaveLength(2); expect(table.rows).toHaveLength(2); }
  });
  it('garde le contenu d’un bloc de code tel quel, même indenté', () => {
    const [code] = parseMarkdown('   ```json\n   { "a": 1 }\n   ```');
    expect(code).toEqual({ t: 'code', lang: 'json', v: '{ "a": 1 }' });
  });
  it('lit citation et séparateur', () => {
    expect(parseMarkdown('> une note\n\n---').map((b) => b.t)).toEqual(['quote', 'hr']);
  });
  it('ne produit jamais de HTML : une balise reste du texte', () => {
    const [p] = parseMarkdown('<script>alert(1)</script>');
    expect(p).toEqual({ t: 'p', c: [{ t: 'text', v: '<script>alert(1)</script>' }] });
  });
});

describe('markdown : inline et liens', () => {
  it('lit gras, italique, code et lien', () => {
    const nodes = parseInline('a **b** *c* `d` [e](https://x.org)');
    expect(nodes.map((n) => n.t)).toEqual(['text', 'strong', 'text', 'em', 'text', 'code', 'text', 'link']);
  });
  it('ne confond pas les underscores de noms de fichiers avec de l’italique', () => {
    expect(plainText(parseInline('scripts/encrypt_vault_core.mjs'))).toBe('scripts/encrypt_vault_core.mjs');
  });
  it('ne suit que https et les documents .md voisins', () => {
    expect(classifyLink('https://example.org/a')).toEqual({ type: 'external', url: 'https://example.org/a' });
    expect(classifyLink('04-wireframes.md')).toEqual({ type: 'doc', file: '04-wireframes.md' });
    expect(classifyLink('03-dat.md#tests')).toEqual({ type: 'doc', file: '03-dat.md' });
    expect(classifyLink('../security/THREAT-MODEL.md#3')).toEqual({ type: 'doc', file: 'THREAT-MODEL.md' });
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'http://x.org', '../src/a.ts', '//evil.org', 'JaVaScRiPt:1']) expect(classifyLink(bad)).toEqual({ type: 'none' });
  });
  it('remplace une image par sa description', () => expect(plainText(parseInline('![Écran](a/b.png)'))).toBe('Image : Écran'));
  it('produit des identifiants sans accent', () => expect(slugify('Écrire à la main : « Test »')).toBe('ecrire-a-la-main-test'));
});
