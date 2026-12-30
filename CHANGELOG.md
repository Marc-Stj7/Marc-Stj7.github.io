# Journal des modifications

Ce fichier suit les évolutions notables de **theportfolio**.

## Non publié

### Ajouté (30/12/2026 : CI/CD)
- Deux contrôles à chaque pull request : recherche de secrets (gitleaks) et analyse des images Docker (Trivy, exécution sans root). La publication les attend.
- Images : correctifs de l'image de base, npm retiré de l'image de l'API, documents de projets ajoutés à l'image du site.
- `SECURITY.md` : signalement privé des failles.

### Ajouté (30/12/2026 : Quizy en ligne)
- Bouton « Ouvrir Quizy » dans la fiche du projet et lien en bas de page.

### Modifié (30/12/2026 : bascule de l'en-tête)
- Au défilement, la barre de navigation glisse par-dessus la bannière et la remplace ; les deux reviennent en haut de page. Le logo ramène tout en haut, bannière comprise. En mouvement réduit, la bannière défile simplement.

### Modifié (30/12/2026 : commandes du terminal)
- Un registre unique décrit les commandes. Chacune est essayée avant d'être annoncée : sans contenu ou en erreur, elle disparaît de l'aide, des boutons et du terminal, et revient seule dès qu'elle répond. `rex` est donc masquée pour le moment.

### Ajouté (30/12/2026 : principes de sécurité)
- Accueil : un nuage protégé au-dessus du terminal, avec confidentialité, intégrité, disponibilité, authentification et non-répudiation en orbite. Un tour en 30 secondes ; pause au survol, par un bouton et hors de l'écran ; immobile en mouvement réduit. Dessiné en code, sans nouvelle bibliothèque.

### Ajouté (29/12/2026 : cypki et SmartMaterio)
- cypki : présentation technique lisible dans le site, architecture, choix de sécurité et leçons, d'après le document de l'auteur.
- SmartMaterio : trois captures de plus, recadrées sur l'application seule.

### Ajouté (29/12/2026 : couleurs et apparition)
- Bouton rond dans la barre de navigation : trois palettes au choix du visiteur, gardées d'une visite à l'autre.
- Apparition douce des sections et des cartes au premier passage, sans bibliothèque ; coupée en mouvement réduit et à l'impression.

### Modifié (29/12/2026 : page allégée)
- Normes : ISO 27005 (référentiel de l'analyse de risques) et ISO 27001 présentées comme étudiées en BTS, sans certification ; ISO 27002 retirée des compétences et citée seulement comme prochaine norme à apprendre.
- Usage de l'IA : agents IA, LLM et harnais, sans nom de produit.
- Documents : une carte par projet, qui ouvre un dossier rangé par thème. Huit documents de Quizy ajoutés depuis son dépôt public, limités à ce qui est réalisé. Les liens entre documents d'un même projet se suivent.
- Textes : nouvelle accroche et nouveau principe ; la page se conclut par « Travaillons ensemble » (développer, sécuriser, automatiser, avec une preuve pour chacun) et un appel au contact.
- Même style de carte dans toutes les sections. Accueil : texte plus large, terminal plus petit.
- Analyse de risques : étude de cours selon ISO 27005, reliée à STRIDE et au threat modeling ; la fiche précise que ce n'est pas une certification.
- Méthode : quatre cartes, avec security by design, shift left et threat modeling ; chaque étape dit ce que la sécurité y apporte.
- Projets : 3 projets phares et 4 autres d'abord, le reste à la demande ; illustrations répétées retirées des cartes. Compétences : la liste de projets de chacune s’ouvre par le filtre. Documents : seulement ce qui se lit. Piliers et bouton du manifeste retirés.
- Défilement : plus de calque permanent par projet.
- EBIOS RM remplacé par analyse de risques, threat modeling et ISO 27005, à la demande de l'auteur ; aucune certification revendiquée sur ce sujet.
- Lien « Vérifier » à côté de la certification AFP-PE. Linux, Git et GitHub ajoutés à la bannière.

### Ajouté (29/12/2026 : identité MARCODY)
- Bannière au-dessus de la navigation, dessinée en code (nom, icônes des technologies nommées au survol, boucle DevOps ; réduite au nom sur mobile), emblème M-C et MARCODY à la place de `~/theportfolio`, nouvelle favicon et image de partage.
- Barre de navigation d'après la maquette MARCODY : pleine largeur et alignée sur le contenu, trait bleu et or, icônes, bouton « Me contacter », menu mobile utilisable au clavier.
- Palette bleu nuit et or, relevée sur le logo. Test des contrastes sur trois palettes.
- Bouton « Accès recruteur » masqué tant que le coffre ne contient pas les vraies coordonnées (`src/data/release.ts`).

### Modifié (28/12/2026 : réponses de l'auteur)
- cypki, vérifié dans son code : dates, Maven, Bouncy Castle, décisions, extrait de code, livrables. Spring Boot retiré (le module serveur ne contient pas encore de code) et rôle de l'IA masqué jusqu'à confirmation. Le terminal affiche l'aide réelle ; `cypki status` et `cypki verify`, qui n'existent pas dans l'outil, sont retirées.
- Orchestrateur PKI réécrit d'après son code : script Bash et OpenSSL, avec registre et CRL (et non une API Spring Boot avec base SQL). Première version de février 2026 perdue, reconstruite en décembre 2026 : la fiche le dit. 16 projets ; compétences SQL, Docker et Java ajustées.
- Accroche : ouvert aux stages, emplois et missions freelance (accueil, description de la page, image de partage).
- « Gestion scolaire en terminal » devient CentreExamens, d'après son code : fonctions, décisions, Maven, version de juillet 2025.
- Bloc « Retour d'expérience » dans la fiche projet (`src/data/retrospectives.ts`) : erreurs trouvées, correctifs et suite prévue pour CentreExamens.
- SmartMaterio, d'après son code : location de matériel audiovisuel, Angular 18 (et non 19), décisions, sécurité, travail de groupe, deux vraies captures recadrées et relues.
- Contact public : lien LinkedIn à l'accueil et en bas de page.
- Interface animée : icône par projet, apparition au défilement, filtres fluides, trait de lecture, section en cours, pipeline tracé, terminal ligne par ligne. Sans nouvelle dépendance, coupé en mouvement réduit.
- Orchestrateur PKI : projet personnel ; préparation (exercices et examens de PKI) racontée ici et dans la fiche cypki.
- Parcours : ECPI Dakar, certification AFP-PE et son lien de vérification. Langue ajoutée : anglais technique.
- Quizy (personnel), gestion scolaire (S2, MVP), EcoPoint (S3), tests d'intrusion (académique), gestionnaire de notes (React, MVP), mini cyber range et SmartMaterio précisés.

### Corrigé (27/12/2026 : relecture complète)
- Fiches projet : un fait non confirmé est masqué au lieu d'afficher « À compléter » (RG-01, RG-12).
- BookHouse retiré du catalogue tant que son sujet et ses technologies ne sont pas connus : 16 projets.
- Quatre images de test retirées ; le contrôle strict des captures est lancé avant toute publication.
- Compétences : la chaîne SAST, SCA, secrets, DAST n'est plus attribuée à theportfolio ; libellés Angular et documentation ramenés à ce que les projets prouvent.
- Orchestrateur PKI : PKI et X.509 ajoutés à la pile ; CRL et OCSP retirés du diagramme tant qu'ils ne sont pas confirmés.
- Bouton Retour du navigateur : il ferme la fiche ou le document au lieu de quitter le site.
- Pied de page : liens vers GitHub, le dépôt et `infra/`. Référencement : URL canonique, image de partage et JSON-LD `Person`.
- API : la limite de 60 requêtes d'administration par minute compte aussi les jetons refusés ; `TRUST_PROXY` recommandé à `1`, plus jamais `true`.
- `npm run token:hash` affiche les deux `INSERT` annoncés par la documentation ; jours de la semaine corrigés dans le planning.

### Ajouté (26/12/2026 : captures d'écran et corrections de l'API)
- **Captures d'écran** : bloc « Captures » dans la fiche projet (`src/data/screenshots.json`, `public/captures/<projet>/`). Règles contrôlées par `npm run captures:check`, `npm test` et la CI : PNG, WebP, JPEG seulement (type lu dans les octets), 500 Ko par fichier et 2 Mo par projet, 6 par projet, 960–2 560 × 540–1 600 px, proportions 1,2–2,4, dimensions déclarées exactes, EXIF interdit, `alt` et légende obligatoires, `reviewed: true` pour une vraie capture, aucun fichier orphelin. Quatre images de test (`placeholder`) étiquetées « Image de test » ; `-- --strict` les refuse avant la mise en ligne. 36 tests.
- API : `TRUST_PROXY` accepte le nombre de proxys de confiance (ex. `1`), plus sûr que `true`.
- Dependabot couvre `server/` (npm et Docker) ; `.nvmrc` (Node 26) ; `@types/node` de l'API aligné sur le site.

### Corrigé (26/12/2026 : API)
- Champs composés d'espaces : `name`, `subject`, `organization` exigent un caractère visible ; `message` (10 caractères) et `organization` (2) sont vérifiés après `trim()`. Réponse 400, rien n'est enregistré.
- `GET /api/v1/admin/stats` avec `from` > `to` renvoie 400 au lieu d'une liste vide.
- `infra/nginx.full.conf` : les en-têtes de sécurité sont aussi envoyés sur `/api/` quand c'est nginx qui répond (413, 502, 504), sans doublon avec ceux de l'API.
- `server/scripts/migrate.ts` : le garde d'exécution normalise le chemin (`path.resolve`), donc il marche aussi avec un chemin relatif.

### Ajouté (26/12/2026 : illustrations)
- Cinq illustrations SVG schématiques (`public/illustrations/`), une par catégorie de projet, affichées sur les cartes des projets phares et en tête de chaque fiche. Décoratives (`alt=""`), sans texte ni chiffre, servies par le site (la CSP `img-src 'self'` reste inchangée). Un test vérifie que chaque catégorie a son fichier (`src/data/illustrations.test.ts`).

### Ajouté (21/12/2026 : deux versions, un catalogue)
- **Version complète** facultative : API Fastify 5 et PostgreSQL dans `server/` (contact, demandes de code recruteur, statistiques anonymes, administration par jeton, journal d'audit, export du catalogue avec empreinte SHA-256, purge des empreintes IP après 30 jours). 68 tests, dont une base PostgreSQL réelle et un test qui compare le MLD documenté au schéma SQL ; job `server` dans la CI.
- Catalogue commun `dist/data/catalog.v1.json`, produit au build (`src/services/catalog.ts`, extension Vite `catalog-json`) et importé par `npm run db:seed`.
- Couche d'accès aux données du site (`src/services/dataProvider.ts`) : fournisseur statique, ou fournisseur API avec délais, préchauffage, causes d'échec et respect de Do Not Track ; choisi par `VITE_API_URL`.
- CSP calculée (`src/utils/csp.ts`) : l'origine de l'API s'ajoute à `connect-src` seulement en version complète.
- Docker : `server/Dockerfile`, `infra/docker-compose.full.yml`, `infra/nginx.full.conf` (relais `/api/`), non testés faute de Docker dans l'environnement de rédaction.
- Documents : [13-modele-donnees.md](docs/13-modele-donnees.md) (MCD, MLD, MPD, dictionnaire), [14-uml.md](docs/14-uml.md), [15-hebergement-gratuit.md](docs/15-hebergement-gratuit.md), [identity.md](docs/identity.md), [ui.ux.md](docs/ui.ux.md), ADR-0006 à ADR-0010 ; CDC, DAF (cas d'utilisation, règles RG-01 à RG-32), DAT et wireframes réécrits.
- Contenu aligné sur le profil : 17 projets aux noms précis (dont cypki, Laboratoire SOC, tests d'intrusion, EBIOS RM, SmartMaterio, EcoPoint, Quizy), catégorie « Sécurité opérationnelle », domaine « Gouvernance et risques », champ `status` (avancement), principe de gouvernance « Sans normes, c'est la dérive. ».

### Corrigé
- Image Docker du site : les documents de `docs/` (sauf `05-contenu.md`) sont désormais copiés dans le contexte de build ; ils manquaient, et l'ouverture d'un document échouait dans l'image.
- Tests navigateur : le contrôle « projet sans document » attend la raison confirmée de cypki (dépôt privé).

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
