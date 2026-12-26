# ADR-0010 — Modèle prêt pour l'anglais, interface en français

- **Statut :** Acceptée (21/12/2026).
- **Contexte :** Le profil se veut bilingue, mais le contenu anglais n'est pas rédigé. Publier une traduction partielle ou automatique contredirait la règle « aucun fait inventé ».
- **Décision :**
  - Le français est la langue de référence : les textes des tables principales sont en français.
  - La table `projet_traduction` (clé : projet et langue, langue différente de `fr`) stocke titre, sous-titre et problème traduits ; la table `langue` déclare `fr` et `en`.
  - L'interface reste en français tant que la traduction n'est pas complète et relue. Le glossaire de [identity.md](../identity.md) fixe les termes.
- **Alternatives écartées :**
  - *Colonnes `titre_en`, `probleme_en`…* : chaque nouvelle langue changerait le schéma.
  - *Traduction automatique au vol* : qualité non maîtrisée, contraire à la règle d'honnêteté.
- **Conséquences :**
  - Ajouter l'anglais ne demande aucune migration de structure, seulement des données et l'interface.
  - Le catalogue JSON version 1 ne contient pas encore les traductions ; elles entreront dans une version 2 du format.
