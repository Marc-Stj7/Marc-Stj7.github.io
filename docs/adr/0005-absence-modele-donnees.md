# ADR-0005 — Absence assumée de MCD/MLD/MPD

- **Statut :** Acceptée
- **Contexte :** Le pipeline d'ingénierie affiché sur le portfolio met en avant une étape « Données » (`MCD`, `MLD`, `MPD`) avant toute création de table.
- **Décision :** Ne pas produire de MCD/MLD/MPD pour ce dépôt. Les données du site sont de petits fichiers TypeScript versionnés dans `src/data/` et typés dans [src/types/index.ts](../../src/types/index.ts).
- **Alternatives écartées :**
  - *Produire un MCD artificiel* : ajouterait une documentation sans objet et trompeuse pour un site sans base relationnelle.
- **Conséquences :**
  - Les contrats TypeScript (`Project`, `EngineerProfile`, `InterviewRex`, `EncryptedVaultPayload`, `RecruiterData`) dans [03-dat.md](../03-dat.md) jouent le rôle de schéma de données.
  - Les projets backend avec base SQL présentés dans le portfolio conservent, eux, leurs propres livrables lorsqu'ils existent.
