# Contribuer à theportfolio

## Règles de base

- **Langue** : documentation, interface et messages de commit en français.
- **Honnêteté** : ne jamais inventer un chiffre, une commande, un livrable, un lien ou un résultat de test. Un fait inconnu s'écrit `À compléter` (voir [docs/README.md](docs/README.md)).
- **Dépendances** : aucune nouvelle dépendance sans validation explicite.
- **Sécurité** : aucun secret, téléphone, e-mail personnel ni code recruteur en clair dans Git, les arguments CLI, la console ou le stockage navigateur (voir [docs/06-securite.md](docs/06-securite.md)).

## Prérequis

- Node.js `>=22` (version de référence CI et Docker : **Node 26**).
- `npm ci` pour installer les dépendances verrouillées.

## Vérifications avant commit / pull request

```bash
npm run lint
npm test
npm run build
npm run e2e   # tests navigateur (Chrome installé requis)
```

Toute modification touchant la CSP doit être répercutée de façon identique dans [vite.config.ts](vite.config.ts) et [infra/nginx.conf](infra/nginx.conf) (voir [docs/adr/0003-csp-meta-et-nginx.md](docs/adr/0003-csp-meta-et-nginx.md)).

## Workflow Git

- Créer une branche par changement et ouvrir une pull request vers `main` (la CI exécute audit, lint, tests et build sans publier).
- Éviter les force-push sur `main`.
- La publication sur GitHub Pages reste manuelle (`workflow_dispatch`) tant que le contenu est provisoire (voir [docs/10-deploiement.md](docs/10-deploiement.md)).

## Contenu local non versionné

`docs/05-contenu.md` est ignoré par Git. Utiliser [docs/05-contenu.example.md](docs/05-contenu.example.md) comme gabarit sur un nouveau clone.

## Licence

`À compléter` (voir le dépôt avant toute réutilisation externe ; les polices présentes dans `public/fonts/` conservent leurs fichiers de licence OFL respectifs).
