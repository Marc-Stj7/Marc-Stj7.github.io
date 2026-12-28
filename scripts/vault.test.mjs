import { describe, expect, it } from 'vitest';
import { accessCodeFrom, openVault } from '../src/utils/cryptoVault.ts';
import { codeProblem, sealVault } from './vault-core.mjs';

const data = { phone: '+000', email: 'demo@example.com', availability: 'Été', links: [] };
const A = 'aB3dE5fG7hJ9kL2mN4pQ6r';
const B = 'zY8xW6vU4tS2rQ9pN7mL5k';
const flip = (b64) => { const b = Buffer.from(b64, 'base64'); b[0] ^= 1; return b.toString('base64'); };

describe('coffre recruteur', async () => {
  const vault = await sealVault({ data, codes: [A, B], iterations: 1000 });

  it('s’ouvre avec chaque code', async () => {
    expect(await openVault(vault, A)).toEqual(data);
    expect(await openVault(vault, ` ${B} `)).toEqual(data);
  });
  it('refuse un code faux ou vide', async () => {
    expect(await openVault(vault, A.slice(0, -1) + 'x')).toBeNull();
    expect(await openVault(vault, '')).toBeNull();
  });
  it('refuse des données ou une clé altérées', async () => {
    expect(await openVault({ ...vault, data: { ...vault.data, ciphertext: flip(vault.data.ciphertext) } }, A)).toBeNull();
    expect(await openVault({ ...vault, keys: vault.keys.map((k) => ({ ...k, ciphertext: flip(k.ciphertext) })) }, A)).toBeNull();
  });
  it('utilise un sel et un IV distincts par accès', () => {
    expect(new Set(vault.keys.map((k) => k.salt)).size).toBe(2);
    expect(new Set([vault.data.iv, ...vault.keys.map((k) => k.iv)]).size).toBe(3);
  });
  it('emploie 600 000 itérations par défaut', async () => {
    const real = await sealVault({ data, codes: [A] });
    expect(real.iterations).toBe(600_000);
    expect(await openVault(real, A)).toEqual(data);
  }, 30_000); // Calcul réel et lent : le délai par défaut (5 s) ne suffit pas sur une machine chargée.
  it('refuse les codes faibles ou en double', async () => {
    expect(codeProblem(A)).toBeNull();
    for (const weak of ['DAKAR-SEC-2026', 'a'.repeat(30), `${A} x`]) expect(codeProblem(weak)).not.toBeNull();
    await expect(sealVault({ data, codes: [A, A], iterations: 1000 })).rejects.toThrow();
  });
  it('lit le code dans le fragment', () => {
    expect(accessCodeFrom(`#access=${A}`)).toBe(A);
    for (const h of ['', '#projets', '#access=', '#access=%']) expect([null, '%']).toContain(accessCodeFrom(h));
  });
});
