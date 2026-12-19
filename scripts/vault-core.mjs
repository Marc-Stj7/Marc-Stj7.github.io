const ITERATIONS = 600_000;
const encoder = new TextEncoder();
const toBase64 = (bytes) => Buffer.from(bytes).toString('base64');
const random = (size) => crypto.getRandomValues(new Uint8Array(size));

/** Renvoie la raison du refus, ou null si le code convient. */
export function codeProblem(code) {
  if (!/^[A-Za-z0-9_-]+$/.test(code)) return 'utilisez seulement des lettres, des chiffres, - et _';
  if (code.length < 22) return 'il faut au moins 22 caractères aléatoires';
  if (new Set(code).size < 10) return 'trop de caractères répétés';
  return null;
}

async function encrypt(key, bytes) {
  const iv = random(12);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  return { iv: toBase64(iv), ciphertext: toBase64(new Uint8Array(ciphertext)) };
}

/** Chiffre les données une fois, puis la clé de données une fois par code. */
export async function sealVault({ data, codes, iterations = ITERATIONS }) {
  if (codes.length === 0) throw new Error('Au moins un code est nécessaire.');
  if (new Set(codes).size !== codes.length) throw new Error('Chaque code doit être différent.');
  const rawKey = random(32);
  const dataKey = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
  const keys = [];
  for (const code of codes) {
    const salt = random(16);
    const material = await crypto.subtle.importKey('raw', encoder.encode(code), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, material, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    keys.push({ salt: toBase64(salt), ...(await encrypt(key, rawKey)) });
  }
  const payload = { version: 1, iterations, data: await encrypt(dataKey, encoder.encode(JSON.stringify(data))), keys };
  rawKey.fill(0);
  return payload;
}
