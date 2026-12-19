# 03. Dossier d'architecture technique

## Technologies

| Besoin | Choix | Raison |
|---|---|---|
| Interface | React 19, TypeScript 6 strict | React déjà maîtrisé ; TypeScript 6 compatible avec l'outillage installé |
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
├── .claude/                  # réglages et skills du projet
├── .github/workflows/deploy.yml
├── CLAUDE.md                 # règles de travail, à la racine pour être chargé
├── docs/
├── infra/                    # Dockerfile, docker-compose.yml, nginx.conf
├── scripts/                  # encrypt-vault.mjs, vault-core.mjs
├── src/
│   ├── components/
│   │   ├── layout/           # Navbar, Footer
│   │   ├── terminal/         # Terminal.tsx, commands.ts
│   │   ├── pipeline/         # EngineeringPipeline
│   │   ├── projects/         # ProjectGrid, ProjectModal, MermaidDiagram
│   │   ├── vault/            # UnlockModal, RecruiterVaultBanner
│   │   └── lab/              # RdWatchSection
│   ├── context/VaultContext.tsx
│   ├── data/                 # profile, projects, interviewRex, recruiterVault
│   ├── types/index.ts
│   ├── utils/cryptoVault.ts
│   ├── App.tsx
│   └── main.tsx
└── vite.config.ts
```

## Contrats de données

```typescript
export type ProjectCategory = 'pki-security' | 'sys-terminal' | 'ai-augmented' | 'foundations';
export type AiRole = 'manual' | 'ai-assisted';
export type Deliverable = 'cdc' | 'daf' | 'dat' | 'data-model' | 'sbom' | 'sca' | 'infra-tests';

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  isFlagship: boolean;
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

- Dépôt `<username>.github.io` : `base: '/'`. Autre nom : `base: '/<depot>/'`.
- Étapes : `npm ci`, audit des dépendances, lint, tests, build, publication de `dist/`. Un push ou une pull request est vérifié sans être publié ; la publication se lance à la main dans l'onglet Actions tant que le contenu est provisoire.
- Le build produit aussi `dist/sbom.json` (CycloneDX), lié dans le pied de page.
- Permissions du workflow : `contents: read`, `pages: write`, `id-token: write`.
- Dans GitHub, Settings > Pages > Source : GitHub Actions.

### Conteneur

- Build Node, puis image `nginx:alpine` avec utilisateur non-root et port 8080.
- Compose : système de fichiers en lecture seule, `cap_drop: ALL`, `no-new-privileges`.
- Nginx : `server_tokens off`, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `frame-ancestors 'none'`, `X-Frame-Options`. HSTS seulement derrière TLS.

Ces en-têtes ne s'appliquent pas à GitHub Pages. Là, une balise `<meta>` ajoutée au build par `vite.config.ts` porte la même CSP, sauf `frame-ancestors`. Mermaid injecte des styles, d'où `'unsafe-inline'` pour les styles seulement. Toute modification de la CSP se fait aux deux endroits.

## Référencement

Le contenu est rendu en JavaScript, que certains robots n'exécutent pas. Titre, description et Open Graph sont donc dans `index.html`. L'image de partage, l'URL canonique et le JSON-LD `Person` attendent l'adresse du site et le nom à afficher. Le pré-rendu HTML au build est à évaluer une fois le contenu stable.

## Tests

| Niveau | Cible |
|---|---|
| Unitaire | `commands.ts` ; `cryptoVault.ts` (bon code, mauvais code, données altérées) |
| Compatibilité | Un coffre produit par le script s'ouvre avec le code du navigateur |
| Navigateur | Terminal, filtres, modale, lien magique, largeur 360 px |
| Conteneur | Utilisateur non-root, en-têtes présents, analyse de l'image |
