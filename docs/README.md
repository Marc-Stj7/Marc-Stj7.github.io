# Documentation de theportfolio

Portfolio technique d'un ingénieur Software & DevSecOps (backend, PKI, Linux, Docker), basé à Dakar.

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
