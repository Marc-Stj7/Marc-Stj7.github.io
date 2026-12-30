import type { AppConfig } from '../config.js';
import type { Repositories } from '../repositories/ports.js';

/** Dépendances injectées dans les routes : la configuration, le stockage et l'horloge (testable). */
export interface AppContext {
  config: AppConfig;
  repos: Repositories;
  now: () => Date;
}
