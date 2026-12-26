# 13. Modèle de données : MCD, MLD, MPD

Version 1.0 du 21/12/2026. Ce modèle sert la **version complète** ; la version statique garde ses données dans `src/data/`, au même format de catalogue ([12-formats-donnees.md](12-formats-donnees.md)). Il remplace l'[ADR-0005](adr/0005-absence-modele-donnees.md) : voir [ADR-0006](adr/0006-modele-donnees-postgresql.md).

Démarche suivie, dans l'ordre du pipeline d'ingénierie : MCD (ce qui existe et comment c'est lié), puis MLD (tables et clés), puis MPD (PostgreSQL, types et contraintes), puis le code. Le MPD est le fichier [server/db/migrations/001_schema_initial.sql](../server/db/migrations/001_schema_initial.sql) ; un test vérifie que la liste des tables de ce document et celle du fichier SQL sont identiques.

Conventions :

- Noms en français, au singulier, en minuscules (Merise) ; les codes d'énumération restent ceux de l'API (`in-progress`, `ai-assisted`…), pour qu'aucune traduction ne soit nécessaire entre la base et le JSON.
- Cardinalités Merise notées `(min,max)` du côté de l'entité.
- Dans le MLD : clé primaire en **gras**, clé étrangère précédée de `#`.

## MCD

### Domaines

| Domaine | Entités |
|---|---|
| Catalogue | CATEGORIE, PROJET, DECISION_TECHNIQUE, NOTE_SECURITE, OUTIL, LIVRABLE, COMPETENCE, DOCUMENT |
| Profil | PROFIL, ELEMENT_PROFIL, LIEN_PROFIL, LANGUE, CENTRE_INTERET, REX_ENTRETIEN, REX_THEME |
| Administration | ADMINISTRATEUR, JETON_API, JOURNAL_AUDIT, EXPORT_STATIQUE |
| Échanges | MESSAGE_CONTACT, DEMANDE_ACCES, STATISTIQUE_JOUR |

### Associations et cardinalités

| Association | Entité A (card.) | Entité B (card.) | Données portées | Règle |
|---|---|---|---|---|
| CLASSER | PROJET (1,1) | CATEGORIE (0,n) | — | — |
| UTILISER | PROJET (0,n) | OUTIL (0,n) | ordre | RG-07 |
| FOURNIR | PROJET (0,n) | LIVRABLE (0,n) | — | RG-01 |
| PROUVER | COMPETENCE (1,n) | PROJET (0,n) | ordre | RG-06 |
| DOCUMENTER | DOCUMENT (1,1) | PROJET (0,n) | — | RG-08 |
| JUSTIFIER | DECISION_TECHNIQUE (1,1) | PROJET (0,n) | — | — |
| SECURISER | NOTE_SECURITE (1,1) | PROJET (0,n) | — | — |
| TRADUIRE | PROJET (0,n) | LANGUE (0,n) | titre, sous-titre, problème | ADR-0010 |
| DECRIRE | ELEMENT_PROFIL (1,1) | PROFIL (0,n) | — | — |
| LIER | LIEN_PROFIL (1,1) | PROFIL (0,n) | — | — |
| PARLER | LANGUE (0,1) | PROFIL (0,n) | niveau, ordre | RG-01 |
| ABORDER | REX_THEME (1,1) | REX_ENTRETIEN (0,n) | — | RG-13 |
| POSSEDER | JETON_API (1,1) | ADMINISTRATEUR (0,n) | — | RG-30 |
| EFFECTUER | JOURNAL_AUDIT (0,1) | ADMINISTRATEUR (0,n) | — | RG-31 |
| LANCER | EXPORT_STATIQUE (0,1) | ADMINISTRATEUR (0,n) | — | RG-29 |

Choix de modélisation :

- **PROFIL** n'a qu'une occurrence (le propriétaire du site). CENTRE_INTERET et les langues parlées lui appartiennent implicitement ; une association explicite n'apporterait rien.
- **MESSAGE_CONTACT**, **DEMANDE_ACCES** et **STATISTIQUE_JOUR** ne sont reliés à aucune autre entité, volontairement : aucun visiteur n'est identifié, et rien ne relie un message à une consultation (minimisation des données).
- **JOURNAL_AUDIT** et **EXPORT_STATIQUE** gardent leur historique si un administrateur est supprimé : cardinalité (0,1).
- **PROUVER** a une cardinalité minimale de 1 du côté de COMPETENCE : SQL ne sait pas l'imposer simplement, l'application la vérifie (`validateSnapshot`).
- **REX_THEME** est une entité faible, identifiée par son REX et son rang.

### Catalogue

```mermaid
erDiagram
  CATEGORIE ||--o{ PROJET : classer
  PROJET ||--o{ DECISION_TECHNIQUE : justifier
  PROJET ||--o{ NOTE_SECURITE : securiser
  PROJET ||--o{ PROJET_OUTIL : utiliser
  OUTIL ||--o{ PROJET_OUTIL : utiliser
  PROJET ||--o{ PROJET_LIVRABLE : fournir
  LIVRABLE ||--o{ PROJET_LIVRABLE : fournir
  COMPETENCE ||--|{ COMPETENCE_PROJET : prouver
  PROJET ||--o{ COMPETENCE_PROJET : prouver
  PROJET ||--o{ DOCUMENT : documenter
  PROJET ||--o{ PROJET_TRADUCTION : traduire
  LANGUE ||--o{ PROJET_TRADUCTION : traduire
  PROJET {
    varchar id PK
    varchar titre
    varchar categorie_code FK
    varchar statut
    boolean est_publie
  }
  OUTIL {
    varchar id PK
    varchar libelle
    varchar type
  }
  COMPETENCE {
    varchar id PK
    varchar libelle
    varchar domaine
  }
  DOCUMENT {
    varchar id PK
    varchar projet_id FK
    varchar fichier
  }
```

### Profil et retours d'expérience

```mermaid
erDiagram
  PROFIL ||--o{ ELEMENT_PROFIL : decrire
  PROFIL ||--o{ LIEN_PROFIL : lier
  LANGUE ||--o| LANGUE_PARLEE : parler
  REX_ENTRETIEN ||--o{ REX_THEME : aborder
  PROFIL {
    smallint id PK
    varchar nom
    varchar devise
    varchar principe
  }
  ELEMENT_PROFIL {
    integer id PK
    varchar type
    varchar texte
  }
  LANGUE {
    varchar code PK
    varchar libelle
  }
  REX_ENTRETIEN {
    varchar id PK
    varchar poste_vise
    boolean est_publie
  }
```

### Administration et échanges

```mermaid
erDiagram
  ADMINISTRATEUR ||--o{ JETON_API : posseder
  ADMINISTRATEUR |o--o{ JOURNAL_AUDIT : effectuer
  ADMINISTRATEUR |o--o{ EXPORT_STATIQUE : lancer
  JETON_API {
    uuid id PK
    char empreinte_sha256
    timestamptz expire_le
  }
  JOURNAL_AUDIT {
    bigint id PK
    varchar action
    timestamptz survenu_le
  }
  MESSAGE_CONTACT {
    uuid id PK
    varchar statut
    char empreinte_ip
  }
  DEMANDE_ACCES {
    uuid id PK
    varchar statut
    char empreinte_ip
  }
  STATISTIQUE_JOUR {
    date jour PK
    varchar type_evenement PK
    varchar cible PK
    integer compteur
  }
```

## MLD

Passage du MCD au MLD : une association (1,1)–(0,n) devient une clé étrangère du côté (1,1) ; une association (0,n)–(0,n) ou (1,n)–(0,n) devient une table dont la clé primaire réunit les deux clés étrangères.

Tables du MLD (27) :

- categorie (**code**, libelle, ordre)
- livrable (**code**, libelle)
- langue (**code**, libelle, est_langue_du_site)
- profil (**id**, nom, statut, recherche, role, localisation, devise, principe, approche_ia, ouverture, modifie_le)
- element_profil (**id**, #profil_id, type, texte, ordre)
- lien_profil (**id**, #profil_id, libelle, url, ordre)
- langue_parlee (**#langue_code**, niveau, ordre)
- centre_interet (**id**, libelle, ordre)
- outil (**id**, libelle, type, description, ordre)
- projet (**id**, titre, sous_titre, probleme, #categorie_code, est_phare, cadre, semestre, statut, role_ia, date_debut, date_fin_mvp, date_fin, diagramme_mermaid, extrait_langage, extrait_fichier, extrait_code, depot_url, absence_documents, est_publie, ordre, cree_le, modifie_le)
- decision_technique (**id**, #projet_id, choix, raison, ordre)
- note_securite (**id**, #projet_id, texte, ordre)
- projet_outil (**#projet_id, #outil_id**, ordre)
- projet_livrable (**#projet_id, #livrable_code**)
- competence (**id**, libelle, domaine, ordre)
- competence_projet (**#competence_id, #projet_id**, ordre)
- document (**id**, #projet_id, type, titre, resume, fichier, contenu_markdown, ordre)
- projet_traduction (**#projet_id, #langue_code**, titre, sous_titre, probleme)
- rex_entretien (**id**, poste_vise, analyse_personnelle, action_corrective, est_publie, ordre)
- rex_theme (**#rex_id, ordre**, theme)
- administrateur (**id**, identifiant, cree_le)
- jeton_api (**id**, #administrateur_id, empreinte_sha256, libelle, cree_le, expire_le, revoque_le, dernier_usage_le)
- journal_audit (**id**, #administrateur_id, action, entite, entite_id, survenu_le)
- export_statique (**id**, #administrateur_id, lance_le, empreinte_sha256, nb_projets)
- message_contact (**id**, nom, email, organisation, sujet, message, statut, empreinte_ip, recu_le, traite_le)
- demande_acces (**id**, nom, email, organisation, poste, message, statut, empreinte_ip, recue_le, traitee_le)
- statistique_jour (**jour, type_evenement, cible**, compteur)

La table technique `schema_migrations` (versions de migration appliquées) est créée par `scripts/migrate.ts` et ne fait pas partie du modèle.

### Correspondance avec le catalogue JSON

| JSON (`CatalogSnapshot`) | Tables |
|---|---|
| `profile` | profil, element_profil (domaines, piliers, formation), lien_profil |
| `projects[]` | projet, decision_technique, note_securite, projet_outil (`stack`), projet_livrable (`deliverables`) |
| `projects[].dates` | projet.date_debut, date_fin_mvp, date_fin |
| `projects[].codeSnippet` | projet.extrait_langage, extrait_fichier, extrait_code |
| `tools[]` | outil |
| `skills[]` | competence, competence_projet (`projectIds`) |
| `documents[]` | document |
| `languages[]` | langue, langue_parlee |
| `interests[]` | centre_interet |
| `interviewRex[]` | rex_entretien, rex_theme (`keyTopics`) |

L'ordre des listes JSON est conservé par les colonnes `ordre` : un catalogue importé puis exporté a le même contenu, dans le même ordre (test d'aller-retour dans `server/test/postgres.test.ts` ; vérifié le 21/12/2026 sur le catalogue réel du site, 17 projets, 41 outils, 19 compétences). Seul l'ordre des clés à l'intérieur d'un objet JSON peut différer, ce qui ne change pas son sens.

## MPD

Cible : PostgreSQL 16 ou plus (Neon en production, conteneur `postgres:16-alpine` en local et en CI).

| Choix physique | Raison |
|---|---|
| Identifiants métier en `varchar(64)` avec `CHECK` de format | Les identifiants du catalogue sont lisibles et stables (RG-02) |
| `uuid` (`gen_random_uuid()`) pour les messages, demandes, jetons, exports | Non devinables dans une URL d'administration |
| `bigint` auto-incrémenté pour le journal d'audit | Départage deux actions survenues au même instant |
| Énumérations en `varchar` + `CHECK (... IN ...)` | Plus simples à faire évoluer qu'un type `ENUM` (une migration suffit) |
| Dates de projet en `char(7)` (`AAAA-MM`) | Précision réelle au mois ; comparables comme du texte (RG-04) |
| `timestamptz` partout ailleurs | Horodatage sans ambiguïté de fuseau |
| `ON DELETE CASCADE` sur les tables filles du projet | Supprimer un projet supprime ses décisions, notes et associations |
| `ON DELETE SET NULL` sur le journal et les exports | L'historique survit à l'administrateur |
| Index sur les clés étrangères et sur `(statut, date DESC)` | Listes d'administration filtrées par statut, plus récentes d'abord |

Contraintes qui portent une règle de gestion :

| Contrainte | Règle |
|---|---|
| `projet_semestre_cadre` | RG-03 |
| `projet_dates_ordre` | RG-04 |
| `projet_extrait_complet` | Un extrait de code est complet ou absent |
| `document.fichier !~ '05-contenu'` | RG-09 |
| `jeton_expiration` (`expire_le > cree_le`) | RG-30 |
| `projet_traduction.langue_code <> 'fr'` | ADR-0010 : le français est la référence |

Évolution : on ne modifie jamais une migration appliquée ; toute évolution passe par `002_….sql`, appliquée par `npm run db:migrate` dans une transaction.

## Dictionnaire de données

Généré depuis le MPD, puis complété par la signification de chaque colonne.

### categorie

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `code` | varchar(32) | oui | clé primaire | Code de catégorie, repris par l’API |
| `libelle` | varchar(60) | oui | unique | Libellé affiché |
| `ordre` | smallint | oui | unique | Ordre d’affichage des filtres |

### livrable

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `code` | varchar(32) | oui | clé primaire | Code du livrable |
| `libelle` | varchar(60) | oui | unique | Libellé affiché |

### langue

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `code` | varchar(5) | oui | clé primaire; format contrôlé | Code ISO 639-1 |
| `libelle` | varchar(40) | oui | unique | Nom de la langue |
| `est_langue_du_site` | boolean | oui | défaut false | Langue dans laquelle le site est ou sera rédigé |

### profil

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | smallint | oui | clé primaire; contrôle; défaut 1 | Toujours 1 : une seule ligne |
| `nom` | varchar(100) | oui |  | Nom affiché |
| `statut` | varchar(150) | oui |  | Statut (étudiant, année) |
| `recherche` | varchar(200) | oui |  | Ce qui est recherché (stage…) |
| `role` | varchar(150) | oui |  | Titre affiché |
| `localisation` | varchar(200) | oui |  | Ville, pays, mode de travail |
| `devise` | varchar(200) | oui |  | Devise |
| `principe` | varchar(200) | non |  | Principe de gouvernance |
| `approche_ia` | text | oui |  | Usage déclaré de l’IA |
| `ouverture` | text | oui |  | Ouverture (présentiel, distance…) |
| `modifie_le` | timestamptz | oui | défaut now() | Dernière modification |

### element_profil

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | integer | oui | clé primaire; auto-incrément | Identifiant technique |
| `profil_id` | smallint | oui | → profil; défaut 1 | Profil (toujours 1) |
| `type` | varchar(16) | oui | valeurs : `domaine`, `pilier`, `formation` | domaine, pilier ou formation |
| `texte` | varchar(300) | oui |  | Texte de l’élément |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### lien_profil

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | integer | oui | clé primaire; auto-incrément | Identifiant technique |
| `profil_id` | smallint | oui | → profil; défaut 1 | Profil (toujours 1) |
| `libelle` | varchar(60) | oui |  | Libellé du lien |
| `url` | varchar(500) | oui | https uniquement | Adresse en https |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### langue_parlee

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `langue_code` | varchar(5) | oui | clé primaire; → langue | Langue |
| `niveau` | varchar(50) | non |  | Niveau, seulement s’il est confirmé (RG-01) |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### centre_interet

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(64) | oui | clé primaire; format contrôlé | Identifiant stable (RG-02) |
| `libelle` | varchar(100) | oui | unique | Libellé affiché |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### outil

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(64) | oui | clé primaire; format contrôlé | Identifiant stable, cité par les projets (RG-02, RG-07) |
| `libelle` | varchar(100) | oui | unique | Nom affiché |
| `type` | varchar(16) | oui | valeurs : `language`, `framework`, `database`, `security`, `infra`, `ai`, `concept` | Nature de l’outil |
| `description` | varchar(500) | non |  | Une phrase confirmée |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### projet

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(64) | oui | clé primaire; format contrôlé | Identifiant stable (RG-02) |
| `titre` | varchar(150) | oui |  | Nom précis (RG-11) |
| `sous_titre` | varchar(300) | oui |  | Une phrase : quoi, avec quoi |
| `probleme` | text | oui |  | Besoin métier ou de sécurité |
| `categorie_code` | varchar(32) | oui | → categorie | Catégorie du projet |
| `est_phare` | boolean | oui | défaut false | Carte en tête de liste |
| `cadre` | varchar(16) | non | valeurs : `academic`, `diploma`, `personal` | Académique, diplôme ou personnel (RG-12) |
| `semestre` | varchar(10) | non |  | Semestre (RG-03) |
| `statut` | varchar(16) | non | valeurs : `design`, `in-progress`, `mvp`, `done` | Avancement (RG-12) |
| `role_ia` | varchar(16) | non | valeurs : `manual`, `ai-assisted` | Rôle de l’IA (RG-12) |
| `date_debut` | char(7) | non | format contrôlé | Début, AAAA-MM (RG-04) |
| `date_fin_mvp` | char(7) | non | format contrôlé | Fin du MVP (RG-04) |
| `date_fin` | char(7) | non | format contrôlé | Fin (RG-04) |
| `diagramme_mermaid` | text | non |  | Diagramme d’architecture |
| `extrait_langage` | varchar(30) | non |  | Langage de l’extrait |
| `extrait_fichier` | varchar(120) | non |  | Fichier de l’extrait |
| `extrait_code` | text | non |  | Extrait de 15 à 20 lignes |
| `depot_url` | varchar(500) | non | https uniquement | Dépôt public, en https (absent sinon) |
| `absence_documents` | varchar(16) | non | valeurs : `private-repo`, `confidential`, `not-written` | Raison confirmée de l’absence de documents |
| `est_publie` | boolean | oui | défaut false | Visible du public (RG-05) |
| `ordre` | integer | oui |  | Ordre d’affichage |
| `cree_le` | timestamptz | oui | défaut now() | Création |
| `modifie_le` | timestamptz | oui | défaut now() | Dernière modification |

### decision_technique

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | integer | oui | clé primaire; auto-incrément | Identifiant technique |
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `choix` | varchar(300) | oui |  | Choix technique |
| `raison` | text | oui |  | Pourquoi ce choix |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### note_securite

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | integer | oui | clé primaire; auto-incrément | Identifiant technique |
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `texte` | varchar(500) | oui |  | Fait de sécurité vérifié |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### projet_outil

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `outil_id` | varchar(64) | oui | → outil | Outil utilisé |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### projet_livrable

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `livrable_code` | varchar(32) | oui | → livrable | Livrable fourni |

### competence

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(64) | oui | clé primaire; format contrôlé | Identifiant stable |
| `libelle` | varchar(200) | oui | unique | Libellé affiché |
| `domaine` | varchar(16) | oui | valeurs : `backend`, `security`, `governance`, `devops`, `systems`, `frontend`, `method` | Domaine de compétence |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### competence_projet

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `competence_id` | varchar(64) | oui | → competence | Compétence prouvée |
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `ordre` | smallint | oui |  | Ordre d’affichage |

### document

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(64) | oui | clé primaire; format contrôlé | Identifiant stable |
| `projet_id` | varchar(64) | oui | → projet | Projet propriétaire (RG-08) |
| `type` | varchar(16) | oui | valeurs : `cdc`, `daf`, `dat`, `wireframes`, `security`, `tests`, `data`, `uml`, `identity`, `ux`, `hosting` | Nature du document |
| `titre` | varchar(150) | oui |  | Titre |
| `resume` | varchar(300) | oui |  | Une phrase |
| `fichier` | varchar(120) | oui | unique; format contrôlé | Fichier dans docs/ ; jamais 05-contenu (RG-09) |
| `contenu_markdown` | text | non |  | Texte, si le document est stocké en base (phase 4) |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### projet_traduction

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `projet_id` | varchar(64) | oui | → projet | Projet concerné |
| `langue_code` | varchar(5) | oui | → langue; contrôle | Langue de la traduction, jamais fr (ADR-0010) |
| `titre` | varchar(150) | oui |  | Titre traduit |
| `sous_titre` | varchar(300) | oui |  | Sous-titre traduit |
| `probleme` | text | oui |  | Problème traduit |

### rex_entretien

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | varchar(16) | oui | clé primaire; format contrôlé | REX-01, REX-02… |
| `poste_vise` | varchar(200) | oui |  | Poste visé, anonymisé (RG-13) |
| `analyse_personnelle` | text | oui |  | Analyse personnelle |
| `action_corrective` | text | oui |  | Action corrective |
| `est_publie` | boolean | oui | défaut false | Visible du public |
| `ordre` | smallint | oui | unique | Ordre d’affichage |

### rex_theme

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `rex_id` | varchar(16) | oui | → rex_entretien | Retour d’expérience |
| `ordre` | smallint | oui |  | Ordre d’affichage |
| `theme` | varchar(100) | oui |  | Thème abordé |

### administrateur

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | uuid | oui | clé primaire; défaut gen_random_uuid() | Identifiant technique |
| `identifiant` | varchar(60) | oui | unique | Nom de connexion, sans secret |
| `cree_le` | timestamptz | oui | défaut now() | Création |

### jeton_api

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | uuid | oui | clé primaire; défaut gen_random_uuid() | Identifiant technique |
| `administrateur_id` | uuid | oui | → administrateur | Administrateur |
| `empreinte_sha256` | char(64) | oui | unique; format contrôlé | Empreinte du jeton (RG-30) |
| `libelle` | varchar(60) | oui |  | Poste ou usage du jeton |
| `cree_le` | timestamptz | oui | défaut now() | Création |
| `expire_le` | timestamptz | oui |  | Expiration |
| `revoque_le` | timestamptz | non |  | Révocation |
| `dernier_usage_le` | timestamptz | non |  | Dernier usage |

### journal_audit

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | bigint | oui | clé primaire; auto-incrément | Identifiant technique |
| `administrateur_id` | uuid | non | → administrateur | Administrateur |
| `action` | varchar(60) | oui |  | project.update, contact.read… |
| `entite` | varchar(40) | oui |  | Table concernée |
| `entite_id` | varchar(64) | non |  | Ligne concernée |
| `survenu_le` | timestamptz | oui | défaut now() | Date de l’action |

### export_statique

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | uuid | oui | clé primaire; défaut gen_random_uuid() | Identifiant technique |
| `administrateur_id` | uuid | non | → administrateur | Administrateur |
| `lance_le` | timestamptz | oui | défaut now() | Date de l’export |
| `empreinte_sha256` | char(64) | oui | format contrôlé | Empreinte du JSON exporté (RG-29) |
| `nb_projets` | integer | oui | contrôle | Projets publiés exportés |

### message_contact

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | uuid | oui | clé primaire; défaut gen_random_uuid() | Identifiant technique |
| `nom` | varchar(100) | oui |  | Nom du visiteur |
| `email` | varchar(254) | oui |  | E-mail de réponse |
| `organisation` | varchar(150) | non |  | Organisation |
| `sujet` | varchar(150) | oui |  | Sujet |
| `message` | text | oui | contrôle | Texte du visiteur |
| `statut` | varchar(16) | oui | valeurs : `new`, `read`, `handled`, `archived`, `spam`; défaut `new` | Cycle de vie (RG-21) |
| `empreinte_ip` | char(64) | non | format contrôlé | Empreinte salée, effacée après 30 jours (RG-24) |
| `recu_le` | timestamptz | oui | défaut now() | Réception |
| `traite_le` | timestamptz | non |  | Dernier changement de statut |

### demande_acces

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `id` | uuid | oui | clé primaire; défaut gen_random_uuid() | Identifiant technique |
| `nom` | varchar(100) | oui |  | Nom du visiteur |
| `email` | varchar(254) | oui |  | E-mail de réponse |
| `organisation` | varchar(150) | oui |  | Organisation |
| `poste` | varchar(150) | non |  | Poste du demandeur |
| `message` | text | non | contrôle | Texte du visiteur |
| `statut` | varchar(16) | oui | valeurs : `pending`, `accepted`, `refused`, `code-sent`, `expired`; défaut `pending` | Cycle de vie (RG-26) |
| `empreinte_ip` | char(64) | non | format contrôlé | Empreinte salée, effacée après 30 jours (RG-24) |
| `recue_le` | timestamptz | oui | défaut now() | Réception |
| `traitee_le` | timestamptz | non |  | Dernier changement de statut |

### statistique_jour

| Colonne | Type | Obligatoire | Contrainte | Signification |
|---|---|---|---|---|
| `jour` | date | oui |  | Jour UTC |
| `type_evenement` | varchar(20) | oui | valeurs : `page_view`, `project_open`, `document_open`, `skill_filter` | Type d’événement (RG-28) |
| `cible` | varchar(64) | oui | format contrôlé | Page, projet, document ou compétence |
| `compteur` | integer | oui | contrôle; défaut 0 | Nombre d’événements |
