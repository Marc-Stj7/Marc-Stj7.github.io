import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { buildCatalogSnapshot, CATALOG_FILE } from './src/services/catalog';
import { contentSecurityPolicy } from './src/utils/csp';

// GitHub Pages n'envoie pas nos en-têtes : la CSP passe par une balise meta (src/utils/csp.ts).
const cspMeta = (content: string): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content }, injectTo: 'head-prepend' }],
});

// Publie le catalogue commun aux deux versions : dist/data/catalog.v1.json (docs/12-formats-donnees.md).
// Le serveur l'importe avec « npm run db:seed » ; son export a le même format (docs/03-dat.md, « Circulation du contenu »).
const catalogJson: Plugin = {
  name: 'catalog-json',
  apply: 'build',
  generateBundle() {
    const snapshot = buildCatalogSnapshot(new Date().toISOString());
    this.emitFile({ type: 'asset', fileName: CATALOG_FILE, source: `${JSON.stringify(snapshot, null, 2)}\n` });
  },
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // Version complète : l'origine de l'API s'ajoute à connect-src, et rien d'autre.
  const api = env.VITE_API_URL?.trim() || undefined;
  return {
    // '/' convient au dépôt <username>.github.io. Autre nom de dépôt : '/<depot>/'.
    base: '/',
    plugins: [react(), tailwindcss(), cspMeta(contentSecurityPolicy(api)), catalogJson],
    test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'] },
  };
});
