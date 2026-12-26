// Point d'entrée : configuration, stockage (PostgreSQL ou mémoire), écoute et arrêt propre.
import { readFile } from 'node:fs/promises';
import { buildApp } from './app.js';
import { loadConfig } from './config.js';
import { validateSnapshot } from './domain/catalog.js';
import { ipRetentionCutoff } from './domain/inbox.js';
import { createMemoryRepositories } from './repositories/memory.js';
import { createPool, createPostgresRepositories } from './repositories/postgres.js';

const config = loadConfig(process.env);

const repos = config.databaseUrl
  ? createPostgresRepositories(createPool(config.databaseUrl))
  : createMemoryRepositories({
      ...(config.adminTokenSha256 ? { adminTokenSha256: config.adminTokenSha256 } : {}),
      ...(config.catalogSeedFile ? { snapshot: validateSnapshot(JSON.parse(await readFile(config.catalogSeedFile, 'utf8'))) } : {}),
    });

const app = await buildApp({
  config,
  repos,
  logger: { level: config.production ? 'info' : 'debug', redact: ['req.headers.authorization', 'req.headers.cookie'] },
});

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'arrêt demandé');
  await app.close();
  await repos.close();
  process.exit(0);
};
process.once('SIGTERM', () => void shutdown('SIGTERM'));
process.once('SIGINT', () => void shutdown('SIGINT'));

await app.listen({ port: config.port, host: config.host });
app.log.info({ storage: repos.kind, origins: config.allowedOrigins }, 'API prête');

// RG-24 : l'hébergement gratuit n'offre pas de tâche planifiée. La purge tourne au démarrage
// (fréquent, puisque le service s'endort), puis toutes les 6 heures tant qu'il est éveillé.
const purgeFingerprints = async () => {
  try {
    const purged = await repos.inbox.purgeIpFingerprints(ipRetentionCutoff(new Date()));
    if (purged > 0) app.log.info({ purged }, 'empreintes IP de plus de 30 jours effacées');
  } catch (error) {
    app.log.error({ err: error }, 'purge des empreintes IP en échec');
  }
};
await purgeFingerprints();
setInterval(() => void purgeFingerprints(), 6 * 3_600_000).unref();
