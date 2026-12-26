# ADR-0006 — Modèle de données Merise et PostgreSQL pour la version complète

- **Statut :** Acceptée (21/12/2026). Remplace [ADR-0005](0005-absence-modele-donnees.md).
- **Contexte :** La version complète stocke des messages, des demandes d'accès, des statistiques, un journal d'audit et le catalogue modifiable. L'ADR-0005 écartait un MCD « artificiel » pour un site sans base ; ce n'est plus le cas. Le pipeline affiché sur le site (« Données : MCD, puis MLD, puis MPD, avant toute création de table ») doit être appliqué au site lui-même.
- **Décision :**
  - Produire MCD, MLD et MPD ([13-modele-donnees.md](../13-modele-donnees.md)) avant le code, en notation Merise, tables et colonnes en français.
  - Garder les codes d'énumération de l'API (`in-progress`, `ai-assisted`) dans la base : aucune table de correspondance entre SQL et JSON.
  - PostgreSQL 16 : contraintes `CHECK` pour les règles de gestion (RG-03, RG-04, RG-09, RG-30), clés étrangères, `uuid` pour les identifiants exposés à l'administration.
  - Migrations SQL versionnées (`server/db/migrations/NNN_*.sql`), appliquées dans une transaction ; un test vérifie que le MLD documenté et le MPD ont les mêmes tables et colonnes.
- **Alternatives écartées :**
  - *Stockage JSON unique (une colonne `jsonb`)* : simple, mais aucune contrainte ni intégrité référentielle ; contraire au principe « sans normes, c'est la dérive ».
  - *ORM avec génération du schéma* : dépendance de plus, et le schéma deviendrait une conséquence du code au lieu d'être conçu.
  - *SQLite* : pas d'offre gratuite gérée comparable, et le système de fichiers de Render est éphémère.
- **Conséquences :**
  - Toute évolution du schéma passe par une nouvelle migration et une mise à jour de [13-modele-donnees.md](../13-modele-donnees.md) (le test l'exige).
  - Les règles importantes sont vérifiées deux fois : par l'application (`validateSnapshot`) et par la base.
