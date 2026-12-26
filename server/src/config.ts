// Configuration lue dans les variables d'environnement, validée au démarrage : une erreur arrête le serveur.
import { randomBytes } from 'node:crypto';

export interface AppConfig {
  port: number;
  host: string;
  /** Absent : stockage en mémoire (démonstration, tests). */
  databaseUrl?: string;
  allowedOrigins: string[];
  ipHashSalt: string;
  /** Mode mémoire : empreinte SHA-256 du jeton d'administration. */
  adminTokenSha256?: string;
  catalogSeedFile?: string;
  /** false, true (tous les proxys), ou le nombre de sauts de proxy de confiance (recommandé : plus sûr que true). */
  trustProxy: boolean | number;
  production: boolean;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

const ORIGIN = /^https:\/\/[a-z0-9.-]+(:\d+)?$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** « true », « false » ou un entier de 1 à 10 (nombre de proxys devant l'API). */
function parseTrustProxy(raw: string | undefined): boolean | number {
  const v = raw?.trim().toLowerCase();
  if (!v || v === 'false') return false;
  if (v === 'true') return true;
  const hops = Number(v);
  if (Number.isInteger(hops) && hops >= 1 && hops <= 10) return hops;
  throw new ConfigError('TRUST_PROXY doit valoir false, true ou un nombre de proxys (1 à 10).');
}

export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const production = env.NODE_ENV === 'production';
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new ConfigError('PORT doit être un entier entre 1 et 65535.');

  const allowedOrigins = (env.ALLOWED_ORIGINS ?? 'http://localhost:5173').split(',').map((o) => o.trim()).filter(Boolean);
  const bad = allowedOrigins.find((o) => !ORIGIN.test(o));
  if (bad) throw new ConfigError(`ALLOWED_ORIGINS : origine « ${bad} » refusée (https, ou http://localhost en local).`);
  if (allowedOrigins.length === 0) throw new ConfigError('ALLOWED_ORIGINS ne peut pas être vide.');

  const salt = env.IP_HASH_SALT?.trim();
  if (production && (!salt || salt.length < 32)) throw new ConfigError('IP_HASH_SALT : 32 caractères au moins en production.');

  const adminTokenSha256 = env.ADMIN_TOKEN_SHA256?.trim().toLowerCase() || undefined;
  if (adminTokenSha256 && !/^[0-9a-f]{64}$/.test(adminTokenSha256)) throw new ConfigError('ADMIN_TOKEN_SHA256 doit être une empreinte SHA-256 hexadécimale (64 caractères).');

  const databaseUrl = env.DATABASE_URL?.trim() || undefined;
  if (production && !databaseUrl) throw new ConfigError('DATABASE_URL est obligatoire en production : le stockage en mémoire perd tout au redémarrage.');

  const config: AppConfig = {
    port,
    host: env.HOST?.trim() || '0.0.0.0',
    allowedOrigins,
    // Hors production, un sel aléatoire par démarrage suffit : les empreintes n'ont pas à survivre.
    ipHashSalt: salt || randomBytes(32).toString('hex'),
    trustProxy: parseTrustProxy(env.TRUST_PROXY),
    production,
  };
  if (databaseUrl) config.databaseUrl = databaseUrl;
  if (adminTokenSha256) config.adminTokenSha256 = adminTokenSha256;
  const seed = env.CATALOG_SEED_FILE?.trim();
  if (seed) config.catalogSeedFile = seed;
  return config;
}
