# Décisions d'architecture (ADR)

Ce dossier trace les décisions techniques structurantes de **theportfolio**, leur contexte et leurs conséquences.

| ID | Décision | Statut |
|---|---|---|
| [0001](0001-react-vite-spa.md) | React 19 + Vite en SPA statique (sans serveur backend ni framework SSG) | Acceptée ; complétée par 0007 |
| [0002](0002-coffre-recruteur-enveloppe-pbkdf2.md) | Coffre recruteur par chiffrement d'enveloppe (PBKDF2 + AES-256-GCM) | Acceptée |
| [0003](0003-csp-meta-et-nginx.md) | Double portage de la CSP (balise `<meta>` pour GitHub Pages, en-têtes pour Nginx) | Acceptée |
| [0004](0004-typescript-6-node-26.md) | TypeScript 6 strict et Node 26 en CI/Docker | Acceptée |
| [0005](0005-absence-modele-donnees.md) | Absence assumée de MCD/MLD/MPD (site statique sans base de données) | Remplacée par 0006 |
| [0006](0006-modele-donnees-postgresql.md) | Modèle de données Merise et PostgreSQL pour la version complète | Acceptée |
| [0007](0007-deux-versions-un-catalogue.md) | Deux versions, un catalogue JSON, « statique d'abord » | Acceptée |
| [0008](0008-fastify-pour-l-api.md) | Fastify et TypeScript pour l'API | Acceptée |
| [0009](0009-hebergement-render-neon.md) | Hébergement gratuit : GitHub Pages, Render et Neon | Acceptée |
| [0010](0010-modele-pret-pour-l-anglais.md) | Modèle prêt pour l'anglais, interface en français | Acceptée |

## Format d'un ADR

Chaque fichier suit la structure : **Contexte**, **Décision**, **Alternatives écartées**, **Conséquences**.
