# 11. Pipeline CI/CD et sécurité de la chaîne logicielle

Ce document décrit le workflow GitHub Actions actuel ([.github/workflows/deploy.yml](../.github/workflows/deploy.yml)), les réglages attendus côté dépôt GitHub et les contrôles restant à brancher pour atteindre la cible décrite dans [06-securite.md](06-securite.md).

## 1. Vue d'ensemble du pipeline actuel

```mermaid
flowchart LR
  Push["push (main)"] --> Build
  PR["pull_request"] --> Build
  Dispatch["workflow_dispatch (main)"] --> Build

  subgraph Build["Job : build (ubuntu-24.04, 10 min)"]
    direction TB
    CO["actions/checkout (SHA, persist-credentials: false)"]
    SN["actions/setup-node (Node 26, cache npm)"]
    CI["npm ci"]
    AUD["npm audit --audit-level=high"]
    LINT["npm run lint"]
    TEST["npm test"]
    BLD["npm run build (+ postbuild SBOM)"]
    E2E["node e2e/site.e2e.mjs (Chrome, 360 px, coffre)"]
    UPL["upload-pages-artifact (dist/) — seulement workflow_dispatch sur main"]
    CO --> SN --> CI --> AUD --> LINT --> TEST --> BLD --> E2E --> UPL
  end

  subgraph Server["Job : server (ubuntu-24.04, service PostgreSQL 16)"]
    direction TB
    SCI["npm ci (server/)"]
    SAUD["npm audit --audit-level=high"]
    STC["npm run typecheck"]
    STE["npm test (TEST_DATABASE_URL : base jetable)"]
    SBL["npm run build"]
    SCI --> SAUD --> STC --> STE --> SBL
  end

  subgraph Controles["Jobs : secrets et image"]
    direction TB
    GL["gitleaks : tout l'historique"]
    TV["Images du site et de l'API : construction, non-root, Trivy"]
  end

  Push --> Controles
  PR --> Controles
  Dispatch --> Controles
  Controles --> Deploy
  UPL --> Deploy["Job : deploy (github-pages, OIDC)"]
  SBL --> Deploy
```

Le job `deploy` attend `build`, `server`, `secrets` et `image`. L'API n'est pas déployée par GitHub Actions : Render construit `server/` lui-même. L'étape `npm run build` du job `build` reçoit la variable de dépôt `VITE_API_URL` : absente, le site reste en version statique.

## 2. Caractéristiques de sécurité déjà en place

| Mesure | Configuration dans `deploy.yml` |
|---|---|
| Moindre privilège des permissions | `permissions: contents: read` au niveau du workflow ; `pages: write` et `id-token: write` accordés **uniquement** au job `deploy`. |
| Épinglage des Actions GitHub | Toutes les actions (`checkout`, `setup-node`, `upload-pages-artifact`, `deploy-pages`) sont épinglées par empreinte de commit SHA complète (avec commentaire de version). |
| Pas de persistance de jeton Git | `persist-credentials: false` sur `actions/checkout`. |
| Concurrence maîtrisée | `group: ${{ github.workflow }}-${{ github.ref }}` évite deux exécutions parallèles sur la même référence. |
| Garde-fou de temps | `timeout-minutes: 10` sur chaque job. |
| Publication protégée | `upload-pages-artifact` et le job `deploy` ne s'exécutent que sur `workflow_dispatch` depuis `refs/heads/main`, via l'environnement `github-pages` (OIDC, sans secret statique). |
| Secrets applicatifs en CI | **Aucun secret requis** : le site est statique et le chiffrement du coffre se fait en local avant commit. |

## 3. Réglages attendus sur le dépôt GitHub

Relevé le 30/12/2026 :

- [x] **`main` protégée** (ruleset) : pull request obligatoire, contrôles `build`, `server`, `secrets`, `image-site` et `image-api` verts, ni force-push ni suppression. Aucune approbation exigée : l'auteur est seul et ne peut pas approuver ses propres pull requests.
- [x] **Pages** : publication par GitHub Actions ; environnement `github-pages` limité à `main`.
- [x] **Secrets** : détection et blocage à l'envoi activés.
- [x] **Dependabot** : alertes et correctifs de sécurité activés.
- [x] **CodeQL** : analyse par défaut activée (JavaScript, TypeScript, GitHub Actions).
- [x] **Signalement privé de vulnérabilités** activé ([SECURITY.md](../SECURITY.md)).
- [x] **Actions** : jeton en lecture seule par défaut.

## 4. Écarts entre le pipeline actuel et [06-securite.md](06-securite.md)

| Contrôle attendu | État actuel | Piste de mise en œuvre |
|---|---|---|
| Analyse des secrets avant commit | Non configuré dans le dépôt | Ajouter un hook pre-commit (ex. `gitleaks` via `.pre-commit-config.yaml` ou hook Git local). |
| Analyse et archivage du SBOM (`dist/sbom.json`) | Généré par `postbuild` et publié dans `dist/` | Option : publier `dist/sbom.json` en artefact CI et lancer un scan SCA complémentaire (OSV-Scanner / Grype / Trivy) sur ce SBOM. |
| Tests navigateur / E2E / accessibilité | E2E en place (`e2e/site.e2e.mjs` : titre, 360 px, masquage du code, refus d'un faux code). Accessibilité (axe), clavier, Mermaid et `#access=` non couverts en CI | Étendre `e2e/` avec axe-core (nouvelle dépendance, accord requis), le parcours clavier et le lien magique. |
| Mise à jour automatisée des dépendances et Actions | En place : `.github/dependabot.yml` (npm, github-actions, docker, chaque semaine) | Vérifier le suivi dans Insights > Dependency graph > Dependabot . |
| Épinglage des images Docker de base | Tags flottants (`node:26-alpine`, `nginx:stable-alpine`) | Épingler par digest `@sha256:...` dans [infra/Dockerfile](../infra/Dockerfile) et laisser Dependabot proposer les mises à jour. |

## 5. Procédure de mise à jour des Actions GitHub

Dependabot propose ces mises à jour chaque semaine (`.github/dependabot.yml`). Pour une mise à jour manuelle :

1. Vérifier les nouvelles releases des 4 actions utilisées (`actions/checkout`, `actions/setup-node`, `actions/upload-pages-artifact`, `actions/deploy-pages`).
2. Lire le changelog et récupérer le commit SHA complet de la version cible (jamais un simple tag mutable).
3. Mettre à jour le SHA et le commentaire de version dans [deploy.yml](../.github/workflows/deploy.yml).
4. Tester sur une pull request avant de fusionner dans `main`.
