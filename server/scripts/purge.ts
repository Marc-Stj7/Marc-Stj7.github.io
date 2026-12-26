// RG-24 : efface les empreintes IP de plus de 30 jours. L'API le fait déjà au démarrage et toutes les 6 heures ;
// ce script sert en secours, ou si l'API reste arrêtée longtemps.
// Usage : npm run db:purge
import { ipRetentionCutoff, IP_RETENTION_DAYS } from '../src/domain/inbox.js';
import { createPool, createPostgresRepositories } from '../src/repositories/postgres.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL est requis.');

const repos = createPostgresRepositories(createPool(url));
try {
  const purged = await repos.inbox.purgeIpFingerprints(ipRetentionCutoff(new Date()));
  process.stdout.write(`Empreintes IP de plus de ${IP_RETENTION_DAYS} jours effacées : ${purged}.\n`);
} finally {
  await repos.close();
}
