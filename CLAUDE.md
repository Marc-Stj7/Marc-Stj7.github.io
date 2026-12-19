# theportfolio

Portfolio statique d'un étudiant ingénieur (dernière année) Software & DevSecOps. Ne jamais le présenter comme ingénieur diplômé. Spécification : `docs/README.md` (lire le document concerné avant de coder).

## Commandes

- `npm run dev` : serveur local
- `npm run build` : contrôle TypeScript, puis build dans `dist/`
- `npm run lint`
- `npm test` : tests Vitest

Lancer lint, tests et build avant d'annoncer une étape terminée.

## Règles

- React 19, TypeScript 6 strict (pas la version 7 : `typescript-lsp` ne la prend pas en charge), Tailwind CSS 4.
- Contenu dans `src/data/`, types dans `src/types/index.ts`, logique pure hors des composants pour pouvoir la tester.
- Pas de nouvelle dépendance sans accord.
- Interface en français, thème sombre, utilisable au clavier et à 360 px.
- Mermaid se charge à la demande.

## Contenu

- Ne jamais inventer une commande, un chiffre, un livrable, un lien ou un entretien. Un fait manquant s'affiche « À compléter » ou reste masqué. Liste : `docs/05-contenu.md` (fichier local, non publié).
- Titre de projet : toujours un nom précis (nom propre ou « quoi, avec quoi »), jamais « Projets Angular » ou « Scripts ». Un test signale les titres génériques.
- `cypki` est simulé dans le terminal et doit être signalé comme tel.

## Sécurité

- Coffre recruteur : suivre `docs/06-securite.md`.
- Aucun secret dans Git, en argument de commande, dans la console ou dans le stockage du navigateur.
- Ne pas pousser ni publier sans accord explicite.
