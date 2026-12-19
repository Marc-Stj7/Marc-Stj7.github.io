# 12. Formats de description : projets, outils, compétences

Ce document dit comment décrire un contenu du site pour qu'il soit simple à modifier et que les erreurs se voient tout de suite. Les données vivent dans `src/data/`, leurs types dans `src/types/index.ts`, et `src/data/catalog.test.ts` vérifie leur cohérence (`npm test`).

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

1. Un fait non confirmé ne s'écrit pas : on laisse le champ optionnel absent (le site affiche « À compléter » ou masque le bloc).
2. Pas de niveau chiffré ni d'adjectif de maîtrise sans preuve.
3. Un identifiant est stable : minuscules, chiffres et tirets (`spring-boot`). On ne le renomme pas sans mettre à jour toutes ses références ; `npm test` signale celles qui manquent.
4. Un titre de projet est un nom précis, jamais « Projets Angular » (voir [CLAUDE.md](../CLAUDE.md)).

## Modèle : projet (`src/data/projects.ts`)

```ts
{
  id: 'nom-du-projet',               // stable, unique
  title: 'Nom précis du projet',
  subtitle: 'Ce qu’il fait, avec quoi, en une phrase',
  category: 'pki-security',          // pki-security | sys-terminal | ai-augmented | foundations
  isFlagship: false,                 // true : carte en tête de liste
  origin: 'academic',                // optionnel : academic | diploma | personal (seulement si confirmé)
  dates: { start: '2025-03', mvpEnd: '2025-06', end: '2025-09' }, // optionnel, AAAA-MM, chaque date seulement si confirmée
  semester: 'S5',                    // optionnel : seulement avec academic ou diploma, si confirmé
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
{ id: 'java-spring-boot', label: 'Backend Java et Spring Boot', domain: 'backend', projectIds: ['orchestrateur-pki'] }
```

`domain` : `backend`, `security`, `devops`, `systems`, `frontend`, `method`. `projectIds` ne peut pas être vide.

## Modèle : document consultable (`src/data/documents.ts`)

Un document Markdown de `docs/` devient lisible dans le site (bouton « Visualiser », sans téléchargement).

```ts
{ id: 'cdc', file: '01-cdc.md', kind: 'cdc', title: 'Cahier des charges',
  summary: 'Ce que le document contient, en une phrase.', projectId: 'theportfolio' }
```

`projectId` est obligatoire : un document appartient à un seul projet. Il faut aussi ajouter le fichier à la **liste explicite** `import.meta.glob([...])` du même fichier. Elle est volontairement sans motif `*.md` : un motif embarquerait `docs/05-contenu.md` (réponses d'entretien), et le test refuse ce fichier.  Il apparaît dans la rubrique Documents, sous son projet, et dans la fiche du projet. `kind` : `cdc`, `daf`, `dat`, `wireframes`, `security`, `tests`, `data`.

Le lecteur rend titres, listes, tableaux, code, citations et diagrammes Mermaid. Il ne suit que les liens `https://` et les liens vers les autres documents consultables ; tout le reste (chemins, `javascript:`) s'affiche comme du texte.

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

## Procédures courantes

| Je veux… | Je fais… |
|---|---|
| Ajouter un projet | Copier le modèle dans `projects.ts` ; déclarer d'abord dans `tools.ts` les outils nouveaux ; lancer `npm test`. |
| Ajouter un outil | Une ligne dans `tools.ts`, puis le citer dans `stack`. |
| Ajouter une compétence | Une ligne dans `skills.ts` avec les projets qui la prouvent. |
| Dater un projet | Ajouter `dates: { start, mvpEnd, end }` au format `AAAA-MM`, seulement celles qui sont confirmées. `mvpEnd` est la fin du MVP. Le test exige des dates valides, dans l'ordre. |
| Classer un projet (cadre, semestre) | Ajouter `origin` et `semester` à sa fiche. Le filtre « cadre » s'affiche dès le premier projet classé. |
| Rendre un document lisible | Ajouter son fichier à la liste `import.meta.glob` et une entrée dans `documents.ts` (voir ci-dessus). |
| Ajouter une langue | Une ligne dans `languages.ts`, avec le niveau seulement s'il est confirmé. |
| Renommer un outil affiché | Changer son `label` : toutes les fiches suivent. |
| Supprimer un projet | Le retirer de `projects.ts` ; retirer son id des `projectIds` de `skills.ts` (le test l'exige). |

## Ce qui reste à décrire

- Les décisions, extraits de code et livrables de chaque projet : à fournir (voir [05-contenu.example.md](05-contenu.example.md)).
- Les compétences actuelles ne reprennent que ce que les fiches établissent déjà. Les autres (sécurité des conteneurs, SBOM, SCA, tests d'infrastructure) attendent un projet qui les prouve et le nom des outils utilisés.
