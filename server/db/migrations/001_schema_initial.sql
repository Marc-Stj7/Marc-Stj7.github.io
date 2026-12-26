-- MPD de theportfolio (PostgreSQL 16 ou plus) : traduction physique du MLD de docs/13-modele-donnees.md.
-- Appliqué par scripts/migrate.ts dans une transaction. Ne jamais modifier une migration déjà appliquée :
-- toute évolution passe par un nouveau fichier 002_….sql.
-- Convention : tables et colonnes en français (Merise), codes d'énumération identiques à ceux de l'API.

-- ---------------------------------------------------------------- Référentiels
CREATE TABLE categorie (
  code     varchar(32) PRIMARY KEY,
  libelle  varchar(60) NOT NULL UNIQUE,
  ordre    smallint    NOT NULL UNIQUE
);

CREATE TABLE livrable (
  code     varchar(32) PRIMARY KEY,
  libelle  varchar(60) NOT NULL UNIQUE
);

CREATE TABLE langue (
  code                varchar(5)  PRIMARY KEY CHECK (code ~ '^[a-z]{2}$'),
  libelle             varchar(40) NOT NULL UNIQUE,
  est_langue_du_site  boolean     NOT NULL DEFAULT false
);

-- ---------------------------------------------------------------- Profil (une seule ligne)
CREATE TABLE profil (
  id            smallint     PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  nom           varchar(100) NOT NULL,
  statut        varchar(150) NOT NULL,
  recherche     varchar(200) NOT NULL,
  role          varchar(150) NOT NULL,
  localisation  varchar(200) NOT NULL,
  devise        varchar(200) NOT NULL,
  principe      varchar(200),
  approche_ia   text         NOT NULL,
  ouverture     text         NOT NULL,
  modifie_le    timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE element_profil (
  id         integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  profil_id  smallint     NOT NULL DEFAULT 1 REFERENCES profil (id) ON DELETE CASCADE,
  type       varchar(16)  NOT NULL CHECK (type IN ('domaine', 'pilier', 'formation')),
  texte      varchar(300) NOT NULL,
  ordre      smallint     NOT NULL,
  UNIQUE (profil_id, type, ordre)
);

CREATE TABLE lien_profil (
  id         integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  profil_id  smallint     NOT NULL DEFAULT 1 REFERENCES profil (id) ON DELETE CASCADE,
  libelle    varchar(60)  NOT NULL,
  url        varchar(500) NOT NULL CHECK (url LIKE 'https://%'),
  ordre      smallint     NOT NULL,
  UNIQUE (profil_id, ordre)
);

CREATE TABLE langue_parlee (
  langue_code  varchar(5)  PRIMARY KEY REFERENCES langue (code),
  niveau       varchar(50),
  ordre        smallint    NOT NULL UNIQUE
);

CREATE TABLE centre_interet (
  id       varchar(64)  PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  libelle  varchar(100) NOT NULL UNIQUE,
  ordre    smallint     NOT NULL UNIQUE
);

-- ---------------------------------------------------------------- Catalogue
CREATE TABLE outil (
  id           varchar(64)  PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  libelle      varchar(100) NOT NULL UNIQUE,
  type         varchar(16)  NOT NULL CHECK (type IN ('language', 'framework', 'database', 'security', 'infra', 'ai', 'concept')),
  description  varchar(500),
  ordre        smallint     NOT NULL UNIQUE
);

CREATE TABLE projet (
  id                 varchar(64)  PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titre              varchar(150) NOT NULL,
  sous_titre         varchar(300) NOT NULL,
  probleme           text         NOT NULL,
  categorie_code     varchar(32)  NOT NULL REFERENCES categorie (code),
  est_phare          boolean      NOT NULL DEFAULT false,
  cadre              varchar(16)  CHECK (cadre IN ('academic', 'diploma', 'personal')),
  semestre           varchar(10),
  statut             varchar(16)  CHECK (statut IN ('design', 'in-progress', 'mvp', 'done')),
  role_ia            varchar(16)  CHECK (role_ia IN ('manual', 'ai-assisted')),
  date_debut         char(7)      CHECK (date_debut ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  date_fin_mvp       char(7)      CHECK (date_fin_mvp ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  date_fin           char(7)      CHECK (date_fin ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  diagramme_mermaid  text,
  extrait_langage    varchar(30),
  extrait_fichier    varchar(120),
  extrait_code       text,
  depot_url          varchar(500) CHECK (depot_url LIKE 'https://%'),
  absence_documents  varchar(16)  CHECK (absence_documents IN ('private-repo', 'confidential', 'not-written')),
  est_publie         boolean      NOT NULL DEFAULT false,
  ordre              integer      NOT NULL,
  cree_le            timestamptz  NOT NULL DEFAULT now(),
  modifie_le         timestamptz  NOT NULL DEFAULT now(),
  -- RG-03 : un semestre n'existe que pour un projet académique ou de diplôme.
  CONSTRAINT projet_semestre_cadre CHECK (semestre IS NULL OR cadre IN ('academic', 'diploma')),
  -- RG-04 : dates dans l'ordre début, fin du MVP, fin (format AAAA-MM, donc comparables comme du texte).
  CONSTRAINT projet_dates_ordre CHECK (
    (date_debut IS NULL OR date_fin_mvp IS NULL OR date_debut <= date_fin_mvp)
    AND (date_fin_mvp IS NULL OR date_fin IS NULL OR date_fin_mvp <= date_fin)
    AND (date_debut IS NULL OR date_fin IS NULL OR date_debut <= date_fin)
  ),
  -- Un extrait de code est complet ou absent.
  CONSTRAINT projet_extrait_complet CHECK (
    (extrait_langage IS NULL) = (extrait_fichier IS NULL) AND (extrait_fichier IS NULL) = (extrait_code IS NULL)
  )
);
CREATE INDEX projet_categorie_idx ON projet (categorie_code);
CREATE INDEX projet_publication_idx ON projet (est_publie, ordre);

CREATE TABLE decision_technique (
  id         integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  projet_id  varchar(64)  NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  choix      varchar(300) NOT NULL,
  raison     text         NOT NULL,
  ordre      smallint     NOT NULL,
  UNIQUE (projet_id, ordre)
);

CREATE TABLE note_securite (
  id         integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  projet_id  varchar(64)  NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  texte      varchar(500) NOT NULL,
  ordre      smallint     NOT NULL,
  UNIQUE (projet_id, ordre)
);

-- Association UTILISER (PROJET 0,n — OUTIL 0,n). RG-07 : un outil n'est publié que s'il est utilisé.
CREATE TABLE projet_outil (
  projet_id  varchar(64) NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  outil_id   varchar(64) NOT NULL REFERENCES outil (id),
  ordre      smallint    NOT NULL,
  PRIMARY KEY (projet_id, outil_id),
  UNIQUE (projet_id, ordre)
);
CREATE INDEX projet_outil_outil_idx ON projet_outil (outil_id);

-- Association FOURNIR (PROJET 0,n — LIVRABLE 0,n).
CREATE TABLE projet_livrable (
  projet_id      varchar(64) NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  livrable_code  varchar(32) NOT NULL REFERENCES livrable (code),
  PRIMARY KEY (projet_id, livrable_code)
);

CREATE TABLE competence (
  id       varchar(64)  PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  libelle  varchar(200) NOT NULL UNIQUE,
  domaine  varchar(16)  NOT NULL CHECK (domaine IN ('backend', 'security', 'governance', 'devops', 'systems', 'frontend', 'method')),
  ordre    smallint     NOT NULL UNIQUE
);

-- Association PROUVER (COMPETENCE 1,n — PROJET 0,n). RG-06 : la cardinalité minimale 1 est vérifiée par l'application.
CREATE TABLE competence_projet (
  competence_id  varchar(64) NOT NULL REFERENCES competence (id) ON DELETE CASCADE,
  projet_id      varchar(64) NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  ordre          smallint    NOT NULL,
  PRIMARY KEY (competence_id, projet_id)
);
CREATE INDEX competence_projet_projet_idx ON competence_projet (projet_id);

-- RG-08 : un document appartient à un seul projet.
CREATE TABLE document (
  id                varchar(64)  PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  projet_id         varchar(64)  NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  type              varchar(16)  NOT NULL CHECK (type IN ('cdc', 'daf', 'dat', 'wireframes', 'security', 'tests', 'data', 'uml', 'identity', 'ux', 'hosting')),
  titre             varchar(150) NOT NULL,
  resume            varchar(300) NOT NULL,
  fichier           varchar(120) NOT NULL UNIQUE CHECK (fichier !~ '05-contenu'),
  contenu_markdown  text,
  ordre             smallint     NOT NULL UNIQUE
);
CREATE INDEX document_projet_idx ON document (projet_id);

-- Association TRADUIRE (PROJET 0,n — LANGUE 0,n) : le français de projet est la référence (ADR-0010).
CREATE TABLE projet_traduction (
  projet_id    varchar(64)  NOT NULL REFERENCES projet (id) ON DELETE CASCADE,
  langue_code  varchar(5)   NOT NULL REFERENCES langue (code) CHECK (langue_code <> 'fr'),
  titre        varchar(150) NOT NULL,
  sous_titre   varchar(300) NOT NULL,
  probleme     text         NOT NULL,
  PRIMARY KEY (projet_id, langue_code)
);

CREATE TABLE rex_entretien (
  id                varchar(16)  PRIMARY KEY CHECK (id ~ '^REX-[0-9]{2,}$'),
  poste_vise        varchar(200) NOT NULL,
  analyse_personnelle text       NOT NULL,
  action_corrective text         NOT NULL,
  est_publie        boolean      NOT NULL DEFAULT false,
  ordre             smallint     NOT NULL UNIQUE
);

CREATE TABLE rex_theme (
  rex_id  varchar(16)  NOT NULL REFERENCES rex_entretien (id) ON DELETE CASCADE,
  ordre   smallint     NOT NULL,
  theme   varchar(100) NOT NULL,
  PRIMARY KEY (rex_id, ordre)
);

-- ---------------------------------------------------------------- Administration et traçabilité
CREATE TABLE administrateur (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  identifiant  varchar(60) NOT NULL UNIQUE,
  cree_le      timestamptz NOT NULL DEFAULT now()
);

-- RG-30 : seule l'empreinte SHA-256 du jeton est stockée ; le jeton reste dans KeePassXC.
CREATE TABLE jeton_api (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  administrateur_id  uuid        NOT NULL REFERENCES administrateur (id) ON DELETE CASCADE,
  empreinte_sha256   char(64)    NOT NULL UNIQUE CHECK (empreinte_sha256 ~ '^[0-9a-f]{64}$'),
  libelle            varchar(60) NOT NULL,
  cree_le            timestamptz NOT NULL DEFAULT now(),
  expire_le          timestamptz NOT NULL,
  revoque_le         timestamptz,
  dernier_usage_le   timestamptz,
  CONSTRAINT jeton_expiration CHECK (expire_le > cree_le)
);
CREATE INDEX jeton_api_administrateur_idx ON jeton_api (administrateur_id);

-- Clé séquentielle : elle départage deux actions survenues au même instant.
CREATE TABLE journal_audit (
  id                 bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  administrateur_id  uuid        REFERENCES administrateur (id) ON DELETE SET NULL,
  action             varchar(60) NOT NULL,
  entite             varchar(40) NOT NULL,
  entite_id          varchar(64),
  survenu_le         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX journal_audit_date_idx ON journal_audit (survenu_le DESC, id DESC);

CREATE TABLE export_statique (
  id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  administrateur_id  uuid        REFERENCES administrateur (id) ON DELETE SET NULL,
  lance_le           timestamptz NOT NULL DEFAULT now(),
  empreinte_sha256   char(64)    NOT NULL CHECK (empreinte_sha256 ~ '^[0-9a-f]{64}$'),
  nb_projets         integer     NOT NULL CHECK (nb_projets >= 0)
);

-- ---------------------------------------------------------------- Échanges avec les visiteurs
-- RG-24 : l'adresse IP n'est jamais stockée, seulement une empreinte salée, purgée après 30 jours.
CREATE TABLE message_contact (
  id            uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  nom           varchar(100) NOT NULL,
  email         varchar(254) NOT NULL,
  organisation  varchar(150),
  sujet         varchar(150) NOT NULL,
  message       text         NOT NULL CHECK (char_length(message) <= 5000),
  statut        varchar(16)  NOT NULL DEFAULT 'new' CHECK (statut IN ('new', 'read', 'handled', 'archived', 'spam')),
  empreinte_ip  char(64)     CHECK (empreinte_ip ~ '^[0-9a-f]{64}$'),
  recu_le       timestamptz  NOT NULL DEFAULT now(),
  traite_le     timestamptz
);
CREATE INDEX message_contact_statut_idx ON message_contact (statut, recu_le DESC);

-- RG-25 : aucun code recruteur n'est stocké ; le statut « code-sent » trace seulement l'envoi.
CREATE TABLE demande_acces (
  id            uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
  nom           varchar(100) NOT NULL,
  email         varchar(254) NOT NULL,
  organisation  varchar(150) NOT NULL,
  poste         varchar(150),
  message       text         CHECK (char_length(message) <= 2000),
  statut        varchar(16)  NOT NULL DEFAULT 'pending' CHECK (statut IN ('pending', 'accepted', 'refused', 'code-sent', 'expired')),
  empreinte_ip  char(64)     CHECK (empreinte_ip ~ '^[0-9a-f]{64}$'),
  recue_le      timestamptz  NOT NULL DEFAULT now(),
  traitee_le    timestamptz
);
CREATE INDEX demande_acces_statut_idx ON demande_acces (statut, recue_le DESC);

-- RG-28 : statistiques agrégées par jour, sans donnée personnelle.
CREATE TABLE statistique_jour (
  jour            date        NOT NULL,
  type_evenement  varchar(20) NOT NULL CHECK (type_evenement IN ('page_view', 'project_open', 'document_open', 'skill_filter')),
  cible           varchar(64) NOT NULL CHECK (cible ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  compteur        integer     NOT NULL DEFAULT 0 CHECK (compteur >= 0),
  PRIMARY KEY (jour, type_evenement, cible)
);

-- ---------------------------------------------------------------- Données de référence
INSERT INTO categorie (code, libelle, ordre) VALUES
  ('pki-security', 'R&D et PKI', 1),
  ('security-ops', 'Sécurité opérationnelle', 2),
  ('sys-terminal', 'Systèmes et CLI', 3),
  ('ai-augmented', 'Assisté par IA', 4),
  ('foundations', 'Fondations', 5);

INSERT INTO livrable (code, libelle) VALUES
  ('cdc', 'CDC'),
  ('daf', 'DAF'),
  ('dat', 'DAT'),
  ('data-model', 'MCD, MLD, MPD'),
  ('sbom', 'SBOM'),
  ('sca', 'SCA'),
  ('infra-tests', 'Tests de conteneurs');

INSERT INTO langue (code, libelle, est_langue_du_site) VALUES
  ('fr', 'Français', true),
  ('en', 'English', true);
