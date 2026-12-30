# 01. Cahier des charges

Version 2.0 du 21/12/2026. Elle ajoute la **version complète** (API Fastify et PostgreSQL) à la **version statique** d'origine, sans rien lui retirer.

## Objectif

Permettre à un recruteur de comprendre le profil en quelques secondes, et à un responsable technique d'en vérifier le sérieux en quelques minutes.

Objectif du moment : une **opportunité professionnelle (stage, emploi ou mission freelance)**, auprès de la BCEAO, des banques, des fintechs et des ESN.

## Positionnement

- **Titre :** Étudiant en Software et DevSecOps Engineering, dernière année du cycle ingénieur. Jamais « ingénieur » avant l'obtention du diplôme.
- **Lieu :** Dakar, Sénégal. Présentiel ou à distance.
- **Domaines :** backend Java et Spring Boot, PKI et X.509, sécurité opérationnelle (SOC, pentest en laboratoire), gouvernance et risques (threat modeling, ISO 27005 et 27001, étudiées en BTS), Linux, Docker, DevSecOps.
- **Devise :** « Apprendre, désapprendre et réapprendre en continu. »
- **Principe de travail :** « La sécurité se conçoit avant la première ligne de code. »
- **Usage de l'IA :** déclaré ouvertement, cadré par une spécification avant et une revue de sécurité après. Chaque projet indique le rôle de l'IA quand il est confirmé.

L'identité complète (ton, messages clés, règles de présentation) est dans [identity.md](identity.md).

## Publics

| Public | Besoin | Réponse du site |
|---|---|---|
| Recruteur RH | Savoir vite qui, quoi, où | Accroche, projets phares, accès recruteur, formulaire de contact (version complète) |
| CTO, lead technique | Évaluer les choix d'architecture | Fiches projets, diagrammes, extraits de code, documents lisibles |
| Équipe sécurité | Vérifier les pratiques | Coffre chiffré, politique de secrets, CSP, dossier `infra/` |
| Banque ou institution | Vérifier la rigueur et la conformité | Gouvernance affichée, données minimisées, traçabilité de l'administration |
| Propriétaire du site | Tenir le contenu à jour sans risque | Données typées et testées ; administration par API dans la version complète |

## Deux versions, un même catalogue

| | Version statique | Version complète |
|---|---|---|
| Hébergement | GitHub Pages | GitHub Pages, API sur Render (gratuit), base sur Neon (gratuit) |
| Contenu | `src/data/`, versionné dans Git | Le même catalogue, importé en base |
| Lecture par les visiteurs | Fichiers statiques | Fichiers statiques (« statique d'abord ») |
| Contact | Liens publics (GitHub, LinkedIn) | Formulaire de contact et demande de code recruteur |
| Statistiques | Aucune | Compteurs anonymes par jour, sans cookie |
| Administration | Modifier les fichiers, `npm test`, publier | API protégée par jeton, journal d'audit, export |
| Coût | 0 € | 0 € (offres gratuites, sans carte bancaire) |

Le **catalogue** (`catalog.v1.json`) est le contrat commun : la version statique le produit au build, l'API l'importe et l'exporte au même format. Détail dans [03-dat.md](03-dat.md) et [12-formats-donnees.md](12-formats-donnees.md).

## Périmètre

Inclus dans les deux versions :

1. Accueil avec terminal interactif
2. Pipeline d'ingénierie en 4 phases
3. Catalogue de 16 projets en 5 catégories (R&D et PKI, Sécurité opérationnelle, Systèmes et CLI, Assisté par IA, Fondations), avec filtres, avancement et fiche détaillée
4. Compétences prouvées par des projets, langues, centres d'intérêt
5. Documents lisibles dans le site, sans téléchargement
6. Labo R&D, veille et retours d'expérience d'entretiens
7. Coffre-fort recruteur chiffré
8. Déploiement sur GitHub Pages et configuration Docker/Nginx

Inclus dans la version complète seulement :

9. Formulaire de contact
10. Demande de code d'accès recruteur
11. Statistiques anonymes de consultation
12. Administration : messages, demandes, projets (brouillon ou publié), statistiques, journal d'audit
13. Export du catalogue publié, avec empreinte SHA-256

Exclus : envoi automatique d'e-mails, comptes visiteurs, commentaires, paiement, code source complet des projets présentés (ils restent dans leurs dépôts), stockage d'un code recruteur côté serveur.

## Exigences

### Exigences d'origine (les deux versions)

| Réf. | Exigence | Critère d'acceptation |
|---|---|---|
| E1 | Lisible sur mobile | Aucun défilement horizontal à 360 px |
| E2 | Accessible | Navigation complète au clavier, contrastes WCAG 2.1 AA, `prefers-reduced-motion` respecté |
| E3 | Rapide | Mermaid chargé seulement à l'ouverture d'un diagramme |
| E4 | Aucun lien mort | Un projet sans dépôt public n'affiche pas de lien |
| E5 | Aucun secret dans Git | Contrôle avant commit ; aucun code, jeton ni donnée recruteur en clair |
| E6 | Honnête | Simulations signalées ; rôle de l'IA et avancement indiqués quand ils sont confirmés |
| E7 | Référençable | Titre, description, données structurées et aperçu de partage présents |
| E8 | Typé strictement | `npm run build` passe sans erreur TypeScript |

### Exigences de la version complète

| Réf. | Exigence | Critère d'acceptation |
|---|---|---|
| E9 | Un seul catalogue | `dist/data/catalog.v1.json` est produit au build et accepté sans erreur par `npm run db:seed` |
| E10 | Statique d'abord | API arrêtée ou endormie : le site s'affiche en entier, seuls les formulaires attendent |
| E11 | Formulaires sûrs | Champs validés par schéma, champ inconnu refusé (400), anti-spam silencieux, 5 envois par 10 minutes et par adresse |
| E12 | Administration tracée | Toute route d'administration exige un jeton ; chaque modification crée une ligne de journal d'audit |
| E13 | Export vérifiable | L'export ne contient que le contenu publié et donne son empreinte SHA-256 |
| E14 | Statistiques respectueuses | Aucun cookie, aucun identifiant de visiteur ; rien n'est envoyé si Do Not Track ou Global Privacy Control est actif |
| E15 | Données minimisées | Adresse IP jamais stockée ; empreinte salée effacée après 30 jours (purge automatique de l'API, `npm run db:purge` en secours) |
| E16 | Prêt pour l'anglais | Le modèle de données stocke les traductions ; l'interface reste en français tant que l'anglais n'est pas rédigé |
| E17 | Gratuit | Aucune carte bancaire ; coût mensuel 0 € ; limites des offres documentées ([15-hebergement-gratuit.md](15-hebergement-gratuit.md)) |
| E18 | Testé | Tests de l'API, dont une base PostgreSQL réelle, lancés en CI à chaque push |

## Contraintes

- Hébergement gratuit, sans carte bancaire.
- Échéance : candidatures à partir du 27/12/2026. La version statique passe en premier ; la version complète n'est mise en ligne que si elle est vérifiée à temps.
- Thème sombre inspiré du terminal Linux ([ui.ux.md](ui.ux.md)).
- Langue du site : français. Anglais prévu dans le modèle de données (ADR-0010).
- Aucune nouvelle dépendance sans accord. Celles de l'API (Fastify, `@fastify/cors`, `@fastify/rate-limit`, `pg`) ont été acceptées.

## Critères d'acceptation globaux

1. `npm run lint`, `npm test` et `npm run build` passent à la racine.
2. `npm run typecheck`, `npm test` (avec `TEST_DATABASE_URL`) et `npm run build` passent dans `server/`.
3. Le parcours de recette de [09-tests-recette.md](09-tests-recette.md) est vérifié sur la version publiée.
4. Aucun fait inventé : tout champ inconnu est absent du site.

## Phases

| Phase | Contenu | État au 21/12/2026 |
|---|---|---|
| 1 | Version statique enrichie : 16 projets, avancement, gouvernance, documents | Fait, à publier |
| 2 | API, base de données, couche d'accès aux données du site, CI de l'API | Squelette fait et testé |
| 3 | Écrans : formulaires de contact et de demande d'accès, administration | Maquettes prêtes ([04-wireframes.md](04-wireframes.md)), code à venir |
| 4 | Anglais, plan du site et flux RSS, vérification des liens, notifications par e-mail | À venir |
