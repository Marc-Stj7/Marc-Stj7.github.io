import { createHash, timingSafeEqual } from 'node:crypto';

/** Empreinte SHA-256 en hexadécimal. */
export const sha256Hex = (value: string): string => createHash('sha256').update(value, 'utf8').digest('hex');

/** Empreinte d'adresse IP salée : l'adresse elle-même n'est jamais stockée (RG-24). */
export const ipFingerprint = (ip: string, salt: string): string => sha256Hex(`${salt}:${ip}`);

/** Compare deux empreintes hexadécimales en temps constant. */
export function sameDigest(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}
