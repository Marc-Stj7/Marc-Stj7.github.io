import type { EncryptedBlob, EncryptedVaultPayload, RecruiterData, WrappedKey } from '../types';

const fromBase64 = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

async function decrypt(key: CryptoKey, blob: EncryptedBlob): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(blob.iv) }, key, fromBase64(blob.ciphertext));
}

async function unwrapDataKey(material: CryptoKey, wrapped: WrappedKey, iterations: number): Promise<CryptoKey> {
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(wrapped.salt), iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  return crypto.subtle.importKey('raw', await decrypt(key, wrapped), 'AES-GCM', false, ['decrypt']);
}

/** Renvoie les données, ou null si aucun accès ne correspond au code ou si le bloc est altéré. */
export async function openVault(payload: EncryptedVaultPayload, code: string): Promise<RecruiterData | null> {
  const trimmed = code.trim();
  if (!trimmed) return null;
  try {
    const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(trimmed), 'PBKDF2', false, ['deriveKey']);
    const dataKey = await Promise.any(payload.keys.map((k) => unwrapDataKey(material, k, payload.iterations)));
    return JSON.parse(new TextDecoder().decode(await decrypt(dataKey, payload.data))) as RecruiterData;
  } catch {
    return null;
  }
}

/** Extrait le code de #access=<code>. */
export function accessCodeFrom(hash: string): string | null {
  return new URLSearchParams(hash.replace(/^#/, '')).get('access')?.trim() || null;
}
