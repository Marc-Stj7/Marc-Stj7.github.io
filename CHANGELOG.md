# Journal des modifications

Ce fichier suit les évolutions notables de **theportfolio**.

## Non publié

### Ajouté
- Documentation de tests et cahier de recette ([docs/09-tests-recette.md](docs/09-tests-recette.md)).
- Runbook de déploiement et d'exploitation ([docs/10-deploiement.md](docs/10-deploiement.md)).
- Documentation du pipeline CI/CD et des écarts sécurité ([docs/11-cicd.md](docs/11-cicd.md)).
- Décisions d'architecture formalisées ([docs/adr/README.md](docs/adr/README.md), ADR-0001 à ADR-0005).
- Gabarit versionné [docs/05-contenu.example.md](docs/05-contenu.example.md), [CONTRIBUTING.md](CONTRIBUTING.md) et `CHANGELOG.md`.

### Modifié
- Projets : champ optionnel `dates` (début, fin du MVP, fin, au mois près), affiché sur les cartes et dans la fiche (« À compléter » tant que rien n'est confirmé), avec test de validité et d'ordre.
- Rubrique Documents refaite en cartographie des projets : un clic révèle les documents lisibles ou la raison de leur absence (`documentsAbsence`, livrables existants rappelés). Chaque document appartient à un seul projet. Ajout des centres d'intérêt.
- Lecture des documents dans le site : bouton « Visualiser » (section Documents et fiches projet), analyseur Markdown maison sans HTML brut ni nouvelle dépendance, sommaire, tableaux et diagrammes Mermaid, chargés à la demande (`?doc=`).
- Sections Compétences (filtre des projets par compétence, `?competence=`) et Langues ; liens dans les deux sens entre fiches et compétences ; nouveau projet « theportfolio » dont les documents existent réellement ; animation d'ouverture des fenêtres (coupée si l'utilisateur réduit les animations).
- Formats de description : registre d'outils (`src/data/tools.ts`), compétences prouvées par des projets (`src/data/skills.ts`), `Project.stack` en identifiants d'outils, rubrique « Compétences démontrées » dans la fiche, test de cohérence `catalog.test.ts` et guide [docs/12-formats-donnees.md](docs/12-formats-donnees.md).
- Projets : « Gestion scolaire » classé académique (Java, MySQL, MVC, DAO) ; DiscoveryOfCSS classé personnel ; test contre les titres génériques (3 titres encore à préciser : Projets Angular, Projets PHP, Scripts SysAdmin).
- CI : les tests navigateur (`e2e/site.e2e.mjs`) s'exécutent après le build, avec le Chrome préinstallé de `ubuntu-24.04`.
- Projets : champs `origin` (académique, de diplôme, personnel) et `semester`, badge sur les fiches, ligne « Cadre » dans la modale et filtre `?type=`. Le filtre n'apparaît qu'une fois au moins un projet classé ; aucun projet n'est classé tant que le cadre n'est pas confirmé.
- Profil : mention « Recherche un stage de fin d'études » et du diplôme « BTS Cybersécurité (Sénégal) » (accueil, `whoami`, description de la page).
- Accueil : titre « Étudiant en Software et DevSecOps Engineering » placé au-dessus de la description et du terminal (pleine largeur).
- Tests navigateur versionnés (`e2e/site.e2e.mjs`, commande `npm run e2e`) avec la dépendance de développement `playwright`.
- Profil : titre « Étudiant ingénieur, Software & DevSecOps », nom et mention « dernière année du cycle ingénieur » (accueil, terminal `whoami`, titre de page, métadonnées, docs).
- Coffre recruteur : une même validation envoyée deux fois n'affiche plus « Code non reconnu » ; le code tapé dans le terminal est masqué par un champ de type mot de passe (au lieu de `-webkit-text-security`).
- CI : machine épinglée sur `ubuntu-24.04` (au lieu de `ubuntu-latest`) et ajout de `.github/dependabot.yml` (npm, GitHub Actions, Docker, chaque semaine).
- Mise à jour de [docs/README.md](docs/README.md), [README.md](README.md), [docs/03-dat.md](docs/03-dat.md) (arborescence réelle, Node 26, permissions CI, `base`, MCD/MLD/MPD sans objet, parité CSP) et [docs/04-wireframes.md](docs/04-wireframes.md) (palette, polices et contrastes WCAG mesurés).

## `70f8eee` — Version initiale

### Ajouté
- Application statique React 19, TypeScript 6 strict, Tailwind CSS 4 et Vite (accueil, terminal interactif, pipeline d'ingénierie, catalogue de 8 projets avec modale et Mermaid chargé à la demande, veille R&D, section REX masquée tant que vide).
- Coffre recruteur par chiffrement d'enveloppe (PBKDF2 600 000 itérations, AES-256-GCM) et script `scripts/encrypt-vault.mjs`.
- Tests unitaires et de compatibilité (`commands.test.ts`, `projectUrl.test.ts`, `scripts/vault.test.mjs`).
- Génération automatique de `dist/sbom.json` (CycloneDX) via `postbuild`.
- Infrastructure conteneurisée durcie (`infra/Dockerfile`, `infra/docker-compose.yml`, `infra/nginx.conf`).
- Workflow GitHub Actions (`.github/workflows/deploy.yml`) avec actions épinglées par SHA et publication manuelle sur GitHub Pages.
- Spécifications initiales (`docs/01-cdc.md` à `docs/08-skills.md`).
