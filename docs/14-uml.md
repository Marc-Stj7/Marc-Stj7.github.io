# 14. Diagrammes UML

Version 1.0 du 21/12/2026. Ces diagrammes relient le cahier des charges ([01-cdc.md](01-cdc.md)), les cas d'utilisation et les règles de gestion ([02-daf.md](02-daf.md)), l'architecture ([03-dat.md](03-dat.md)) et le modèle de données ([13-modele-donnees.md](13-modele-donnees.md)). Ils sont écrits en Mermaid : versionnés en texte, relus comme du code. La matrice de traçabilité, à la fin, fait le lien avec le code et les tests.

Mermaid n'a pas de diagramme de cas d'utilisation, de composants ni de déploiement : ils sont dessinés en organigramme, avec les conventions UML (acteurs à gauche, cas en ovale, frontière du système en cadre).

## Cas d'utilisation

```mermaid
flowchart LR
  V(("Visiteur"))
  R(("Recruteur"))
  A(("Administrateur"))
  P(("Minuterie de l'API"))
  subgraph S["theportfolio"]
    UC01(["UC-01 Consulter le profil et le terminal"])
    UC02(["UC-02 Parcourir et filtrer les projets"])
    UC03(["UC-03 Filtrer par compétence"])
    UC04(["UC-04 Lire un document"])
    UC05(["UC-05 Ouvrir le coffre recruteur"])
    UC06(["UC-06 Envoyer un message"])
    UC07(["UC-07 Demander un code d'accès"])
    UC08(["UC-08 Compter une consultation"])
    UC09(["UC-09 S'authentifier par jeton"])
    UC10(["UC-10 Traiter les messages"])
    UC11(["UC-11 Traiter les demandes d'accès"])
    UC12(["UC-12 Gérer les projets"])
    UC13(["UC-13 Exporter le catalogue"])
    UC14(["UC-14 Statistiques et journal"])
    UC15(["UC-15 Purger les empreintes IP"])
  end
  V --- UC01 & UC02 & UC03 & UC04 & UC06
  R --- UC05 & UC07
  UC02 -. "include" .-> UC08
  UC04 -. "include" .-> UC08
  A --- UC10 & UC11 & UC12 & UC13 & UC14
  UC10 -. "include" .-> UC09
  UC11 -. "include" .-> UC09
  UC12 -. "include" .-> UC09
  UC13 -. "include" .-> UC09
  UC14 -. "include" .-> UC09
  P --- UC15
```

Le recruteur est un visiteur : il hérite des cas UC-01 à UC-06. UC-06 à UC-15 n'existent que dans la version complète.

## Classes

### Domaine du catalogue (commun au site et à l'API)

```mermaid
classDiagram
  class CatalogSnapshot {
    +int version
    +string generatedAt
  }
  class Profile {
    +string name
    +string role
    +string motto
    +string principle
  }
  class Project {
    +string id
    +string title
    +ProjectCategory category
    +boolean isFlagship
    +ProjectStatus status
    +AiRole aiRole
    +string problem
    +string repoUrl
  }
  class Decision {
    +string choice
    +string reason
  }
  class Tool {
    +string id
    +string label
    +ToolKind kind
  }
  class Skill {
    +string id
    +string label
    +SkillDomain domain
  }
  class DocumentMeta {
    +string id
    +string file
    +DocumentKind kind
    +string projectId
  }
  class InterviewRex {
    +string id
    +string targetRole
    +string selfAnalysis
    +string actionTaken
  }
  CatalogSnapshot "1" *-- "1" Profile
  CatalogSnapshot "1" *-- "0..*" Project
  CatalogSnapshot "1" *-- "0..*" Tool
  CatalogSnapshot "1" *-- "0..*" Skill
  CatalogSnapshot "1" *-- "0..*" DocumentMeta
  CatalogSnapshot "1" *-- "0..*" InterviewRex
  Project "1" *-- "0..*" Decision
  Project "0..*" --> "0..*" Tool : stack
  Skill "0..*" --> "1..*" Project : prouvé par
  DocumentMeta "0..*" --> "1" Project : appartient à
```

### Échanges et administration (API)

```mermaid
classDiagram
  class ContactMessage {
    +string id
    +string name
    +string email
    +string subject
    +string message
    +ContactStatus status
    +string ipHash
    +Date receivedAt
  }
  class AccessRequest {
    +string id
    +string organization
    +AccessStatus status
    +string ipHash
    +Date receivedAt
  }
  class AuditEntry {
    +string action
    +string entity
    +string entityId
    +Date at
  }
  class ExportRecord {
    +string id
    +string sha256
    +int projectCount
  }
  class Repositories {
    <<interface>>
    +string kind
    +ping() boolean
    +close()
  }
  class CatalogRepository {
    <<interface>>
    +getSnapshot(options) CatalogSnapshot
    +upsertProject(project, published)
    +deleteProject(id)
    +importSnapshot(snapshot)
  }
  class InboxRepository {
    <<interface>>
    +addContactMessage(message)
    +setContactStatus(id, status, at)
    +addAccessRequest(request)
    +setAccessStatus(id, status, at)
    +purgeIpFingerprints(before) int
  }
  class StatsRepository {
    <<interface>>
    +increment(day, type, target)
    +summary(from, to)
  }
  class AdminRepository {
    <<interface>>
    +findAdminByTokenHash(hash)
    +addAudit(entry)
    +recordExport(record)
  }
  Repositories *-- CatalogRepository
  Repositories *-- InboxRepository
  Repositories *-- StatsRepository
  Repositories *-- AdminRepository
  class MemoryRepositories
  class PostgresRepositories
  Repositories <|.. MemoryRepositories
  Repositories <|.. PostgresRepositories
  InboxRepository ..> ContactMessage
  InboxRepository ..> AccessRequest
  AdminRepository ..> AuditEntry
  AdminRepository ..> ExportRecord
```

### Accès aux données (site)

```mermaid
classDiagram
  class DataProvider {
    <<interface>>
    +mode
    +catalog() CatalogSnapshot
    +warmUp() boolean
    +sendEvent(event)
    +sendContact(form) SendResult
    +requestAccess(form) SendResult
  }
  class StaticProvider {
    +mode = static
  }
  class ApiProvider {
    +mode = full
    -string origin
    -int timeoutMs
    -int wakeTimeoutMs
  }
  DataProvider <|.. StaticProvider
  DataProvider <|.. ApiProvider
  StaticProvider ..> CatalogSnapshot : buildCatalogSnapshot
  ApiProvider ..> CatalogSnapshot : statique d'abord
```

## Séquences

### UC-06 : envoyer un message, serveur endormi

```mermaid
sequenceDiagram
  actor V as Visiteur
  participant S as Site (navigateur)
  participant R as Render
  participant A as API Fastify
  participant D as PostgreSQL (Neon)
  V->>S: ouvre la section Contact
  S->>R: GET /api/health (préchauffage)
  Note over R,A: service endormi : démarrage, environ une minute
  R->>A: démarre l'application
  A->>D: purge des empreintes de plus de 30 jours (RG-24)
  V->>S: remplit et envoie le formulaire
  S->>A: POST /api/v1/contact (JSON, sans cookie)
  A->>A: schéma JSON, limite de débit (RG-20, RG-23)
  alt piège rempli ou moins de 3 secondes (RG-22)
    A-->>S: 202 received (rien n'est enregistré)
  else message valide
    A->>A: empreinte salée de l'IP (RG-24)
    A->>D: INSERT message_contact (statut new)
    A-->>S: 202 received
  end
  S-->>V: « Message reçu. Je vous réponds par e-mail. »
```

### UC-07 et UC-11 : demander un code, puis l'envoyer

```mermaid
sequenceDiagram
  actor R as Recruteur
  participant S as Site
  participant A as API
  participant D as PostgreSQL
  actor Ad as Administrateur
  participant K as KeePassXC
  R->>S: envoie une demande (organisation obligatoire)
  S->>A: POST /api/v1/access-requests
  A->>D: INSERT demande_acces (pending)
  A-->>S: 202
  Ad->>A: GET /admin/access-requests?status=pending (Bearer)
  A->>D: empreinte du jeton valide, non révoquée, non expirée ?
  A-->>Ad: liste des demandes
  Ad->>A: PATCH statut accepted
  A->>D: UPDATE + journal_audit (RG-31)
  Ad->>K: génère un code, le range
  Ad->>Ad: encrypt-vault.mjs : ajoute le code au coffre, publie le site
  Ad->>R: envoie le code par e-mail (hors du site, RG-27)
  Ad->>A: PATCH statut code-sent (aucun code stocké, RG-25)
  R->>S: unlock code : déchiffrement local du coffre
```

### UC-13 : exporter le catalogue publié

```mermaid
sequenceDiagram
  actor Ad as Administrateur
  participant A as API
  participant D as PostgreSQL
  Ad->>A: POST /api/v1/admin/exports (Bearer)
  A->>D: lit le catalogue publié (RG-05)
  A->>A: restreint compétences, documents et outils aux projets publiés
  A->>A: JSON + empreinte SHA-256
  A->>D: INSERT export_statique, INSERT journal_audit
  A-->>Ad: 201 : snapshot, sha256, nombre de projets
  Ad->>Ad: compare avec dist/data/catalog.v1.json, reporte dans src/data si besoin
```

### Construction et import du catalogue

```mermaid
sequenceDiagram
  actor Ad as Administrateur
  participant G as GitHub Actions
  participant P as GitHub Pages
  participant N as Poste local
  participant D as PostgreSQL
  Ad->>G: push sur main
  G->>G: lint, tests, build (catalog.v1.json), tests navigateur
  G->>G: job server : tests sur PostgreSQL jetable
  Ad->>G: publication manuelle
  G->>P: dist/ (site + data/catalog.v1.json)
  Ad->>N: npm run db:migrate
  N->>D: migrations dans une transaction
  Ad->>N: npm run db:seed -- ../dist/data/catalog.v1.json
  N->>N: validateSnapshot (champs, références)
  N->>D: importSnapshot (transaction)
```

## Activité : envoi d'un formulaire

```mermaid
flowchart TD
  start([Ouverture du formulaire]) --> t0[Mémoriser l'heure d'ouverture]
  t0 --> fill[Le visiteur remplit les champs]
  fill --> check{Champs valides côté site ?}
  check -- non --> err[Message sous le champ, focus sur le premier champ invalide] --> fill
  check -- oui --> send[Envoi : bouton inactif, « Envoi… »]
  send --> wait{Réponse en moins de 5 s ?}
  wait -- non --> wake[Afficher « Le serveur se réveille »] --> resp
  wait -- oui --> resp{Réponse}
  resp -- 202 --> ok([Succès : « Message reçu »])
  resp -- 400 --> inv[« Un champ est invalide »] --> fill
  resp -- 429 --> rl([« Réessayez dans dix minutes »])
  resp -- délai dépassé --> to([« Le serveur n'a pas répondu »])
  resp -- réseau --> net([« Vérifiez votre connexion »])
```

## États

### Message de contact (RG-21)

```mermaid
stateDiagram-v2
  [*] --> new : POST /contact
  new --> read : lu
  new --> spam
  read --> handled : réponse envoyée par e-mail
  read --> spam
  handled --> archived
  archived --> [*]
  spam --> [*]
```

### Demande d'accès recruteur (RG-26)

```mermaid
stateDiagram-v2
  state "code-sent" as code_sent
  [*] --> pending : POST /access-requests
  pending --> accepted
  pending --> refused
  accepted --> code_sent : code envoyé par e-mail
  accepted --> refused
  code_sent --> expired : code retiré du coffre
  refused --> [*]
  expired --> [*]
```

### Projet : publication et avancement

```mermaid
stateDiagram-v2
  state Publication {
    [*] --> brouillon
    brouillon --> publie : PUT published=true
    publie --> brouillon : PUT published=false
  }
  state Avancement {
    state "in-progress" as in_progress
    [*] --> design
    design --> in_progress
    in_progress --> mvp
    mvp --> done
    mvp --> in_progress : nouvelle version
  }
```

L'avancement n'est pas imposé par le code : il décrit la réalité et ne s'affiche que s'il est confirmé (RG-12). La publication, elle, est appliquée par l'API (RG-05).

## Composants

```mermaid
flowchart LR
  subgraph Navigateur
    UI["Composants React"] --> DP["DataProvider"]
    UI --> Vault["Coffre (Web Crypto)"]
    DP --> Cat["catalog.ts"]
    Cat --> Data["src/data"]
  end
  subgraph API["API Fastify"]
    Pub["routes/public"] --> Ports["repositories/ports"]
    Adm["routes/admin"] --> Ports
    Adm --> Exp["services/exportService"]
    Exp --> Ports
    Ports --> Mem["memory"]
    Ports --> Pg["postgres"]
    Pub --> Dom["domain : catalog, inbox"]
    Adm --> Dom
    Adm --> Sec["security/digest"]
  end
  DP -- "HTTPS, JSON" --> Pub
  Pg --> DB[("PostgreSQL")]
```

## Déploiement

```mermaid
flowchart TB
  subgraph Poste["Poste de l'administrateur"]
    KP["KeePassXC : jeton, codes, sel"]
    CLI["npm run db:migrate, db:seed, export:static"]
  end
  subgraph GH["GitHub"]
    Repo["Dépôt"] --> GA["GitHub Actions : build, server, deploy"]
    GA --> Pages["GitHub Pages : site + catalog.v1.json"]
  end
  subgraph Render["Render (offre gratuite)"]
    Svc["Service web Node 26 : API Fastify"]
  end
  subgraph Neon["Neon (offre gratuite)"]
    PG[("PostgreSQL 16, TLS")]
  end
  Browser["Navigateur du visiteur"] -->|HTTPS| Pages
  Browser -->|"HTTPS, version complète"| Svc
  Repo -->|"déploiement automatique de server/"| Svc
  Svc -->|"TLS vérifié"| PG
  CLI -->|TLS| PG
  KP -.-> CLI
```

## Matrice de traçabilité

| Exigence | Cas | Règles | Code | Tests |
|---|---|---|---|---|
| E4, E6 | UC-02 | RG-01, RG-11, RG-12 | `src/data/projects.ts`, `ProjectModal.tsx` | `src/data/catalog.test.ts`, `src/services/catalog.test.ts` |
| E5 | UC-05 | RG-25, RG-32 | `src/utils/cryptoVault.ts`, `scripts/encrypt-vault.mjs` | `scripts/vault.test.mjs` |
| E9 | UC-13 | RG-05, RG-29 | `src/services/catalog.ts`, `vite.config.ts`, `server/src/domain/catalog.ts` | `src/services/catalog.test.ts`, `server/test/postgres.test.ts` (aller-retour) |
| E10 | UC-01 à UC-04 | — | `src/services/dataProvider.ts` | `dataProvider.test.ts` (« garde le catalogue statique ») |
| E11 | UC-06, UC-07 | RG-20, RG-22, RG-23 | `server/src/routes/public.ts`, `schemas.ts` | `server/test/app.test.ts` |
| E12 | UC-09 à UC-12 | RG-21, RG-26, RG-30, RG-31 | `server/src/routes/admin.ts`, `domain/inbox.ts` | `server/test/app.test.ts`, `domain.test.ts` |
| E13 | UC-13 | RG-29 | `server/src/services/exportService.ts` | `server/test/app.test.ts` |
| E14 | UC-08 | RG-28 | `dataProvider.ts` (`refusesTracking`), `routes/public.ts` | `dataProvider.test.ts`, `app.test.ts` |
| E15 | UC-15 | RG-24 | `security/digest.ts`, `repositories/*`, `server.ts`, `scripts/purge.ts` | `app.test.ts`, `postgres.test.ts` |
| E16 | — | ADR-0010 | table `projet_traduction` | `server/test/model.test.ts` |
| E18 | — | — | `.github/workflows/deploy.yml` (job `server`) | Tous les tests de `server/test` |
| — | — | RG-03, RG-04, RG-08, RG-09 | contraintes du MPD, `validateSnapshot` | `postgres.test.ts`, `domain.test.ts` |
