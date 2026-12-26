import { describe, expect, it } from 'vitest';
import { checkCaptures, RULES, sniff } from './captures-core.mjs';
import { readCaptureFiles, readEntries, readProjectIds } from './check-captures.mjs';

// --- Fichiers synthétiques : seulement les en-têtes lus par sniff(), complétés à la taille voulue. ---
const pad = (head, size) => Buffer.concat([head, Buffer.alloc(Math.max(0, size - head.length))]);

function png(w, h, size = 4000) {
  const head = Buffer.alloc(24);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(head);
  head.writeUInt32BE(13, 8); head.write('IHDR', 12, 'latin1'); head.writeUInt32BE(w, 16); head.writeUInt32BE(h, 20);
  return pad(head, size);
}
function jpeg(w, h, { exif = false, size = 4000 } = {}) {
  const parts = [Buffer.from([0xff, 0xd8])];
  if (exif) parts.push(Buffer.from([0xff, 0xe1, 0x00, 0x08]), Buffer.from('Exif\0\0', 'latin1'));
  const sof = Buffer.alloc(19); sof[0] = 0xff; sof[1] = 0xc0; sof.writeUInt16BE(17, 2); sof[4] = 8; sof.writeUInt16BE(h, 5); sof.writeUInt16BE(w, 7);
  parts.push(sof);
  return pad(Buffer.concat(parts), size);
}
function webp(kind, w, h, { exif = false, size = 4000 } = {}) {
  const b = Buffer.alloc(40);
  b.write('RIFF', 0, 'latin1'); b.write('WEBP', 8, 'latin1');
  if (kind === 'lossy') { b.write('VP8 ', 12, 'latin1'); b.writeUInt16LE(w, 26); b.writeUInt16LE(h, 28); }
  if (kind === 'lossless') { b.write('VP8L', 12, 'latin1'); b[20] = 0x2f; b.writeUInt32LE((w - 1) | ((h - 1) << 14), 21); }
  if (kind === 'extended') { b.write('VP8X', 12, 'latin1'); b[20] = exif ? 0x08 : 0; b.writeUIntLE(w - 1, 24, 3); b.writeUIntLE(h - 1, 27, 3); }
  return pad(b, size);
}

const entry = (over = {}) => ({
  projectId: 'cypki', file: 'terminal-aide.png',
  alt: 'Terminal affichant la vérification réussie d’une chaîne de certificats.',
  caption: 'Vérification d’une chaîne de certificats.',
  width: 1280, height: 720, reviewed: true, ...over,
});
const run = (e, buffer, opts = {}) => checkCaptures({
  entries: [e], files: new Map(buffer ? [[`${e.projectId}/${e.file}`, buffer]] : []), projectIds: ['cypki', 'quizy'], ...opts,
});
const errorsOf = (e, buffer, opts) => run(e, buffer, opts).errors.join('\n');

describe('lecture des en-têtes (sniff)', () => {
  it('lit PNG, JPEG et les trois variantes WebP', () => {
    expect(sniff(png(1280, 720))).toMatchObject({ type: 'png', width: 1280, height: 720 });
    expect(sniff(jpeg(1600, 900))).toMatchObject({ type: 'jpeg', width: 1600, height: 900, exif: false });
    expect(sniff(webp('lossy', 1280, 720))).toMatchObject({ type: 'webp', width: 1280, height: 720 });
    expect(sniff(webp('lossless', 1280, 720))).toMatchObject({ type: 'webp', width: 1280, height: 720 });
    expect(sniff(webp('extended', 1280, 720))).toMatchObject({ type: 'webp', width: 1280, height: 720, exif: false });
  });
  it('détecte EXIF dans un JPEG et un WebP', () => {
    expect(sniff(jpeg(1280, 720, { exif: true })).exif).toBe(true);
    expect(sniff(webp('extended', 1280, 720, { exif: true })).exif).toBe(true);
  });
  it('reconnaît GIF, BMP, SVG et l’inconnu', () => {
    expect(sniff(Buffer.from('GIF89a....')).type).toBe('gif');
    expect(sniff(Buffer.from('BM......')).type).toBe('bmp');
    expect(sniff(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>')).type).toBe('svg');
    expect(sniff(Buffer.from('MZ binaire')).type).toBe('inconnu');
  });
});

describe('règles des captures', () => {
  it('accepte une capture conforme', () => {
    expect(run(entry(), png(1280, 720))).toEqual({ errors: [], warnings: [] });
    expect(run(entry({ file: 'photo.webp' }), webp('lossy', 1280, 720)).errors).toEqual([]);
    expect(run(entry({ file: 'photo.jpg' }), jpeg(1280, 720)).errors).toEqual([]);
  });

  it.each(['gif', 'svg', 'bmp', 'tiff', 'pdf', 'exe'])('refuse le format .%s', (ext) => {
    expect(errorsOf(entry({ file: `capture.${ext}` }), Buffer.from('xxxxxxxxxx'))).toMatch(/refusé/);
  });
  it('refuse une extension qui ment sur le contenu (GIF renommé en .png, SVG en .webp)', () => {
    expect(errorsOf(entry(), Buffer.from('GIF89a' + 'x'.repeat(100)))).toMatch(/contenu est du gif, pas du png/);
    expect(errorsOf(entry({ file: 'x.webp' }), Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'))).toMatch(/contenu est du svg/);
  });
  it('refuse un fichier trop lourd, accepte la limite exacte', () => {
    expect(errorsOf(entry(), png(1280, 720, RULES.maxFileBytes + 1))).toMatch(/trop lourd/);
    expect(run(entry(), png(1280, 720, RULES.maxFileBytes)).errors).toEqual([]);
  });
  it.each([
    ['trop étroite', 800, 600], ['trop large', 3000, 1500], ['trop basse', 1600, 500], ['trop haute', 1300, 1700],
  ])('refuse des dimensions : %s', (_l, w, h) => {
    expect(errorsOf(entry({ width: w, height: h }), png(w, h))).toMatch(/largeur|hauteur/);
  });
  it('refuse des proportions extrêmes et accepte les bornes de taille', () => {
    expect(errorsOf(entry({ width: 2560, height: 1000 }), png(2560, 1000))).toMatch(/proportions/);
    expect(errorsOf(entry({ width: 1000, height: 1000 }), png(1000, 1000))).toMatch(/proportions/);
    expect(run(entry({ width: 960, height: 540 }), png(960, 540)).errors).toEqual([]);
    expect(run(entry({ width: 2560, height: 1440 }), png(2560, 1440)).errors).toEqual([]);
  });
  it('exige des dimensions déclarées égales à celles du fichier', () => {
    expect(errorsOf(entry({ width: 1920, height: 1080 }), png(1280, 720))).toMatch(/dimensions déclarées/);
  });
  it('refuse les métadonnées EXIF', () => {
    expect(errorsOf(entry({ file: 'a.jpg' }), jpeg(1280, 720, { exif: true }))).toMatch(/EXIF/);
    expect(errorsOf(entry({ file: 'a.webp' }), webp('extended', 1280, 720, { exif: true }))).toMatch(/EXIF/);
  });
  it('refuse un fichier tronqué ou corrompu', () => {
    expect(errorsOf(entry(), png(1280, 720).subarray(0, 10))).toMatch(/contenu est du inconnu/);
    expect(errorsOf(entry({ file: 'a.jpg' }), Buffer.from([0xff, 0xd8, 0xff, 0xd9]))).toMatch(/illisibles/);
  });
  it.each(['Capture.png', 'capture finale.png', 'capture_1.png', 'é.png', '-a.png', 'a--b.png'])('refuse le nom %s', (file) => {
    expect(errorsOf(entry({ file }), png(1280, 720))).toMatch(/nom invalide/);
  });
  it('contrôle texte alternatif et légende', () => {
    expect(errorsOf(entry({ alt: 'court' }), png(1280, 720))).toMatch(/alt/);
    expect(errorsOf(entry({ alt: 'a'.repeat(201) }), png(1280, 720))).toMatch(/alt/);
    expect(errorsOf(entry({ caption: '' }), png(1280, 720))).toMatch(/légende/);
    expect(errorsOf(entry({ caption: 'c'.repeat(161) }), png(1280, 720))).toMatch(/légende/);
    const same = 'Une même phrase assez longue pour les deux.';
    expect(errorsOf(entry({ alt: same, caption: same }), png(1280, 720))).toMatch(/identiques/);
  });
  it('exige « reviewed » pour une vraie capture, pas pour une image de test', () => {
    expect(errorsOf(entry({ reviewed: false }), png(1280, 720))).toMatch(/reviewed: true/);
    expect(errorsOf(entry({ reviewed: undefined }), png(1280, 720))).toMatch(/reviewed: true/);
    const test = run(entry({ reviewed: false, placeholder: true }), png(1280, 720));
    expect(test.errors).toEqual([]);
    expect(test.warnings).toHaveLength(1);
  });
  it('refuse les images de test en mode strict (mise en ligne)', () => {
    expect(errorsOf(entry({ placeholder: true }), png(1280, 720), { strict: true })).toMatch(/placeholder/);
  });
  it('refuse un projet inconnu, un fichier absent et un doublon', () => {
    expect(errorsOf(entry({ projectId: 'fantome' }), png(1280, 720))).toMatch(/n'existe pas/);
    expect(errorsOf(entry(), null)).toMatch(/introuvable/);
    const e = entry();
    const files = new Map([[`${e.projectId}/${e.file}`, png(1280, 720)]]);
    expect(checkCaptures({ entries: [e, e], files, projectIds: ['cypki'] }).errors.join()).toMatch(/deux fois/);
  });
  it('signale un fichier orphelin non déclaré', () => {
    const files = new Map([['cypki/oublie.png', png(1280, 720)]]);
    expect(checkCaptures({ entries: [], files, projectIds: ['cypki'] }).errors.join()).toMatch(/orphelin/);
  });
  it('limite le nombre et le poids total par projet', () => {
    const many = Array.from({ length: RULES.maxPerProject + 1 }, (_, i) => entry({ file: `vue-${i}.png` }));
    const files = new Map(many.map((e) => [`${e.projectId}/${e.file}`, png(1280, 720, 1000)]));
    expect(checkCaptures({ entries: many, files, projectIds: ['cypki'] }).errors.join()).toMatch(/maximum 6 par projet/);
    const heavy = Array.from({ length: 5 }, (_, i) => entry({ file: `lourde-${i}.png` }));
    const heavyFiles = new Map(heavy.map((e) => [`${e.projectId}/${e.file}`, png(1280, 720, 450 * 1024)]));
    expect(checkCaptures({ entries: heavy, files: heavyFiles, projectIds: ['cypki'] }).errors.join()).toMatch(/par projet/);
  });
});

describe('captures réellement présentes dans le dépôt', () => {
  it('respectent toutes les règles (les images de test ne sont que des avertissements)', () => {
    const { errors } = checkCaptures({ entries: readEntries(), files: readCaptureFiles(), projectIds: readProjectIds() });
    expect(errors).toEqual([]);
  });
});
