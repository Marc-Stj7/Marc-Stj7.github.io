# 🏗️ Dossier d'Architecture Technique (DAT)

> **Version affichée dans ce portfolio :** seules les parties réalisées de Quizy sont présentées ici. Le document complet, avec ce qui est prévu, est dans le [dépôt public](https://github.com/Marc-Stj7/quizy-platform).

---

## 1. Objet du document

Le DAT décrit **comment** l'application est construite, testée, sécurisée et déployée. Il complète le [DAF](DAF.md) (**ce que** fait l'application) et le [cahier des charges](CAHIER-DES-CHARGES.md) (**pourquoi**).

---

## 2. Vue d'ensemble

### 2.1 Une application sans serveur

```
┌───────────────────────── Dépôt Git ─────────────────────────┐
│ public/banks/  taxonomy.json + <œuvre>.questions.json       │◀── écrits par Quizy (auteur)
│ src/domain/    règles métier pures   ┐ partagés             │     relus en Pull Request
│ src/formats/   lecture / écriture    ┘ web + CLI            │
│ src/…          application React     cli/  Quizy · qz (Node)  │
└───────────────┬─────────────────────────────┬───────────────┘
                │ npm run build               │ npm link / npm run qz
                ▼                             ▼
┌──────────── Navigateur ────────────┐  ┌──────── Terminal ────────┐
│ SPA React (GitHub Pages, HTTPS)    │  │ qz domain|course|work|…  │
│ fetch taxonomy.json, puis la       │  │ exam · simu-exam         │
│ banque de l'œuvre choisie          │  │ fichiers locaux (fs)     │
│ FileReader (import) · Blob (export)│  └──────────────────────────┘
│ localStorage : historique, scores, │
│ thème                              │
└────────────────────────────────────┘
```

Aucun fichier importé, aucun résultat et aucune donnée personnelle ne quitte l'appareil.

## 3. Stack technique

| Couche | Technologie | Version | Justification |
|--------|-------------|---------|---------------|
| Langage | JavaScript ES2022 (TypeScript en option) | — | Maîtrisé par l'auteur |
| Framework UI | React | 18.x | Composants, hooks, écosystème |
| Build | Vite | 7.x | ADR-01, ADR-10 |
| Routage | React Router (`HashRouter`) | 7.x | ADR-06 |
| État | Context API + `useReducer` | — | ADR-02 |
| Styles | Tailwind CSS + variables CSS, police Manrope locale | 4.x / 5.x | ADR-11 |
| Import / export | `FileReader`, `Blob`, `URL.createObjectURL`, CSV maison | — | ADR-07 |
| **CLI** | Node.js : `node:util` (`parseArgs`), `node:readline`, `node:fs/promises`, `node:crypto` | 24 LTS (22 min.) | ADR-13 : aucune dépendance |
| Tests | Vitest + React Testing Library | 4.x / 14.x | ADR-10 ; Vitest teste aussi la CLI |
| Qualité | ESLint (configuration « flat ») + Prettier | 9.x / 3.x | ESLint 8 n'est plus maintenu depuis le 05/10/2024 |
| CI/CD | GitHub Actions | — | |
| Hébergement | GitHub Pages | — | ADR-05 |
| Sécurité CI/CD | CodeQL, Semgrep CE, `npm audit`, Trivy, Gitleaks, OWASP ZAP, OpenSSF Scorecard, `npm sbom` (CycloneDX) | voir [mise en place](security/MISE-EN-PLACE-OUTILS.md) | ADR-25 à ADR-27 |
| Infrastructure | Docker Compose (référence), OpenTofu pour Azure : décrits, non déployés | Compose v2 / OpenTofu 1.8 | ADR-28 |

---

## 4. Architecture applicative

### 4.1 Contenu du dépôt

Ce que contient le dépôt :

- banques `javascript-bases`, `react-bases`, `html-css-bases`, `culture-bases` (les 120 questions de la v1, domaines `DEV` et `GEN`) et `ceh-312-50` ;
- `formats/` : `validation.js` (v2 + lecture v1), `questionsCsv.js` (lecture CSV v2 et v1, écriture v2), `revisionMarkdown.js` (fiche d'une banque), `csv.js` ;
- l'interface v1 (`pages/`, `components/`, `context/`, `hooks/`) et ses services `importService.js`, `exportService.js`, `csv.js` (format v1, à unifier avec `formats/`) ;
- `services/dataProvider.js` (§4.10), au-dessus de `bankService.js` ;
- `services/questionService.js` : catégories de l'accueil (une par cours) et questions de la catégorie choisie, converties au format du quiz ;
- la page **Examens** (`#/examens`) : `pages/ExamsPage.jsx`, `components/exams/`, `hooks/useExamSession.js`, `services/examService.js`.

**Règle d'or :** `src/domain/` et `src/formats/` n'importent **rien** du navigateur ni de Node. Une règle ESLint (`no-restricted-globals`, `no-restricted-imports`) l'impose : `window`, `document`, `localStorage`, `fetch`, `node:*` y sont interdits.

### 4.10 Fournisseur de données

`services/dataProvider.js` fournit `getTaxonomy()` et `getQuestions(workCode)`. L'historique et les meilleurs scores passent encore directement par `storageService`.

**Lecture à la demande (ADR-03) :**

| Moment | Fichiers lus |
|--------|--------------|
| Ouverture de l'accueil ou de la page Examens | `taxonomy.json` seulement (`question_count` donne les nombres affichés) |
| Choix d'une catégorie | Banques des œuvres de ce cours (`loadCategory`) |
| Lancement d'un examen blanc | Banques de ses `source_works` (`loadExamBanks`) |
| Lancement d'un entraînement libre | Banque de l'œuvre |

- Un fichier n'est lu qu'une fois par visite. Après une erreur, le cache est vidé : « Réessayer » relit aussi la taxonomie.
- Si plusieurs catégories sont choisies à la suite, seules les questions du dernier choix sont gardées (`BANK_RECEIVED` porte sa catégorie).
- La couverture d'un examen se calcule avec `coverageFromCounts`. Avec un sélecteur par mots-clés, le nombre affiché est un minimum (« au moins »).

---

## 5. Architecture de la CLI

### 5.1 Principe

- Nom : **Quizy** ; commandes `quizy`, `qz` (alias court) et `quiz-cli` (compatibilité avec le cahier des charges) (ADR-23).
- `cli/` réutilise `src/domain/` et `src/formats/` : **les mêmes règles** valident un fichier et tirent un examen blanc dans le web et dans le terminal.
- Le projet est en `"type": "module"` ; `package.json` déclare `"bin": { "quizy": "cli/bin/quizy.js", "qz": "cli/bin/quizy.js", "quiz-cli": "cli/bin/quizy.js" }`.
- Lancement : `npm run qz -- <commande>` dans le dépôt, ou `npm link` puis `qz <commande>`.

### 5.2 Espace de travail

- Par défaut `public/banks/` (le web lit directement ce que la CLI écrit). Modifiable par `--workspace` ou `QUIZY_WORKSPACE` (`QUIZ_WORKSPACE` accepté).
- Contenu : `taxonomy.json` + un fichier `<code-œuvre-en-minuscules>.questions.json` par œuvre.
- Écriture **atomique** : écriture dans un fichier temporaire du même dossier, puis `rename`, réessayé moins d'une seconde si Windows tient le fichier ouvert (antivirus, indexation). Un verrou (`.quizy.lock`) empêche deux écritures simultanées.
- `editTaxonomy()` (`cli/workspace.js`) est le seul chemin d'écriture : verrou, lecture, modification, validation, écriture. Les règles de structure sont dans `domain/structure.js` (pur) : branche à supprimer, fusion, vocabulaire hérité.
- **Sauvegarde avant perte** : si `losesData()` (`domain/loss.js`, pur) trouve une donnée retirée ou remplacée, `editTaxonomy()` copie d'abord la taxonomie et les banques avec `saveBackup()` (`cli/backup.js`). Si la copie échoue, rien n'est écrit. Le contrôle est dans le seul chemin d'écriture : une nouvelle commande est protégée sans rien ajouter. Les 30 dernières copies restent dans `~/.quizy/sauvegardes/`, hors de `public/`, qui est publié. `qz backup restore` les remet en place.
- Cette validation accepte un examen en construction, dont le blueprint est vide ou ne fait pas 100 % : il est enregistré mais inutilisable (UC-31, code 5). `qz validate` reste strict, ce qui bloque sa publication en CI, et la page Examens ne le propose pas (`examService`).
- Les fichiers sont formatés de façon stable (clés ordonnées, 2 espaces) pour des diffs Git lisibles.

### 5.3 Session en terminal (`qz simu-exam run`)

### 5.4 Codes de sortie

| Code | Signification |
|------|---------------|
| 0 | Succès |
| 1 | Erreur d'utilisation (option manquante ou inconnue) |
| 2 | Données invalides (validation, RG-23) |
| 3 | Référence inconnue (RG-31 : domaine, cours, œuvre, section) |
| 4 | Erreur d'entrée / sortie (fichier, verrou) |
| 5 | Examen inutilisable (blueprint ≠ 100 %, aucune question disponible) |
| 130 | Interrompu (Ctrl+C) |

Référence complète : [CLI.md](CLI.md).

---

## 7. Environnements

| Environnement | Déclencheur | URL | Usage |
|---------------|-------------|-----|-------|
| Intégration | Push sur `develop` | Artefact `dist` de la CI | Vérification du build |
| Production (autonome) | Tag `v*.*.*` sur `main` | `https://marc-stj7.github.io/quizy-platform/` | Version livrée |

---

## 8. Pipeline CI/CD

Détail complet, lecture des rapports et durcissement : [GUIDE-CICD-SECURITE.md](security/GUIDE-CICD-SECURITE.md). Fichiers : [`.github/workflows/`](../.github/workflows/).

```
 Pull Request / push
   ├─ qualité   : lint · test (web) · test-cli (Linux, Windows ; macOS après fusion et vers main) · banks (qz validate --all)
   ├─ SAST      : CodeQL (codeql.yml) · Semgrep CE
   ├─ SCA       : npm audit · Trivy (dépendances + licences)
   ├─ secrets   : Gitleaks (historique complet)
   └─ IaC       : Trivy config (Dockerfile, Compose, OpenTofu) · tofu validate
                         │ tout est vert
                         ▼
                   build + SBOM CycloneDX
                         │
                   image : web.Dockerfile + Trivy image + SBOM de l'image
                         │
                   DAST : OWASP ZAP baseline sur l'image web (nginx + SPA, en-têtes réels)
                         │ tag v*.*.*
                         ▼
                   deploy GitHub Pages + SBOM attachés à la release
 Chaque semaine : CodeQL, Trivy sur main, ZAP sur la production, OpenSSF Scorecard
```

| Job | Outil | Bloquant si |
|-----|-------|-------------|
| `lint`, `test`, `test-cli`, `banks` | ESLint, Vitest, Quizy | Une erreur, couverture < 70 % (≥ 90 % sur `domain/` et `formats/`) |
| `sast` | Semgrep CE (+ CodeQL dans `codeql.yml`) | Un résultat de niveau `error` |
| `sca` | `npm audit`, Trivy fs | Vulnérabilité haute ou critique **corrigeable** ; licence interdite |
| `secrets` | Gitleaks | Un secret |
| `iac` | Trivy config, `tofu validate` | Mauvaise configuration haute ou critique ; fichier OpenTofu invalide |
| `build` | Vite, `npm sbom` | Échec du build ; JS initial > 250 Ko gzip |
| `dast` | OWASP ZAP baseline | Une règle classée `FAIL` dans `.zap/rules.tsv` |
| `image` | Trivy image | Vulnérabilité haute ou critique corrigeable dans l'image |
| `deploy` | GitHub Pages | — |

## 10. Conventions de code

- Composants en **PascalCase**, hooks préfixés par `use`, commandes CLI en minuscules (`commands/keywords.js`).
- Aucune logique métier dans les composants ni dans les commandes CLI : elle vit dans `domain/`, `formats/` ou le reducer.
- Couleurs par jetons uniquement (`bg-surface`, `text-ink`, `text-ok`, `text-bad`, `text-unsure`) ; pas de variante `dark:`.
- Tests en miroir : `tests/domain/scoring.test.js`, `tests/cli/import.test.js`.
- Textes de l'interface en français ; contenu des questions en EN / FR selon le fichier.

---

## 11. Décisions d'architecture (ADR)

| N° | Décision | Statut | Raison |
|----|----------|--------|--------|
| ADR-01 à ADR-11 | Voir DAT 1.3 (Vite, Context + reducer, JSON statique, `localStorage`, GitHub Pages, `HashRouter`, CSV maison, domaine pur, `now` en paramètre, versions après audit, Tailwind) | Acceptées | — |
| ADR-03 *(révisée)* | Questions en JSON statique, **une banque par œuvre** dans `public/banks/`, chargée à la demande | Proposée | La banque unique v1 grossirait avec chaque œuvre ; le chargement à la demande garde un démarrage rapide |
| ADR-12 | `src/domain/` et `src/formats/` **partagés** entre le web et la CLI, sans dépendance au navigateur ni à Node | Proposée | Une seule implémentation des règles ; la CLI et le web ne peuvent pas diverger |
| ADR-13 | CLI **sans dépendance** (`parseArgs`, `readline`) plutôt que Commander / Inquirer | Proposée | Surface d'attaque minimale ; besoins couverts par Node 20 |
| ADR-14 | Banques en **fichiers JSON versionnés dans Git** en phases 1-2, plutôt que SQLite | Proposée (D2) | Le web les lit sans conversion ; chaque modification passe en PR et se relit ; pas de base à installer |
| ADR-16 | Index de réponse **dans l'ordre d'origine**, ordre affiché stocké à part (`displayed_order`) | Proposée | Un résultat reste interprétable quel que soit le mélange ; recalcul fiable |
| ADR-17 | **Validation en deux temps** | Proposée (D1) | Rend « Je n'en savais rien » fiable en correction immédiate (CDC §10) |
| ADR-23 | CLI nommée **Quizy**, alias `qz` et `quiz-cli` | Acceptée (D8) | Nom de produit court ; `qz` pour l'usage quotidien ; `quiz-cli` garde la syntaxe du cahier des charges |
| ADR-25 | **Trivy** comme scanner unique pour les dépendances, les licences, les images et l'IaC | Acceptée | Un seul outil à apprendre, rapports SARIF, lit `package-lock.json` et les SBOM ; alternatives : OSV-Scanner, Grype, Checkov |
| ADR-26 | SAST : **CodeQL** (analyse de flux) + **Semgrep CE** (règles maison lisibles) | Acceptée | Complémentaires ; tous deux gratuits en dépôt public |
| ADR-27 | SBOM au format **CycloneDX**, généré par `npm sbom` (et Trivy pour les images) | Acceptée | Format OWASP orienté sécurité, intégré à npm ≥ 9.5, sans dépendance |
| ADR-29 | **Node.js 24 LTS** (22 minimum) au lieu de Node 20 | Acceptée | Node 20 est en fin de vie depuis le 30/04/2026 : plus de correctifs de sécurité. Node 24 est maintenu jusqu'en avril 2028 ; Vitest 4, Vite 7 et Fastify 5 le prennent en charge. La CI teste 22 et 24. |
| ADR-30 | **ESLint 9** (configuration `eslint.config.js`) au lieu d'ESLint 8 ; la pureté de `domain/` et `formats/` est imposée par `no-restricted-globals` et `no-restricted-imports` | Acceptée | ESLint 8 est en fin de vie ; la règle d'or du §4.1 devient un contrôle automatique |
| ADR-32 | **jsdom 27** pour l'environnement des tests, au lieu de jsdom 26 | Proposée | jsdom 26 dépend de `parse5` 7, touché par une faille haute (GHSA-wp8c-jm64-5g84, déni de service) corrigée seulement en `parse5` 8.1.1 ; jsdom 27.4 est la plus petite version majeure qui l'apporte. Ruptures lues : Node 20.19, 22.12 ou 24 au minimum (la CI utilise des versions plus récentes), nouveau moteur de sélecteurs CSS, `click()` envoie un `PointerEvent`. Outil de développement seulement : ni le site ni la CLI ne changent, et les tests passent sans modification. |
