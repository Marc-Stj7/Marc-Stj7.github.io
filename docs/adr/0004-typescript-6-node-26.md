# ADR-0004 — TypeScript 6 strict et Node 26 en CI/Docker

- **Statut :** Acceptée
- **Contexte :** L'environnement d'édition repose sur `typescript-lsp`, qui ne prend pas en charge TypeScript 7 ([CLAUDE.md](../../CLAUDE.md)). En parallèle, [package.json](../../package.json) déclare `"engines": { "node": ">=22" }`, tandis que la CI ([deploy.yml](../../.github/workflows/deploy.yml)) et le conteneur ([infra/Dockerfile](../../infra/Dockerfile)) utilisent Node 26.
- **Décision :**
  - Rester sur TypeScript `^6.0.3` en mode strict (`tsc -b`).
  - Utiliser Node 26 pour les builds reproductibles en CI et dans l'image Docker de build.
- **Alternatives écartées :**
  - *TypeScript 7* : casse la prise en charge LSP actuelle.
- **Conséquences :**
  - `engines` (`>=22`) autorise un poste de dev plus ancien, mais la référence de build reste Node 26. Un fichier `.nvmrc` / `.node-version` est recommandé pour éviter toute dérive locale (voir [11-cicd.md](../11-cicd.md)).
