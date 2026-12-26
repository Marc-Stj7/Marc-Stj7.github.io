# ADR-0007 — Deux versions, un catalogue, « statique d'abord »

- **Statut :** Acceptée (21/12/2026).
- **Contexte :** Le site doit rester gratuit, rapide et sans surface d'attaque, tout en offrant un contact, des statistiques et une administration. Les hébergements gratuits d'API se mettent en veille et redémarrent lentement.
- **Décision :**
  - Deux versions du même code : **statique** (sans `VITE_API_URL`) et **complète** (avec). Le fournisseur de données (`src/services/dataProvider.ts`) est choisi au build.
  - Un **catalogue JSON versionné** (`catalog.v1.json`, type `CatalogSnapshot`) est le contrat entre le site et l'API : produit au build, importé par `db:seed`, exporté par l'API au même format.
  - **Statique d'abord** : les visiteurs lisent toujours le catalogue embarqué dans le site. L'API ne sert qu'aux formulaires, aux statistiques et à l'administration.
  - Phase 2 : Git reste la source de vérité ; la base est une copie modifiable, et l'export sert de sauvegarde et de comparaison.
- **Alternatives écartées :**
  - *Site qui lit le catalogue depuis l'API* : une API endormie rendrait le site vide pendant une minute ; dépendance forte à un service gratuit.
  - *Deux bases de code* : double maintenance, divergence assurée.
  - *CMS hébergé* : dépendance externe, données hors de contrôle, souvent payant.
- **Conséquences :**
  - La version statique reste complète et autonome, même si l'API disparaît.
  - Le catalogue a une version : un changement incompatible crée `catalog.v2.json`.
  - Le retour de la base vers Git est manuel en phase 2 ; la phase 4 prévoit que le site lise `data/catalog.v1.json` au démarrage.
