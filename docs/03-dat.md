# 03. Dossier d'architecture technique

Version 2.0 du 21/12/2026 : deux versions, un même catalogue. Décisions : [ADR-0006](adr/0006-modele-donnees-postgresql.md) à [ADR-0010](adr/0010-modele-pret-pour-l-anglais.md).

## Technologies

| Besoin | Choix | Raison |
|---|---|---|
| Interface | React 19, TypeScript 6 strict | React déjà maîtrisé ; TypeScript 6 compatible avec l'outillage installé |
| Runtime de build | Node.js `>=22` (CI et Docker : **Node 26**) | `engines` souple en local, version figée en CI et dans les conteneurs |
| Build | Vite | Produit des fichiers statiques et le catalogue JSON |
| Styles | Tailwind CSS | Pas de feuille de style à maintenir à part |
| Icônes | `lucide-react` | Import à l'unité |
| Diagrammes | `mermaid` | Diagrammes versionnés en texte ; chargé à la demande |
| Chiffrement | Web Crypto API | Native, aucune dépendance |
| API (version complète) | Fastify 5, TypeScript, `@fastify/cors`, `@fastify/rate-limit` | Léger, démarrage rapide après une mise en veille, validation par schéma JSON intégrée ([ADR-0008](adr/0008-fastify-pour-l-api.md)) |
| Base (version complète) | PostgreSQL 16, pilote `pg` | Contraintes riches (CHECK, clés étrangères), offre gratuite Neon ([ADR-0006](adr/0006-modele-donnees-postgresql.md)) |
| Production | GitHub Pages ; Render et Neon pour la version complète | Gratuits, sans carte bancaire ([ADR-0009](adr/0009-hebergement-render-neon.md)) |
| Vitrine infra | Docker, Nginx Alpine, Docker Compose | Montre le durcissement d'un conteneur |

## Deux versions

```mermaid
flowchart LR
  subgraph Statique["Version statique"]
    Data["src/data (Git)"] --> Build["vite build"]
    Build --> Dist["dist : site + data/catalog.v1.json"]
    Dist --> Pages["GitHub Pages"]
  end
  subgraph Complete["Version complète (en plus)"]
    Pages2["Même site, construit avec VITE_API_URL"] -->|"formulaires, statistiques"| API["API Fastify (Render)"]
    API --> DB[("PostgreSQL (Neon)")]
    Admin["Administrateur"] -->|"jeton Bearer"| API
  end
  Dist -.->|"npm run db:seed"| DB
  API -.->|"export JSON + SHA-256"| Admin
```

- **Version statique** : `VITE_API_URL` est absent. Le fournisseur de données statique sert tout ; aucun appel réseau, aucune dépendance à un serveur.
- **Version complète** : même code, construit avec `VITE_API_URL=https://<service>.onrender.com`. Le catalogue reste servi par le site lui-même (**statique d'abord**, [ADR-0007](adr/0007-deux-versions-un-catalogue.md)) ; l'API ne sert qu'au contact, aux demandes d'accès, aux statistiques et à l'administration. Une API endormie ne ralentit donc jamais la lecture.

## Couche d'accès aux données (frontend)

| Fichier | Rôle |
|---|---|
| `src/data/documentMetas.ts` | Liste explicite des documents publiés, sans chargeur (utilisable au build) |
| `src/services/catalog.ts` | `buildCatalogSnapshot(generatedAt)` construit le catalogue depuis `src/data` ; `parseCatalog(value)` contrôle un catalogue reçu |
| `src/services/dataProvider.ts` | Interface `DataProvider` ; `staticProvider` ; `createApiProvider({ baseUrl, timeoutMs, wakeTimeoutMs })` ; `dataProvider`, choisi selon `VITE_API_URL` |
| `src/utils/csp.ts` | `apiOrigin` (https obligatoire, `http://localhost` en développement) et `contentSecurityPolicy(api?)` |

```typescript
interface DataProvider {
  readonly mode: 'static' | 'full';
  catalog(): CatalogSnapshot;              // toujours local : aucune attente
  warmUp(): Promise<boolean>;              // GET /api/health, délai long (réveil)
  sendEvent(event: SiteEvent): Promise<void>;  // jamais d'erreur ; rien si DNT ou GPC
  sendContact(form: ContactForm): Promise<SendResult>;
  requestAccess(form: AccessRequestForm): Promise<SendResult>;
}
type SendResult = { ok: true } | { ok: false; reason: 'unavailable' | 'invalid' | 'rate-limited' | 'timeout' | 'network' | 'server' };
```

Chaque cause d'échec a son message (`sendFailureLabels`). Les appels partent sans cookie (`credentials: 'omit'`), avec un délai de 8 secondes, porté à 60 secondes pour le préchauffage et les formulaires (temps de réveil de Render).

## Contrat du catalogue

`CatalogSnapshot` version 1 : `version`, `generatedAt`, `profile`, `projects`, `tools`, `skills`, `documents`, `languages`, `interests`, `interviewRex`. Les types sont identiques côté site (`src/types/index.ts`) et côté API (`server/src/domain/catalog.ts`). Le format détaillé est dans [12-formats-donnees.md](12-formats-donnees.md).

| Producteur | Commande | Résultat |
|---|---|---|
| Site | `npm run build` (extension Vite `catalog-json`) | `dist/data/catalog.v1.json` |
| API | `POST /api/v1/admin/exports` ou `npm run export:static` | Même format, contenu publié seulement, empreinte SHA-256 |

| Consommateur | Contrôle |
|---|---|
| API | `validateSnapshot` : chaque champ, chaque énumération, et l'intégrité des références (outils, compétences, documents) |
| Site | `parseCatalog` : forme générale, projets uniques, aucun document privé ni orphelin |

### Circulation du contenu

Phase 2 : **Git reste la source de vérité**. Le build produit le catalogue, `npm run db:seed` l'importe en base. Les modifications faites par l'API servent de brouillon et de validation ; l'export (même format, empreinte) sert de sauvegarde et de point de comparaison. Le retour de la base vers `src/data` est manuel, relu, puis vérifié par `npm test`.

Phase 4 : le site lira `data/catalog.v1.json` au démarrage au lieu d'importer `src/data`, et l'export de l'API remplacera ce fichier sans rebuild.

## API (version complète)

Code dans `server/`. Architecture en couches :

```text
server/
├── db/migrations/001_schema_initial.sql   # MPD (13-modele-donnees.md)
├── scripts/                               # migrate, seed, export-static, purge, hash-token
├── src/
│   ├── domain/        # catalog.ts (contrat, validation), inbox.ts (statuts, transitions, rétention)
│   ├── repositories/  # ports.ts (interfaces), memory.ts, postgres.ts (SQL paramétré)
│   ├── routes/        # public.ts, admin.ts, schemas.ts (JSON Schema), context.ts
│   ├── security/      # digest.ts (SHA-256, empreinte IP salée, comparaison à temps constant)
│   ├── services/      # exportService.ts
│   ├── app.ts         # construction de l'application (testable sans réseau)
│   ├── config.ts      # variables d'environnement, validées au démarrage
│   └── server.ts      # point d'entrée, purge RG-24 périodique, arrêt propre
└── test/              # app, domain, postgres (base réelle si TEST_DATABASE_URL)
```

Les routes dépendent des interfaces de `ports.ts`, jamais du SQL : les mêmes tests tournent sur le stockage en mémoire et sur PostgreSQL.

### Routes publiques

| Méthode et chemin | Effet | Réponse |
|---|---|---|
| `GET /api/health` | Préchauffage et supervision | 200 `{ status: 'ok', storage }`, 503 si la base ne répond pas |
| `GET /api/v1/catalog` | Catalogue publié | 200, `Cache-Control: public, max-age=300` |
| `GET /api/v1/projects/:id` | Un projet publié | 200 ou 404 |
| `POST /api/v1/contact` | Message (RG-20, RG-22) | 202 toujours, même pour un robot ; 400 si invalide ; 429 au-delà de 5 par 10 min |
| `POST /api/v1/access-requests` | Demande de code (RG-22, RG-25) | Idem |
| `POST /api/v1/events` | Compteur anonyme (RG-28) | 204 ; 60 par minute |

### Routes d'administration

Préfixe `/api/v1/admin`, en-tête `Authorization: Bearer <jeton>` obligatoire (401 et `WWW-Authenticate` sinon), 60 requêtes par minute.

| Méthode et chemin | Effet | Journal |
|---|---|---|
| `GET /messages?status=` | Lister les messages | — |
| `PATCH /messages/:id` | Changer le statut (409 si la transition est interdite) | `contact.<statut>` |
| `GET /access-requests?status=` | Lister les demandes | — |
| `PATCH /access-requests/:id` | Changer le statut | `access.<statut>` |
| `GET /stats?from=&to=` | Compteurs (30 derniers jours par défaut) | — |
| `GET /projects/:id` | Lire un projet, publié ou non | — |
| `PUT /projects/:id` | Créer ou modifier, `published` vrai ou faux | `project.create`, `project.update` |
| `DELETE /projects/:id` | Supprimer | `project.delete` |
| `POST /exports` | Exporter le catalogue publié | `export.create` |
| `GET /audit?limit=` | Dernières actions | — |

### Configuration

| Variable | Rôle | Production |
|---|---|---|
| `DATABASE_URL` | PostgreSQL ; absent : stockage en mémoire | Obligatoire |
| `ALLOWED_ORIGINS` | Origines autorisées (CORS), https ou localhost | L'adresse du site |
| `IP_HASH_SALT` | Sel des empreintes IP | 32 caractères au moins |
| `TRUST_PROXY` | Nombre de proxys de confiance devant l'API, pour lire l'IP réelle | `1`, à vérifier ([15-hebergement-gratuit.md](15-hebergement-gratuit.md)) ; jamais `true`, contournable |
| `ADMIN_TOKEN_SHA256`, `CATALOG_SEED_FILE` | Mode mémoire seulement | — |

Les secrets (`DATABASE_URL`, `IP_HASH_SALT`) sont saisis dans le tableau de bord de Render, jamais dans Git. `.env.example` ne contient aucune valeur.

## Sécurité de l'API

| Menace | Contre-mesure |
|---|---|
| Injection SQL | Requêtes paramétrées uniquement (`$1`, `$2`…) |
| Champs inattendus, charge excessive | JSON Schema avec `additionalProperties: false` ; corps limité à 16 Ko |
| Spam, robots | Champ piège et durée de saisie (RG-22) ; limites de débit (RG-23) |
| Vol du jeton d'administration | Seule son empreinte est stockée ; expiration et révocation ; comparaison à temps constant ; en-tête `authorization` masqué dans les journaux |
| Vie privée | IP jamais stockée ; empreinte salée effacée après 30 jours ; statistiques sans identifiant |
| Appels depuis un autre site | CORS limité à `ALLOWED_ORIGINS` ; aucun cookie, donc pas de CSRF |
| Fuite par les en-têtes | `nosniff`, `no-referrer`, `X-Frame-Options: DENY`, CSP `default-src 'none'`, `Cache-Control: no-store` par défaut |
| Base distante interceptée | TLS avec vérification du certificat, sauf base locale ou réseau Docker privé déclaré (`sslmode=disable`) |
| Erreur de configuration | Configuration validée au démarrage : le serveur refuse de démarrer |

## Modèle de données

MCD, MLD et MPD : [13-modele-donnees.md](13-modele-donnees.md). Le MPD est appliqué par `npm run db:migrate` (`server/db/migrations/`). Il remplace l'[ADR-0005](adr/0005-absence-modele-donnees.md) : la version statique reste sans base, mais la version complète en a une.

## Contrats de données (site)

Les types complets sont dans `src/types/index.ts`. Ajouts de la version 2.0 :

```typescript
export type ProjectCategory = 'pki-security' | 'security-ops' | 'sys-terminal' | 'ai-augmented' | 'foundations';
export type ProjectStatus = 'design' | 'in-progress' | 'mvp' | 'done';
export type SkillDomain = 'backend' | 'security' | 'governance' | 'devops' | 'systems' | 'frontend' | 'method';
export type DocumentKind = 'cdc' | 'daf' | 'dat' | 'wireframes' | 'security' | 'tests' | 'data' | 'uml' | 'identity' | 'ux' | 'hosting';

export interface Project { /* … */ status?: ProjectStatus }   // absent tant que non confirmé
export interface EngineerProfile { /* … */ principle?: string } // « La sécurité se conçoit avant la première ligne de code. »
export type DocumentMeta = Omit<DocumentEntry, 'load'>;
export interface CatalogSnapshot { version: 1; generatedAt: string; profile: EngineerProfile; projects: Project[];
  tools: Tool[]; skills: Skill[]; documents: DocumentMeta[]; languages: SpokenLanguage[];
  interests: Interest[]; interviewRex: InterviewRex[] }
export type SiteEventType = 'page_view' | 'project_open' | 'document_open' | 'skill_filter';
export interface ContactForm { name: string; email: string; organization?: string; subject: string; message: string; website?: string; elapsedMs?: number }
export interface AccessRequestForm { name: string; email: string; organization: string; role?: string; message?: string; website?: string; elapsedMs?: number }
```

Le coffre recruteur (`EncryptedVaultPayload`, `RecruiterData`) est inchangé ([06-securite.md](06-securite.md)).

## Arborescence

```text
theportfolio/
├── .github/workflows/deploy.yml   # jobs build (site), server (API + PostgreSQL), deploy
├── docs/                          # spécifications, modèle de données, UML, adr/
├── infra/                         # Dockerfile, nginx.conf, nginx.full.conf, docker-compose(.full).yml
├── public/
├── scripts/                       # coffre recruteur
├── server/                        # API de la version complète (voir ci-dessus)
├── src/
│   ├── components/  context/  data/  types/  utils/
│   └── services/                  # catalog.ts, dataProvider.ts (+ tests)
├── index.html  package.json  tsconfig*.json  vite.config.ts
```

## CSP

| Version | `connect-src` |
|---|---|
| Statique | `'self'` |
| Complète | `'self'` et l'origine de `VITE_API_URL`, rien d'autre |
| Docker complète | `'self'` : Nginx relaie `/api/` vers l'API, même origine |

La balise `<meta>` est produite au build par `contentSecurityPolicy()` ; Nginx porte la même politique en en-tête, plus `frame-ancestors 'none'`. Toute modification se fait aux deux endroits ([ADR-0003](adr/0003-csp-meta-et-nginx.md)).

## Déploiement

### GitHub Pages (les deux versions)

- Dépôt `<username>.github.io` : `base: '/'`. Autre nom de dépôt : voir [10-deploiement.md](10-deploiement.md).
- Job `build` : `npm ci`, audit, lint, tests, build, tests navigateur, publication de `dist/` (manuelle tant que le contenu est provisoire).
- Version complète : définir la variable `VITE_API_URL` du build (variable de dépôt GitHub, pas un secret : c'est une adresse publique).

### API sur Render, base sur Neon (version complète)

- Job `server` : `npm ci`, audit, typage, tests avec un service PostgreSQL 16 jetable, build. Le déploiement de l'API n'est pas fait par GitHub Actions : Render construit `server/` à chaque push sur `main`.
- Render : service web gratuit, racine `server`, build `npm ci && npm run build`, démarrage `npm start`, contrôle de santé `/api/health`.
- Neon : projet gratuit, PostgreSQL 16, `DATABASE_URL` avec `sslmode=require`.
- Migrations et import : `npm run db:migrate`, puis `npm run db:seed -- ../dist/data/catalog.v1.json`, depuis un poste, avec `DATABASE_URL` dans `server/.env` (jamais commité).
- Purge des empreintes IP (RG-24) : automatique au démarrage de l'API puis toutes les 6 heures, car l'offre gratuite n'a pas de tâche planifiée ; `npm run db:purge` en secours.

Procédure pas à pas et limites des offres : [15-hebergement-gratuit.md](15-hebergement-gratuit.md).

### Conteneurs

- Version statique : `infra/docker-compose.yml`, image Nginx non-root, port 8080.
- Version complète : `infra/docker-compose.full.yml` : `web` (Nginx et relais `/api/`), `api` (Node, utilisateur `node`, système de fichiers en lecture seule), `db` (PostgreSQL sur un réseau interne sans accès extérieur). Secrets dans `infra/.env`, jamais commité. **Non testé dans l'environnement de rédaction (pas de Docker) : à vérifier avant usage.**
- Compose : `cap_drop: ALL`, `no-new-privileges`, limites de mémoire et de processus.

## Référencement

Le contenu est rendu en JavaScript, que certains robots n'exécutent pas. Titre, description et Open Graph sont donc dans `index.html`. L'URL canonique, l'image de partage (`public/partage.png`) et le JSON-LD `Person` y sont aussi, avec l'adresse `https://marc-stj7.github.io/`. Phase 4 : plan du site et flux RSS produits depuis le catalogue.

## Tests

| Niveau | Cible |
|---|---|
| Unitaire (site) | `commands.ts`, `projectUrl.ts`, `catalog.ts`, `dataProvider.ts`, `csp.ts`, intégrité de `src/data` |
| Compatibilité | Un coffre produit par `scripts/encrypt-vault.mjs` s'ouvre dans le navigateur |
| API | Routes, en-têtes, CORS, limites, transitions, export, purge (stockage en mémoire) |
| Intégration | Migrations, contraintes, aller-retour du catalogue et API complète sur PostgreSQL réel |
| Navigateur | Terminal, filtres, modale, lien magique, largeur 360 px ([09-tests-recette.md](09-tests-recette.md)) |
| Conteneur | Utilisateur non-root, en-têtes présents, analyse de l'image |
