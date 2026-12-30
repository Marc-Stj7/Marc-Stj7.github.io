// Règles des captures d'écran des fiches projet (docs/12-formats-donnees.md, « Captures d'écran »).
// Pur et sans accès disque : le script check-captures.mjs et les tests lui passent les fichiers déjà lus.

export const RULES = Object.freeze({
  /** Formats acceptés. SVG, GIF, BMP et le reste sont refusés (script embarqué, animation, poids). */
  extensions: ['png', 'webp', 'jpg', 'jpeg'],
  maxFileBytes: 500 * 1024,
  maxPerProject: 6,
  maxProjectBytes: 2 * 1024 * 1024,
  minWidth: 960,
  maxWidth: 2560,
  minHeight: 540,
  maxHeight: 1600,
  /** Largeur / hauteur : de 6:5 (presque carré) à 12:5 (très large). */
  minRatio: 1.2,
  maxRatio: 2.4,
  alt: { min: 20, max: 200 },
  caption: { min: 10, max: 160 },
});

const FILE_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.[a-z0-9]+$/;
const SIGNATURE_PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const startsWith = (b, bytes, at = 0) => bytes.every((v, i) => b[at + i] === v);
const ascii = (b, at, n) => b.subarray(at, at + n).toString('latin1');

/** Lit le vrai type, les dimensions et la présence de métadonnées EXIF dans les premiers octets. Ne se fie jamais à l'extension. */
export function sniff(buffer) {
  const b = Buffer.from(buffer);
  if (b.length >= 24 && startsWith(b, SIGNATURE_PNG) && ascii(b, 12, 4) === 'IHDR') {
    return { type: 'png', width: b.readUInt32BE(16), height: b.readUInt32BE(20), exif: false };
  }
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) return sniffJpeg(b);
  if (b.length >= 30 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return sniffWebp(b);
  if (ascii(b, 0, 3) === 'GIF') return { type: 'gif' };
  if (ascii(b, 0, 2) === 'BM') return { type: 'bmp' };
  if (/^\s*(<\?xml|<svg)/i.test(ascii(b, 0, 200))) return { type: 'svg' };
  return { type: 'inconnu' };
}

function sniffJpeg(b) {
  let exif = false;
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) { i += 1; continue; }
    const marker = b[i + 1];
    if (marker === 0xff) { i += 1; continue; }
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
    const length = b.readUInt16BE(i + 2);
    if (marker === 0xe1 && ascii(b, i + 4, 4) === 'Exif') exif = true;
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof && i + 9 <= b.length) return { type: 'jpeg', height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7), exif };
    if (marker === 0xda) break;
    i += 2 + length;
  }
  return { type: 'jpeg', exif };
}

function sniffWebp(b) {
  const chunk = ascii(b, 12, 4);
  if (chunk === 'VP8 ') {
    return { type: 'webp', width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, exif: false };
  }
  if (chunk === 'VP8L') {
    const bits = b.readUInt32LE(21);
    return { type: 'webp', width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, exif: false };
  }
  if (chunk === 'VP8X') {
    return { type: 'webp', width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1, exif: (b[20] & 0x08) !== 0 };
  }
  return { type: 'webp', exif: false };
}

const kb = (n) => `${Math.round(n / 1024)} Ko`;

/**
 * @param {object} input
 * @param {Array<{projectId:string,file:string,alt:string,caption:string,width:number,height:number,placeholder?:boolean,reviewed?:boolean}>} input.entries
 * @param {Map<string, Buffer>} input.files  chemin relatif « projet/fichier.png » → contenu
 * @param {Set<string>|string[]} input.projectIds
 * @param {boolean} [input.strict]  true : une image de test est une erreur (à lancer avant la mise en ligne)
 * @returns {{errors: string[], warnings: string[]}}
 */
export function checkCaptures({ entries, files, projectIds, strict = false }) {
  const errors = [];
  const warnings = [];
  const ids = new Set(projectIds);
  const referenced = new Set();
  const perProject = new Map();

  for (const e of entries) {
    const path = `${e.projectId}/${e.file}`;
    const at = `[${path}]`;
    const fail = (m) => errors.push(`${at} ${m}`);

    if (referenced.has(path)) fail('déclarée deux fois.');
    referenced.add(path);
    if (!ids.has(e.projectId)) fail(`le projet « ${e.projectId} » n'existe pas dans projects.ts.`);

    const ext = (e.file.split('.').pop() ?? '').toLowerCase();
    if (!FILE_NAME.test(e.file)) fail('nom invalide : minuscules, chiffres et tirets, puis une extension (ex. tableau-de-bord.png).');
    if (!RULES.extensions.includes(ext)) fail(`format « .${ext} » refusé : seuls ${RULES.extensions.join(', ')} sont acceptés.`);

    const alt = (e.alt ?? '').trim();
    const caption = (e.caption ?? '').trim();
    if (alt.length < RULES.alt.min || alt.length > RULES.alt.max) fail(`le texte alternatif (alt) doit faire ${RULES.alt.min} à ${RULES.alt.max} caractères (actuel : ${alt.length}).`);
    if (caption.length < RULES.caption.min || caption.length > RULES.caption.max) fail(`la légende doit faire ${RULES.caption.min} à ${RULES.caption.max} caractères (actuel : ${caption.length}).`);
    if (alt && alt === caption) fail('le texte alternatif et la légende ne doivent pas être identiques : l\'un décrit l\'image, l\'autre dit ce qu\'elle prouve.');
    if (e.placeholder) {
      if (strict) fail('image de test (placeholder) : à remplacer par une vraie capture avant la mise en ligne.');
      else warnings.push(`${at} image de test : à remplacer par une vraie capture avant la mise en ligne.`);
    } else if (e.reviewed !== true) {
      fail('une vraie capture doit avoir « reviewed: true » : relue, sans clé, jeton, mot de passe, adresse IP ni e-mail réels.');
    }

    const buffer = files.get(path);
    if (!buffer) { fail('fichier introuvable dans public/captures/.'); continue; }
    const info = sniff(buffer);
    if (RULES.extensions.includes(ext)) {
      const expected = ext === 'jpg' ? 'jpeg' : ext;
      if (info.type !== expected) fail(`le contenu est du ${info.type}, pas du ${expected} : l'extension ne correspond pas au fichier.`);
    }
    if (buffer.length > RULES.maxFileBytes) fail(`trop lourd : ${kb(buffer.length)} (maximum ${kb(RULES.maxFileBytes)}). Réduire ou passer en WebP.`);
    if (info.exif) fail('métadonnées EXIF présentes (date, appareil, position éventuelle) : les retirer avant de publier.');
    if (info.width && info.height) {
      if (info.width < RULES.minWidth || info.width > RULES.maxWidth) fail(`largeur ${info.width} px hors de ${RULES.minWidth}–${RULES.maxWidth} px.`);
      if (info.height < RULES.minHeight || info.height > RULES.maxHeight) fail(`hauteur ${info.height} px hors de ${RULES.minHeight}–${RULES.maxHeight} px.`);
      const ratio = info.width / info.height;
      if (ratio < RULES.minRatio || ratio > RULES.maxRatio) fail(`proportions ${ratio.toFixed(2)}:1 hors de ${RULES.minRatio}–${RULES.maxRatio}.`);
      if (e.width !== info.width || e.height !== info.height) fail(`dimensions déclarées ${e.width}×${e.height} différentes du fichier (${info.width}×${info.height}) : elles évitent le saut de mise en page.`);
    } else if (RULES.extensions.includes(ext) && info.type === (ext === 'jpg' ? 'jpeg' : ext)) {
      fail('dimensions illisibles : fichier corrompu ou tronqué.');
    }

    const list = perProject.get(e.projectId) ?? { count: 0, bytes: 0 };
    list.count += 1;
    list.bytes += buffer.length;
    perProject.set(e.projectId, list);
  }

  for (const [id, { count, bytes }] of perProject) {
    if (count > RULES.maxPerProject) errors.push(`[${id}] ${count} captures : maximum ${RULES.maxPerProject} par projet.`);
    if (bytes > RULES.maxProjectBytes) errors.push(`[${id}] ${kb(bytes)} de captures : maximum ${kb(RULES.maxProjectBytes)} par projet.`);
  }
  for (const path of files.keys()) {
    if (!referenced.has(path)) errors.push(`[${path}] fichier non déclaré dans screenshots.json (orphelin) : le déclarer ou le supprimer.`);
  }
  return { errors, warnings };
}
