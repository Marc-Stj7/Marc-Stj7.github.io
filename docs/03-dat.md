# 03. Dossier d'architecture technique

## Technologies

| Besoin | Choix | Raison |
|---|---|---|
| Interface | React 19, TypeScript 6 strict | React déjà maîtrisé ; TypeScript 6 compatible avec l'outillage installé |
| Runtime de build | Node.js `>=22` (CI et Docker : **Node 26**) | `engines` souple en local, version figée en CI/conteneur |
| Build | Vite | Produit des fichiers statiques |
| Styles | Tailwind CSS | Pas de feuille de style à maintenir à part |
| Icônes | `lucide-react` | Import à l'unité |
| Diagrammes | `mermaid` | Diagrammes versionnés en texte ; chargé à la demande |
| Chiffrement | Web Crypto API | Native, aucune dépendance |
| Production | GitHub Actions et GitHub Pages | Gratuit |
| Vitrine infra | Docker, Nginx Alpine | Montre le durcissement d'un conteneur |

## Vue d'ensemble

```mermaid
flowchart LR
  Dev[Poste local] -->|git push| Repo[Dépôt GitHub]
  Dev -->|encrypt-vault.mjs| Vault[recruiterVault.ts chiffré]
  Vault --> Repo
  Repo --> CI[GitHub Actions : lint, build]
  CI --> Pages[GitHub Pages]
  Pages --> Nav[Navigateur]
  Nav -->|code recruteur, en mémoire| Nav
  Repo -.->|option VPS| Docker[Image Nginx non-root]
```

## Arborescence

```text
portfolio/
├── .claude/                    # réglages et skills du projet
├── .github/workflows/deploy.yml
├── CHANGELOG.md
├── CLAUDE.md                   # règles de travail, à la racine pour être chargé
├── CONTRIBUTING.md
├── README.md
├── docs/                       # spécifications, recette, runbook, CI/CD, adr/
├── infra/                      # Dockerfile, Dockerfile.dockerignore, docker-compose.yml, nginx.conf
├── public/                     # favicon.svg, robots.txt, fonts/ (National Park, Red Hat Mono + OFL)
├── scripts/                    # encrypt-vault.mjs, vault-core.mjs, vault.test.mjs
├── src/
│   ├── components/
│   │   ├── documents/          # DocumentsSection.tsx, DocumentViewer.tsx, MarkdownView.tsx
│   │   ├── lab/                # RdWatchSection.tsx
│   │   ├── layout/             # Navbar.tsx, Footer.tsx
│   │   ├── pipeline/           # EngineeringPipeline.tsx
│   │   ├── profile/            # Hero.tsx, Manifesto.tsx
│   │   ├── projects/           # ProjectGrid.tsx, ProjectModal.tsx, MermaidDiagram.tsx
│   │   ├── skills/             # SkillsSection.tsx
│   │   ├── terminal/           # Terminal.tsx, commands.ts, commands.test.ts
│   │   ├── ui/                 # Dialog.tsx
│   │   └── vault/              # UnlockModal.tsx, RecruiterVaultBanner.tsx
│   ├── context/                # VaultContext.tsx, ViewContext.tsx (filtres, fiche et document dans l'URL)
│   ├── data/                   # documents, interviewRex, languages, lab, pipeline, profile, projects, recruiterVault, skills, tools
│   ├── types/index.ts
│   ├── utils/                  # cryptoVault.ts, markdown.ts, projectUrl.ts, scroll.ts (+ tests)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Modèle de données

**MCD / MLD / MPD : sans objet.** Le site est statique, sans base de données relationnelle. Les contrats TypeScript ci-dessous tiennent lieu de schéma (voir [ADR-0005](adr/0005-absence-modele-donnees.md)).

## Contrats de données

```typescript
export type ProjectCategory = 'pki-security' | 'sys-terminal' | 'ai-augmented' | 'foundations';
export type ProjectOrigin = 'academic' | 'diploma' | 'personal';
export type ToolKind = 'language' | 'framework' | 'database' | 'security' | 'infra' | 'ai' | 'concept';
export type SkillDomain = 'backend' | 'security' | 'devops' | 'systems' | 'frontend' | 'method';
export type AiRole = 'manual' | 'ai-assisted';
export type Deliverable = 'cdc' | 'daf' | 'dat' | 'data-model' | 'sbom' | 'sca' | 'infra-tests';

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  isFlagship: boolean;
  origin?: ProjectOrigin;      // absent tant que le cadre n'est pas confirmé
  semester?: string;           // ex. « S5 », seulement si confirmé
  aiRole?: AiRole;             // absent tant que non confirmé
  stack: string[];
  problem: string;
  decisions: { choice: string; reason: string }[];
  mermaidDiagram?: string;
  codeSnippet?: { language: string; filename: string; code: string };
  deliverables: Deliverable[]; // uniquement ceux qui existent
  securityNotes: string[];
  repoUrl?: string;            // absent si le dépôt n'est pas public
}

/** Un outil est déclaré une fois (tools.ts) ; Project.stack le cite par id. */
export interface Tool { id: string; label: string; kind: ToolKind; description?: string }

/** Une compétence exige au moins un projet qui la prouve. */
export interface Skill { id: string; label: string; domain: SkillDomain; projectIds: string[] }

// Détail et modèles à copier : 12-formats-donnees.md

export interface EngineerProfile {
  role: string;
  domains: string[];
  location: string;
  motto: string;
  aiApproach: string;
  openness: string;
  corePillars: string[];
  links: { label: string; url: string }[];
}

export interface InterviewRex {
  id: string;          // REX-01
  targetRole: string;  // anonymisé
  keyTopics: string[];
  selfAnalysis: string;
  actionTaken: string;
}

/** Valeurs binaires en Base64. Voir 06-securite.md. */
export interface EncryptedBlob { iv: string; ciphertext: string }
export interface WrappedKey extends EncryptedBlob { salt: string }

export interface EncryptedVaultPayload {
  version: 1;
  iterations: number;
  data: EncryptedBlob;   // données, chiffrées par la clé de données
  keys: WrappedKey[];    // clé de données, chiffrée une fois par code
}

export interface RecruiterData {
  phone: string;
  email: string;
  availability: string;
  links: { label: string; url: string }[];
}
```

## Déploiement

### GitHub Pages

- Dépôt `<username>.github.io` : `base: '/'`. **Attention** pour un autre nom de dépôt (`base: '/<depot>/'`) : [index.html](../index.html) (`/favicon.svg`), [src/index.css](../src/index.css) (`/fonts/...`) et [Footer.tsx](../src/components/layout/Footer.tsx) (`/sbom.json`) utilisent actuellement des chemins absolus depuis `/`, à adapter avant tout déploiement en sous-chemin (voir [10-deploiement.md](10-deploiement.md)).
- Étapes : `npm ci`, audit des dépendances, lint, tests, build, publication de `dist/`. Un push ou une pull request est vérifié sans être publié ; la publication se lance à la main dans l'onglet Actions tant que le contenu est provisoire (détails dans [11-cicd.md](11-cicd.md)).
- Machine : `ubuntu-24.04`, version précise plutôt que `ubuntu-latest`, pour qu'un changement d'image n'arrive pas sans décision. À migrer quand GitHub retirera cette version.
- Dependabot (`.github/dependabot.yml`) propose chaque semaine les mises à jour npm, GitHub Actions (empreintes épinglées) et images Docker. TypeScript reste en version 6.
- Le build produit aussi `dist/sbom.json` (CycloneDX), lié dans le pied de page.
- Permissions du workflow (principe du moindre privilège) : `contents: read` au niveau du workflow ; `pages: write` et `id-token: write` limités au job `deploy`.
- Dans GitHub, Settings > Pages > Source : GitHub Actions.

### Conteneur

- Build Node, puis image `nginx:alpine` avec utilisateur non-root et port 8080.
- Compose : système de fichiers en lecture seule, `cap_drop: ALL`, `no-new-privileges`.
- Nginx : `server_tokens off`, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`, `X-Frame-Options`. HSTS seulement derrière TLS.

Ces en-têtes ne s'appliquent pas à GitHub Pages. Là, une balise `<meta>` ajoutée au build par `vite.config.ts` porte la même CSP, sauf `frame-ancestors`. Mermaid injecte des styles, d'où `'unsafe-inline'` pour les styles seulement. Toute modification de la CSP se fait aux deux endroits (voir [ADR-0003](adr/0003-csp-meta-et-nginx.md)).

Procédure complète de mise en ligne, TLS/VPS, rollback et sauvegardes : [10-deploiement.md](10-deploiement.md).

## Référencement

Le contenu est rendu en JavaScript, que certains robots n'exécutent pas. Titre, description et Open Graph sont donc dans `index.html`. L'image de partage, l'URL canonique et le JSON-LD `Person` attendent l'adresse du site et le nom à afficher. Le pré-rendu HTML au build est à évaluer une fois le contenu stable.

## Tests

| Niveau | Cible |
|---|---|
| Unitaire | `commands.ts` ; `projectUrl.ts` et intégrité de `projects.ts` ; `cryptoVault.ts` et `vault-core.mjs` |
| Compatibilité | Un coffre produit par `scripts/encrypt-vault.mjs` s'ouvre dans le navigateur (`scripts/vault.test.mjs`) |
| Navigateur | Terminal, filtres, modale, lien magique, largeur 360 px (procédure : [09-tests-recette.md](09-tests-recette.md)) |
| Conteneur | Utilisateur non-root (`101:101`), en-têtes présents, analyse de l'image |
