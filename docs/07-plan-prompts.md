# 07. Plan et prompts

`docs/05-contenu.md` est un fichier local, non publié : il manque dans un clone du dépôt.

Chaque étape se termine par une vérification. On ne passe à la suivante que si elle réussit.

| Étape | Jour | Résultat |
|---|---|---|
| 1. Fondations | 1 | Projet compilé, types en place |
| 2. Profil et terminal | 1 | Accueil utilisable au clavier |
| 3. Pipeline et projets | 2 | Catalogue filtrable, fiches et diagrammes |
| 4. Coffre recruteur | 2 | Plusieurs codes ouvrent le même coffre |
| 5. Labo, infra et CI | 3 | Conteneur durci et workflow prêts |
| 6. Audit et publication | 3 | Site en ligne et vérifié |

## Prompt 1 : fondations

```text
Objectif : un projet React vide qui compile, avec les règles et les types du projet.
Contexte : lis docs/README.md, docs/01-cdc.md et docs/03-dat.md.
À faire : CLAUDE.md à la racine ; projet Vite, React 19, TypeScript 6 strict, Tailwind CSS, lucide-react, mermaid ; arborescence et src/types/index.ts selon le DAT ; .gitignore selon docs/06-securite.md.
Limites : conserve docs/ et .claude/. Aucune page pour l'instant.
Vérification : npm run build et npm run lint.
```

## Prompt 2 : profil et terminal

```text
Objectif : un visiteur comprend le profil et utilise le terminal.
Contexte : docs/02-daf.md (Navigation, Accueil, Terminal), docs/04-wireframes.md, docs/05-contenu.md. Utilise le skill frontend-design pour la palette et les polices.
À faire : profile.ts, Navbar, Footer, accueil, Terminal.tsx et commands.ts.
Limites : commands.ts sans React, pour le tester seul. Les sorties de cypki non fournies affichent « À compléter ». unlock vient à l'étape 4.
Vérification : tests de commands.ts ; essai au clavier et à 360 px.
```

## Prompt 3 : pipeline et projets

```text
Objectif : un responsable technique évalue un projet en ouvrant une fiche.
Contexte : docs/02-daf.md (Pipeline, Projets), docs/05-contenu.md (Projets).
À faire : EngineeringPipeline, projects.ts, ProjectGrid, ProjectModal, MermaidDiagram.
Limites : aucun livrable, lien ou extrait de code inventé. Mermaid chargé à l'ouverture d'un diagramme.
Vérification : filtres dans l'URL, modale au clavier, diagramme invalide qui affiche son code source.
```

## Prompt 4 : coffre recruteur

```text
Objectif : plusieurs codes différents ouvrent les mêmes données chiffrées.
Contexte : docs/06-securite.md en entier, EncryptedVaultPayload dans src/types/index.ts.
À faire : scripts/encrypt-vault.mjs, cryptoVault.ts, recruiterVault.ts, VaultContext, UnlockModal, RecruiterVaultBanner, commande unlock.
Limites : données de démonstration fictives. Aucun secret en argument, dans l'URL après lecture, dans la console ou dans le stockage du navigateur.
Vérification : tests avec deux codes valides, un code faux et un bloc altéré ; lien #access= dans le navigateur.
```

## Prompt 5 : labo, infrastructure et CI

```text
Objectif : le dépôt peut être publié sur GitHub Pages et lancé dans un conteneur durci.
Contexte : docs/02-daf.md (Labo), docs/03-dat.md (Déploiement).
À faire : interviewRex.ts, RdWatchSection, infra/, deploy.yml.
Limites : section REX masquée sans entretien réel. Actions épinglées par empreinte. Aucune publication sans accord.
Vérification : image construite, processus non-root, en-têtes présents, diagramme affiché avec la CSP active.
```

## Prompt 6 : audit et publication

```text
Objectif : corriger ce qui gênerait un recruteur ou exposerait une donnée.
Contexte : docs/01-cdc.md (Exigences), docs/06-securite.md (Contrôles).
À faire : audits avec web-design-guidelines, seo-audit, ai-seo, stop-slop et /security-review ; corrections ; liste des points ouverts.
Limites : demande l'accord avant de pousser ou de publier.
Vérification : chaque exigence E1 à E8, avec la preuve du résultat.
```
