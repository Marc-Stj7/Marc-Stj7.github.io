import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// GitHub Pages n'envoie pas nos en-têtes : la CSP passe par une balise meta.
// Même politique que infra/nginx.conf, sauf frame-ancestors, ignoré dans une balise meta.
const CSP = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";

const cspMeta: Plugin = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
};

export default defineConfig({
  // '/' convient au dépôt <username>.github.io. Autre nom de dépôt : '/<depot>/'.
  base: '/',
  plugins: [react(), tailwindcss(), cspMeta],
  test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'] },
});
