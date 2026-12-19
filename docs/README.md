# Documentation de theportfolio

Portfolio technique d'un étudiant en dernière année du cycle ingénieur, Software & DevSecOps (backend, PKI, Linux, Docker), basé à Dakar.

Ce dossier est la source de vérité du projet. Il remplace les documents de travail initiaux.

| Document | Question à laquelle il répond |
|---|---|
| [01-cdc.md](01-cdc.md) | Pourquoi ce site, pour qui, avec quelles exigences ? |
| [02-daf.md](02-daf.md) | Que peut faire le visiteur, section par section ? |
| [03-dat.md](03-dat.md) | Avec quelle architecture, quels types et quel déploiement ? |
| [04-wireframes.md](04-wireframes.md) | À quoi ressemblent les écrans ? |
| `05-contenu.md` (local, non publié) | Quels textes et quels projets afficher ? Que manque-t-il ? |
| [06-securite.md](06-securite.md) | Comment fonctionnent le coffre recruteur et la gestion des secrets ? |
| [07-plan-prompts.md](07-plan-prompts.md) | Dans quel ordre construire, avec quels prompts ? |
| [08-skills.md](08-skills.md) | Quels skills utiliser, et qu'a donné leur vérification ? |
| [09-tests-recette.md](09-tests-recette.md) | Comment vérifier le site, le coffre et les exigences E1–E8 ? |
| [10-deploiement.md](10-deploiement.md) | Comment déployer, contrôler, sauvegarder et revenir en arrière ? |
| [11-cicd.md](11-cicd.md) | Comment fonctionne le pipeline GitHub Actions et que reste-t-il à automatiser ? |
| [12-formats-donnees.md](12-formats-donnees.md) | Comment décrire un projet, un outil ou une compétence, et vérifier la cohérence ? |
| [adr/README.md](adr/README.md) | Pourquoi ces choix structurants d'architecture ont-ils été pris ? |
| [05-contenu.example.md](05-contenu.example.md) | Quel gabarit utiliser pour recréer `05-contenu.md` en local ? |

À la racine : [README.md](../README.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [CHANGELOG.md](../CHANGELOG.md), [CLAUDE.md](../CLAUDE.md).

## Décisions qui corrigent les documents d'origine

| Sujet | Version d'origine | Décision | Raison |
|---|---|---|---|
| Codes recruteurs | Un code par entreprise, un seul bloc chiffré | Une clé de données, protégée séparément pour chaque code | Un bloc chiffré par mot de passe n'accepte qu'un seul code |
| Lien magique | `?access=CODE` | `#access=CODE` | Le navigateur n'envoie pas le fragment `#` au serveur |
| Démo `cypki` | « En direct », « en action » | Simulation, signalée comme telle | Le site est statique et n'exécute pas l'outil |
| Badges de livrables | Affichés sur les projets | Affichés si le document existe et peut être montré | Un recruteur peut demander à le voir |
| En-têtes Nginx | Présentés avec le site | Valables pour la version Docker uniquement | GitHub Pages ne permet pas de configurer ses en-têtes |
| TypeScript | Version non précisée | Version 6 | Le serveur de langage installé ne fonctionne pas avec la version 7 |
| Framework | Astro, puis React | React et Vite | React est déjà connu, donc défendable en entretien |

## Règle de rédaction

Un fait inconnu s'écrit `À compléter`. On n'invente ni commande, ni chiffre, ni entretien.
