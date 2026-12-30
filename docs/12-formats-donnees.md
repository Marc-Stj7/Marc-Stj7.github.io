# 12. Formats de description : projets, outils, compétences

Ce document dit comment décrire un contenu du site pour qu'il soit simple à modifier et que les erreurs se voient tout de suite. Les données vivent dans `src/data/`, leurs types dans `src/types/index.ts`, et `src/data/catalog.test.ts` et `src/services/catalog.test.ts` vérifient leur cohérence (`npm test`).

Les deux versions du site partagent ces formats : la version statique les lit dans `src/data/`, la version complète les stocke en base ([13-modele-donnees.md](13-modele-donnees.md)). Le catalogue JSON qui les réunit est décrit à la fin.

## Les trois structures et leurs liens

```mermaid
flowchart LR
  Tool["Tool (tools.ts) : un outil, déclaré une fois"]
  Project["Project (projects.ts) : une fiche"]
  Skill["Skill (skills.ts) : une compétence"]
  Project -->|"stack : ids d'outils"| Tool
  Skill -->|"projectIds : preuves"| Project
```

- Un **outil** est déclaré une seule fois ; les projets le citent par son `id`.
- Une **compétence** n'existe que si au moins un projet la prouve.
- La fiche d'un projet affiche ses technologies (via les outils) et ses « Compétences démontrées » (via les compétences).

## Règles communes

1. Un fait non confirmé ne s'écrit pas : on laisse le champ optionnel absent (le site masque le champ ou le bloc).
2. Pas de niveau chiffré ni d'adjectif de maîtrise sans preuve.
3. Un identifiant est stable : minuscules, chiffres et tirets (`spring-boot`). On ne le renomme pas sans mettre à jour toutes ses références ; `npm test` signale celles qui manquent.
4. Un titre de projet est un nom précis, jamais « Projets Angular ».

## Modèle : projet (`src/data/projects.ts`)

```ts
{
  id: 'nom-du-projet',               // stable, unique
  title: 'Nom précis du projet',
  subtitle: 'Ce qu’il fait, avec quoi, en une phrase',
  category: 'pki-security',          // pki-security | security-ops | sys-terminal | ai-augmented | foundations
  isFlagship: false,                 // true : carte en tête de liste
  origin: 'academic',                // optionnel : academic | diploma | personal (seulement si confirmé)
  dates: { start: '2025-03', mvpEnd: '2025-06', end: '2025-09' }, // optionnel, AAAA-MM, chaque date seulement si confirmée
  semester: 'S5',                    // optionnel : seulement avec academic ou diploma, si confirmé
  status: 'mvp',                     // optionnel : design | in-progress | mvp | done (seulement si confirmé)
  aiRole: 'manual',                  // optionnel : manual | ai-assisted (seulement si confirmé)
  stack: ['java', 'mysql'],          // ids déclarés dans tools.ts
  problem: 'Le besoin résolu, en une ou deux phrases.',
  decisions: [{ choice: 'Choix technique', reason: 'Pourquoi' }],   // [] si inconnu
  mermaidDiagram: 'flowchart LR ...',                                // optionnel
  codeSnippet: { language: 'java', filename: 'X.java', code: '...' }, // optionnel, 15 à 20 lignes
  deliverables: ['cdc', 'dat'],      // uniquement ceux qui existent et se montrent
  securityNotes: [],                 // uniquement des faits vérifiés
  repoUrl: 'https://github.com/...', // optionnel : absent si le dépôt n'est pas public
}
```

## Modèle : outil (`src/data/tools.ts`)

```ts
{ id: 'spring-boot', label: 'Spring Boot', kind: 'framework', description: 'Optionnel, une phrase confirmée.' }
```

`kind` : `language`, `framework`, `database`, `security`, `infra`, `ai`, `concept`. Un outil déclaré mais cité par aucun projet fait échouer le test : on le retire ou on le rattache.

## Modèle : compétence (`src/data/skills.ts`)

```ts
{ id: 'java-spring-boot', label: 'Backend Java et Spring Boot', domain: 'backend', projectIds: ['smartmaterio'] }
```

`domain` : `backend`, `security`, `governance`, `devops`, `systems`, `frontend`, `method`. `projectIds` ne peut pas être vide.

## Modèle : document consultable (`src/data/documentMetas.ts`)

Un document Markdown de `docs/` devient lisible dans le site (bouton « Visualiser », sans téléchargement).

```ts
{ id: 'cdc', file: '01-cdc.md', kind: 'cdc', title: 'Cahier des charges',
  summary: 'Ce que le document contient, en une phrase.', projectId: 'theportfolio' }
```

`projectId` est obligatoire : un document appartient à un seul projet. Il faut aussi ajouter le fichier à la **liste explicite** `import.meta.glob([...])` de `src/data/documents.ts`. Elle est volontairement sans motif `*.md` : un motif embarquerait `docs/05-contenu.md` (réponses d'entretien), et le test refuse ce fichier. Un test vérifie que les deux listes sont identiques. Le document apparaît dans la rubrique Documents, sous son projet, et dans la fiche du projet. `kind` : `cdc`, `daf`, `dat`, `wireframes`, `security`, `tests`, `data`, `uml`, `identity`, `ux`, `hosting`.

Le lecteur rend titres, listes, tableaux, code, citations et diagrammes Mermaid. Il ne suit que les liens `https://` et les liens vers les autres documents consultables ; tout le reste (chemins, `javascript:`) s'affiche comme du texte.

Documents d'un autre projet : les copier dans `docs/projets/<projet>/`, seulement si son dépôt est public, après relecture. Ceux de Quizy viennent de `Marc-Stj7/quizy-platform`, commit `14a9fcc` du 27/12/2026, **sans ce qui n'est pas encore réalisé** (exigences prévues, plateforme, préférences) ; une note en tête le dit et renvoie au dépôt. Son DAF et son guide, qui décrivent surtout la version visée, ne sont pas repris. Celui de cypki vient de `img/cypki/portfolio-cypki.md`, sans son annexe privée, ni les témoignages vides, ni les passages à compléter.

Pour un projet sans document lisible, la rubrique affiche une raison. Elle se déclare sur la fiche du projet, **seulement si elle est confirmée** :

```ts
documentsAbsence: 'private-repo',   // private-repo | confidential | not-written ; absent : « Aucun document n'a encore été ajouté »
```

Les livrables déjà listés dans `deliverables` s'affichent à la suite de la raison (« Livrables existants : CDC, DAF… »).

## Modèle : centre d'intérêt (`src/data/interests.ts`)

```ts
{ id: 'veille', label: 'Lecture et veille technologique' }
```

## Modèle : langue (`src/data/languages.ts`)

```ts
{ id: 'fr', label: 'Français', level: 'optionnel : seulement si confirmé' }
```

## Retour d'expérience d'un projet (`src/data/retrospectives.ts`)

Bloc « Retour d'expérience » d'une fiche : ce que le projet m'a appris, les erreurs trouvées ensuite avec leur correctif, la suite prévue. Hors du catalogue `catalog.v1.json`, comme les captures. Uniquement des constats confirmés ; ne jamais décrire ainsi la faille d'un service en ligne.

## Captures d'écran (`src/data/screenshots.json`)

Les captures illustrent une fiche projet (bloc « Captures »). Elles sont **hors du catalogue** `catalog.v1.json` : la version statique et la version complète les lisent de la même façon, et l'API n'en sait rien.

**Où** : le fichier va dans `public/captures/<id-du-projet>/<nom>.<ext>` et se déclare dans `src/data/screenshots.json` :

```json
{ "projectId": "cypki", "file": "terminal-aide.png", "alt": "Ce que l'image montre.", "caption": "Ce qu'elle prouve.", "width": 1280, "height": 720, "reviewed": true }
```

**Règles** (définies dans `scripts/captures-core.mjs`, contrôlées par `npm run captures:check`, par `npm test` et par la CI) :

| Règle | Valeur | Pourquoi |
|---|---|---|
| Formats | PNG, WebP, JPEG. Refusés : SVG, GIF, BMP, PDF, autres | Un SVG peut embarquer un script ; un GIF est lourd et animé |
| Type réel | Lu dans les octets du fichier, pas dans l'extension | Un GIF renommé en `.png` est refusé |
| Poids | 500 Ko par fichier, 2 Mo par projet | Page rapide, y compris sur mobile |
| Nombre | 6 captures par projet au plus | Une fiche reste lisible |
| Largeur / hauteur | 960 à 2 560 px / 540 à 1 600 px | Lisible en grand, pas démesurée |
| Proportions | de 1,2:1 à 2,4:1 | Évite les bandeaux et les carrés |
| Dimensions déclarées | `width` et `height` égales à celles du fichier | Réserve la place : pas de saut de mise en page |
| Nom | minuscules, chiffres, tirets (`tableau-de-bord.png`) | Adresses sûres et lisibles |
| Texte alternatif `alt` | 20 à 200 caractères : ce que l'image **montre** | Accessibilité (lecteurs d'écran) |
| Légende `caption` | 10 à 160 caractères : ce que l'image **prouve**, différente de `alt` | Sens pour le recruteur |
| EXIF | Interdit (date, appareil, position) | Vie privée |
| `reviewed: true` | Obligatoire pour une vraie capture | Relue : aucune clé, jeton, mot de passe, IP ni e-mail réels |
| Fichier orphelin | Interdit : tout fichier de `public/captures/` est déclaré | Pas de fichier publié par oubli |

**Images de test** : `"placeholder": true` (sans `reviewed`). Elles s'affichent avec l'étiquette « Image de test » et ne donnent qu'un avertissement. **Avant la mise en ligne**, lancer `npm run captures:check -- --strict` : toute image de test devient une erreur, donc il faut les remplacer par de vraies captures relues.

**Conseils de capture** : capturer à 1 280 × 720 (ou 1 600 × 900), au format WebP si possible (`cwebp -q 80`), sur un compte de démonstration ; masquer les noms d'hôte, adresses IP, e-mails et jetons ; ne jamais capturer un fichier `.env`, un coffre ou la console d'un compte réel. `cypki` étant un dépôt privé, ne montrer que ce qui peut l'être.

## Procédures courantes

| Je veux… | Je fais… |
|---|---|
| Ajouter un projet | Copier le modèle dans `projects.ts` ; déclarer d'abord dans `tools.ts` les outils nouveaux ; lancer `npm test`. |
| Ajouter un outil | Une ligne dans `tools.ts`, puis le citer dans `stack`. |
| Ajouter une compétence | Une ligne dans `skills.ts` avec les projets qui la prouvent. |
| Dater un projet | Ajouter `dates: { start, mvpEnd, end }` au format `AAAA-MM`, seulement celles qui sont confirmées. `mvpEnd` est la fin du MVP. Le test exige des dates valides, dans l'ordre. |
| Classer un projet (cadre, semestre) | Ajouter `origin` et `semester` à sa fiche. Le filtre « cadre » s'affiche dès le premier projet classé. |
| Rendre un document lisible | Ajouter une entrée dans `documentMetas.ts` et son fichier à la liste `import.meta.glob` de `documents.ts` (voir ci-dessus). |
| Indiquer l'avancement | Ajouter `status` à la fiche, seulement s'il est confirmé : `design` (En conception), `in-progress` (En cours), `mvp` (MVP terminé), `done` (Terminé). |
| Ajouter une capture d'écran | Déposer le fichier dans `public/captures/<projet>/`, ajouter son entrée à `screenshots.json` (`alt`, `caption`, dimensions, `reviewed: true`), puis `npm run captures:check`. |
| Ajouter une langue | Une ligne dans `languages.ts`, avec le niveau seulement s'il est confirmé. |
| Renommer un outil affiché | Changer son `label` : toutes les fiches suivent. |
| Supprimer un projet | Le retirer de `projects.ts` ; retirer son id des `projectIds` de `skills.ts` (le test l'exige). |

## Contrat du catalogue (`catalog.v1.json`)

Le catalogue réunit tout le contenu public dans un seul fichier JSON. C'est le contrat entre les deux versions ([ADR-0007](adr/0007-deux-versions-un-catalogue.md)).

```json
{
  "version": 1,
  "generatedAt": "2026-12-21T10:00:00.000Z",
  "profile": { "name": "…", "role": "…", "motto": "…", "principle": "…", "domains": [], "links": [] },
  "projects": [ { "id": "cypki", "title": "cypki", "category": "pki-security", "status": "mvp", "stack": ["java"] } ],
  "tools": [ { "id": "java", "label": "Java", "kind": "language" } ],
  "skills": [ { "id": "pki-x509", "label": "…", "domain": "security", "projectIds": ["cypki"] } ],
  "documents": [ { "id": "cdc", "file": "01-cdc.md", "kind": "cdc", "title": "…", "summary": "…", "projectId": "theportfolio" } ],
  "languages": [ { "id": "fr", "label": "Français" } ],
  "interests": [ { "id": "veille", "label": "…" } ],
  "interviewRex": []
}
```

Les objets sont abrégés ici ; chaque élément suit les modèles ci-dessus.

| Règle | Contrôle |
|---|---|
| `version` vaut 1 ; un changement incompatible crée `catalog.v2.json` | `parseCatalog`, `validateSnapshot` |
| `generatedAt` est une date ISO 8601 | Idem |
| Identifiants uniques, au format des identifiants stables | `validateSnapshot` |
| Chaque outil de `stack`, chaque projet de `projectIds` et de `projectId` existe | `validateSnapshot` |
| Aucun document `05-contenu` | `parseCatalog`, `validateSnapshot`, contrainte SQL |
| Seuls les projets publiés sont exportés par l'API, avec leurs compétences, documents et outils | `restrictToProjects` |

| Commande | Effet |
|---|---|
| `npm run build` | Écrit `dist/data/catalog.v1.json` depuis `src/data` |
| `cd server && npm run db:seed -- ../dist/data/catalog.v1.json` | Valide puis importe le catalogue en base (remplace le contenu) |
| `cd server && npm run export:static -- export.json` | Écrit le catalogue publié de la base, et affiche son empreinte SHA-256 |

## Ce qui reste à décrire

- Les décisions, extraits de code et livrables de chaque projet : à fournir (voir [05-contenu.example.md](05-contenu.example.md)).
- Les compétences actuelles ne reprennent que ce que les fiches établissent déjà. Les autres (sécurité des conteneurs, SBOM, SCA, tests d'infrastructure) attendent un projet qui les prouve et le nom des outils utilisés.
- Les traductions anglaises : le modèle de données les accepte (table `projet_traduction`) ; le format côté site sera défini avec l'interface anglaise ([ADR-0010](adr/0010-modele-pret-pour-l-anglais.md)).
