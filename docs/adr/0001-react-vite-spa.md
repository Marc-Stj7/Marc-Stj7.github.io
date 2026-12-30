# ADR-0001 — React 19 et Vite en SPA statique

- **Statut :** Acceptée ; complétée par [ADR-0007](0007-deux-versions-un-catalogue.md) (21/12/2026) : la version statique reste sans backend, la version complète ajoute une API facultative.
- **Contexte :** Le portfolio doit être hébergé gratuitement sur GitHub Pages (fichiers statiques uniquement), rester simple à maintenir et être défendable en entretien.
- **Décision :** Construire le site en React 19, TypeScript strict, Tailwind CSS 4 et Vite, avec chargement paresseux de Mermaid.
- **Alternatives écartées :**
  - *Astro / SSG* : mentionné dans les brouillons initiaux, écarté car React est déjà maîtrisé (voir [docs/README.md](../README.md)).
  - *Backend / base de données* : exclu du périmètre ([01-cdc.md](../01-cdc.md)) pour éviter l'hébergement payant et la surface d'attaque serveur.
- **Conséquences :**
  - Déploiement gratuit et zéro serveur à maintenir.
  - Le rendu principal dépend de JavaScript ; les métadonnées essentielles (titre, description, Open Graph, `<noscript>`) sont placées dans [index.html](../../index.html). Un pré-rendu HTML reste à évaluer une fois le contenu stable.
