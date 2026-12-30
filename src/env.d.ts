/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Origine de l'API de la version complète. Absente : version statique. Jamais de secret ici. */
  readonly VITE_API_URL?: string;
}
