# theportfolio

Portfolio d'un étudiant ingénieur (dernière année) Software & DevSecOps. Ne jamais le présenter comme ingénieur diplômé. Spécification : `docs/README.md` (lire le document concerné avant de coder).

Deux versions, un même code : **statique** (sans `VITE_API_URL`, GitHub Pages) et **complète** (avec `VITE_API_URL` : API Fastify et PostgreSQL dans `server/`). Le catalogue `catalog.v1.json` est leur contrat commun ; les visiteurs le lisent toujours en statique (« statique d'abord », ADR-0007).

## Commandes

- `npm run dev` : serveur local
- `npm run build` : contrôle TypeScript, puis build dans `dist/`
- `npm run lint`
- `npm test` : tests Vitest
- API, dans `server/` : `npm run typecheck`, `npm test` (base réelle si `TEST_DATABASE_URL` est défini), `npm run build`, `npm run db:migrate`, `npm run db:seed -- <catalogue.json>`, `npm run db:purge`, `npm run token:hash`

Lancer lint, tests et build (site et, si `server/` change, API) avant d'annoncer une étape terminée.

## Règles

- React 19, TypeScript 6 strict (pas la version 7 : `typescript-lsp` ne la prend pas en charge), Tailwind CSS 4.
- Contenu dans `src/data/`, types dans `src/types/index.ts`, logique pure hors des composants pour pouvoir la tester.
- Pas de nouvelle dépendance sans accord.
- Interface en français, thème sombre, utilisable au clavier et à 360 px.
- Mermaid se charge à la demande.
- Le site ne fait d'appel réseau que par `src/services/dataProvider.ts`, et jamais pour afficher le catalogue.
- Un document publié est déclaré dans `src/data/documentMetas.ts` **et** dans la liste `import.meta.glob` de `src/data/documents.ts` (un test compare les deux).
- Schéma de base : toute évolution passe par une nouvelle migration `server/db/migrations/NNN_*.sql` et la mise à jour de `docs/13-modele-donnees.md` (un test compare MLD et MPD).
- Le site vouvoie le visiteur ; ton et messages dans `docs/identity.md`, règles d'écran dans `docs/ui.ux.md`.

## Contenu

- Ne jamais inventer une commande, un chiffre, un livrable, un lien ou un entretien. Un fait manquant est masqué sur le site et s'écrit « À compléter » dans les documents. Liste : `docs/05-contenu.md` (fichier local, non publié).
- Captures d'écran : `src/data/screenshots.json` et `public/captures/<projet>/`, règles dans `docs/12-formats-donnees.md` ; `npm run captures:check` (et `-- --strict` avant la mise en ligne : les images de test y sont refusées). Ne jamais publier une capture non relue.
- Titre de projet : toujours un nom précis (nom propre ou « quoi, avec quoi »), jamais « Projets Angular » ou « Scripts ». Un test signale les titres génériques.
- `cypki` est simulé dans le terminal et doit être signalé comme tel.

## Sécurité

- Coffre recruteur : suivre `docs/06-securite.md`.
- Aucun secret dans Git, en argument de commande, dans la console ou dans le stockage du navigateur.
- API : jeton d'administration et chaînes de connexion dans KeePassXC ; seule l'empreinte SHA-256 du jeton est stockée ; `server/.env` et `infra/.env` ne sont jamais commités ; adresse IP jamais stockée en clair.
- Ne pas pousser ni publier sans accord explicite.
