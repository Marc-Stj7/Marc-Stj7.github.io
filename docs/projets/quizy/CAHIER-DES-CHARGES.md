# Cahier des charges — React Quiz / Quizy (version finale)

> **Version affichée dans ce portfolio :** seules les parties réalisées de Quizy sont présentées ici. Le document complet, avec ce qui est prévu, est dans le [dépôt public](https://github.com/Marc-Stj7/quizy-platform).

---

## 1. Présentation du projet

### 1.1 Contexte

React Quiz est né comme un **projet académique** de quiz en React (v1, phase 0). Il est devenu **Quizy**, un outil complet pour réviser et préparer des certifications, développé et maintenu par **un seul auteur**. Le projet met en pratique React, Node.js et les pratiques professionnelles d'ingénierie logicielle : Git, intégration et déploiement continus, DevSecOps, documentation d'architecture.

### 1.2 Objectifs

| # | Objectif | Mesure |
|---|----------|--------|
| O1 | **Réviser efficacement** : savoir *quoi* revoir et *pourquoi* on s'est trompé, pas seulement *combien* on sait | Matrice de maîtrise, « Je n'en savais rien » |
| O2 | **S'entraîner en conditions d'examen** : blueprint, durée, règles de l'épreuve réelle | Examens blancs strict et entraînement, indice de préparation |
| O3 | **Organiser des banques de questions** par domaine, cours, œuvre et section, en deux langues | Format v2, CLI Quizy, validation bloquante |
| O4 | **Démontrer une démarche professionnelle** sur un projet personnel | CI de sécurité complète, documentation d'architecture, releases taguées |

**Principe directeur :** chaque fonctionnalité doit servir l'apprentissage.

### 1.4 Hors périmètre

- Pas de reproduction de questions d'examens officiels : les banques sont des contenus d'entraînement rédigés par l'auteur.
- Pas d'application mobile native, pas de paiement, pas de publicité, pas de suivi analytique.
- Pas de prédiction officielle de réussite : l'indice de préparation est une indication d'entraînement (RG-67).

---

## 2. Exigences fonctionnelles

### 2.1 Contenus et banques

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-01 | Hiérarchie **Domaine → Cours → Œuvre → Section**, décrite dans `taxonomy.json` ; la structure doit exister avant l'import des questions (contrôle bloquant) | M | 1 | ✅ |
| EF-02 | Questions à 4 propositions, **bilingues** (EN et FR, au moins une langue complète), avec contexte, explication, difficulté, mots-clés | M | 1 | ✅ format |
| EF-03 | **Mots-clés** normalisés rattachés à un domaine, un cours ou une œuvre ; glossaire EN / FR | S | 1 | ✅ format |
| EF-04 | Banques livrées : 120 questions de la v1 (JavaScript, React, HTML et CSS, Culture générale) et CEH 312-50 (95 questions, 20 sections) | M | 1 | ✅ |
| EF-05 | **Examens** : organisme, code officiel, nombre de questions, durée, seuil, langues, règles de passage, **blueprint** pondéré | M | 1 | ✅ |
| EF-06 | **Examens blancs** complets ou partiels, mode **strict** ou **entraînement**, tirage pondéré et **reproductible** (graine), durée au prorata | M | 1 | ✅ |
| EF-07 | **Indice de préparation** sur les 3 derniers examens blancs éligibles (≥ 40 % des questions de l'examen) | S | 1 | ✅ |

### 2.2 Application web

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-10 | Choix d'une **catégorie** (une par cours, dont CEH) ou d'un **fichier importé**, puis réglages et résumé avant lancement | M | 0 | ✅ |
| EF-11 | Réglages : difficulté, nombre de questions, tranches, chronométrage, correction, présentation | M | 0 | ✅ |
| EF-12 | Présentations **Interactif** (énoncé et propositions ensemble) et **Lecture puis réponse** (énoncé seul, puis propositions) | M | 0 | ✅ |
| EF-13 | Correction **immédiate** ou **à la fin** | M | 0 | ✅ |
| EF-14 | **Tranches** (20 par défaut) et pause de 10 minutes au plus | M | 0 | ✅ quiz |
| EF-15 | Résultat : verdict selon le seuil (50 % par défaut), points et bonus, bilan par tranche, correction détaillée, **meilleurs scores** | M | 0 | ✅ |
| EF-16 | Page **Examens** : fiche d'examen et couverture de la banque, examens blancs, chrono global, grille de navigation, marque **« À revoir »** (`F`) | M | 2 | ✅ |
| EF-17 | Case **« Je n'en savais rien »** (`U`) et **validation en deux temps** | M | 2 | ✅ page Examens |
| EF-18 | **Matrice de maîtrise** (maîtrisé, par chance, confusion, lacune), score par section et par groupe du blueprint | M | 2 | ✅ page Examens |
| EF-19 | **Historique** local des 50 dernières sessions | S | 2 | ✅ page Examens |
| EF-24 | Thèmes clair, sombre et système ; charte Nextmux ; responsive de 360 à 1920 px | M | 0 | ✅ |

### 2.3 Données, import et export

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-30 | Horodatage ISO 8601 UTC (avec millisecondes) des sessions, réponses, pauses et exports | M | 0 | ✅ |
| EF-31 | Import **JSON** et **CSV** de questions, au format v2 **et** v1 (tableau nu, `version: 1`, CSV à en-têtes français) | M | 0-1 | ✅ |
| EF-32 | Export des questions et des résultats en JSON et CSV, protégé contre l'injection de formule ; le fichier de résultats JSON doit pouvoir être **réimporté**, avec un score **recalculé** (seuil de 50 % par défaut) | M | 0 | ✅ |

### 2.4 Ligne de commande Quizy (`qz`)

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-40 | Noms `quizy`, `qz`, `quiz-cli` ; Node.js seul, sans dépendance | M | 1 | ✅ |
| EF-41 | `validate` (fichier ou espace de travail complet), `taxonomy show` | M | 1 | ✅ |
| EF-42 | `exam list / show / blueprint show`, `simu-exam list / show / run / report`, résultats JSON v2 | M | 1 | ✅ |
| EF-43 | Commandes de structure : `init`, `domain`, `course`, `work`, `section`, `keywords` (cible `domain:`, `course:` ou `work:`), `taxonomy import` / `export`, `exam create` / `delete`, `exam blueprint set` / `remove`, `simu-exam create` / `delete`, `backup list` / `restore` ; les domaines, cours et œuvres sont créés **à l'avance** (EF-01) | M | 1 | ✅ Livré (#50, #51) |
| EF-44 | `import` et `export` de questions | M | 1 | ✅ Livré (#52) |

## 3. Exigences non fonctionnelles

| ID | Domaine | Exigence | Vérification | État à la v2.0.0 |
|----|---------|----------|--------------|------------------|
| ENF-01 | Confidentialité | Phases 0-2 : aucune donnée ne quitte l'appareil ; seul `bankService` lit des fichiers statiques | Règle Semgrep `quizy.privacy.fetch-outside-bank-service` | ✅ |
| ENF-02 | Sécurité | Démarche DevSecOps de [SECURITY.md](../SECURITY.md) : risques R1 à R31, codage sécurisé, CSP | CI : Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks, ZAP, Scorecard | ✅ CI verte sur `main` |
| ENF-03 | Chaîne d'approvisionnement | Actions épinglées par SHA, images Docker épinglées, SBOM CycloneDX à chaque release, Dependabot | [Guide CI/CD](security/GUIDE-CICD-SECURITE.md) | ✅ |
| ENF-06 | Qualité | Couverture ≥ 70 % global et ≥ 90 % sur `src/domain/` et `src/formats/` ; lint sans avertissement | `npm run coverage`, `npm run lint` | ✅ 273 tests, ≈ 96 % des lignes |
| ENF-07 | Portabilité | Web : Chrome, Firefox, Edge, Safari (2 dernières versions), 360 à 1920 px. CLI : Node.js 24 LTS (22 minimum) sur Windows, macOS, Linux | Job `test-cli` sur 3 OS × Node 22 / 24 | ✅ CLI |
| ENF-08 | Maintenabilité | `domain/` et `formats/` purs, partagés par le web et la CLI ; règles en tables extensibles | ESLint (`no-restricted-globals`, `no-restricted-imports`) | ✅ |
| ENF-09 | Dépendances | Aucune dépendance sans justification en PR ; mises à jour majeures traitées par un ticket dédié | Dependabot, `npm audit` | ✅ |
| ENF-10 | Traçabilité | Une tâche = un ticket = une branche = une PR ; releases taguées SemVer avec CHANGELOG | [Charte Git](../CONTRIBUTING.md) | ✅ |

---

## 4. Contraintes techniques

| Sujet | Choix | Référence |
|-------|-------|-----------|
| Front | React 18, Vite 7, React Router 7 (`HashRouter`), Tailwind CSS 4, police Manrope auto-hébergée | DAT §3, ADR-11 |
| Qualité | Vitest 4, React Testing Library, jsdom, ESLint 9, Prettier 3 | ADR-30 |
| Exécution | Node.js 24 LTS (22 minimum), npm 11 | ADR-29 |
| Formats | Format v2 (snake_case, bilingue) ; fichiers v1 toujours lisibles ; index de réponse dans l'ordre d'origine | ADR-15, ADR-16, [Formats](FORMATS-IMPORT-EXPORT.md) |

---

## 5. Organisation

- **Un seul auteur**, qui tient tous les rôles ([Plan projet §1](PLAN-PROJET.md#1-rôles-et-responsabilités)).
- **Méthode :** Scrum allégé, sprints d'une semaine, tableau Kanban GitHub Projects.
- **Git :** `main` (stable) et `develop` (intégration) protégées ; branches `feature/`, `fix/`, `docs/`, `chore/` ; Conventional Commits en français ; squash vers `develop`, merge commit pour une release vers `main`.
- **Relecture :** auto-relecture à froid de chaque PR ([CONTRIBUTING §5, étape 6](../CONTRIBUTING.md#étape-6--auto-relecture-à-froid)) ; aucune approbation exigée, car GitHub ne permet pas d'approuver sa propre PR.
- **Contrôles obligatoires avant fusion :** `lint`, `test`, `test-cli`, `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, `analyze` ([réglages §8](settings_devsecops.md#8-rendre-la-ci-obligatoire)).

---

## 6. Livrables

| Livrable | Emplacement | État |
|----------|-------------|------|
| Application web | `src/`, publiée sur GitHub Pages | ✅ v2.0.0 |
| CLI Quizy | `cli/` | ✅ création, import, export, validation, examens blancs |
| Banques et taxonomie | `public/banks/` | ✅ 6 fichiers valides |
| Tests automatisés | `tests/` | ✅ 273 tests |
| Pipeline CI/CD et sécurité | `.github/workflows/`, `.semgrep/`, `.zap/`, `trivy.yaml`, `.gitleaks.toml` | ✅ |
| Infrastructure | `infra/` (Dockerfiles, Compose, OpenTofu) | ✅ décrite, non déployée |
| SBOM CycloneDX | Attachés à chaque release GitHub | ✅ |
| Documentation fonctionnelle | CDC (ce document), [DAF](DAF.md), [Wireframes](WIREFRAMES.md), [Guide](GUIDE-UTILISATION.md) | ✅ |
| Documentation de sécurité | [SECURITY.md](../SECURITY.md), [dossier de sécurité](security/README.md) : outils et SBOM, guide CI/CD, modèle de menaces, 6 runbooks, 10 playbooks, Architecture as Code | ✅ |
| Gestion de projet | [Plan projet](PLAN-PROJET.md), [Charte Git](../CONTRIBUTING.md), [réglages GitHub](settings_devsecops.md), [CHANGELOG](../CHANGELOG.md) | ✅ |

---

## 8. Critères de recette

| # | Critère | État à la v2.0.0 |
|---|---------|------------------|
| R-02 | Un examen blanc se tire à l'identique avec la même graine et la même banque | ✅ (tests du domaine et de la CLI) |
| R-04 | La même banque est **créée avec la CLI** puis jouée dans le web, sans conversion | ✅ création en CLI (EF-43, EF-44), puis lecture par le web : `tests/cli/importExport.test.js` |
| R-05 | Un fichier de résultats retouché à la main ne peut pas afficher un faux « Réussi » | ✅ (réimport recalculé) |
| R-07 | CI verte sur `main` : aucun résultat bloquant de Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks et ZAP | ✅ ; exception EX-003 (nginx) close le 13/12/2026 |
| R-08 | Couverture ≥ 70 % global et ≥ 90 % sur `domain/` et `formats/` | ✅ ≈ 96 % des lignes |

---

## 9. Risques projet

Les risques de sécurité (R1 à R31) sont dans [SECURITY.md §3](../SECURITY.md#3-analyse-des-risques).

| Risque | Probabilité | Impact | Mesure |
|--------|:-----------:|:------:|--------|
| Charge de travail d'une seule personne | Élevée | Moyen | Priorisation MoSCoW, jalons courts, automatisation plutôt que contrôles manuels |
| Erreur non vue faute de second relecteur | Moyenne | Élevé | Auto-relecture à froid, tests obligatoires, CI de sécurité bloquante |
| Dépendance vulnérable ou compromise | Moyenne | Élevé | Dependabot, `npm audit`, Trivy, actions épinglées par SHA ([RB-03](security/runbooks/RB-03-dependance-vulnerable.md)) |
| Mise à jour majeure qui casse le build | Moyenne | Moyen | Majeures ignorées par Dependabot, traitées par un ticket dédié (D19) |
| Contenu de banque erroné | Moyenne | Moyen | Validation bloquante, relecture du fond et de la traduction |
| Perte de travail | Faible | Élevé | Push quotidien, dépôt distant, sauvegarde personnelle |

---

## 10. Arbitrages entre les sources

| Sujet | Sources en désaccord | Choix retenu | Règle |
|-------|---------------------|--------------|-------|
| Seuil de réussite | CDC et DAF : 50 % · Prototype CEH : 70 % | **50 % par défaut**, surchargeable par l'œuvre, l'examen ou le fichier. La banque CEH déclare 70 %. | RG-13 |
| Modifier une réponse | DAF : impossible · Prototype : possible en examen | Correction immédiate : figée après validation. Correction à la fin : modifiable jusqu'à la clôture de la tranche. | RG-08 (modifiée) |
| Validation | DAF : un clic = réponse · CDC : `Entrée` pour valider | **Deux temps** (choisir, puis valider) pour cocher « Je n'en savais rien » avant la correction. | RG-39 |
| Catégories | DAF : 4 catégories · CDC : domaine / cours / œuvre | Une catégorie v1 devient un **cours** ; ajout du niveau **section**. | RG-31 |
| Format | DAF : v1 · CDC : bilingue snake_case | **Format v2** ; les fichiers v1 restent lisibles. | ADR-15 |
| Horodatage | Secondes · millisecondes | Export **avec millisecondes** ; l'import accepte les deux. | RG-30 |
| Limites d'import | DAF : 1 Mo, 500 questions | **2 Mo, 1 000 questions**. | RG-21 |
| Historique | Top 10 · dernières tentatives | Les deux : top 10 par catégorie et 50 dernières sessions. | RG-10, RG-45 |

---

## 11. Décisions validées

| # | Décision | Date |
|---|----------|------|
| D1 | Validation en deux temps (RG-39) | 29/11/2026 |
| D2 | Banques en fichiers JSON dans `public/banks/` (ADR-14) | 29/11/2026 |
| D3 | Limites d'import à 2 Mo / 1 000 questions | 29/11/2026 |
| D4 | Difficulté par défaut *moyen* (RG-14) | 29/11/2026 |
| D8 | CLI nommée **Quizy**, alias `qz` et `quiz-cli` (ADR-23) | 29/11/2026 |
| D9 | Examens et examens blancs (RG-60 à RG-69) | 29/11/2026 |
| D10 | Dépôt public ; Gitleaks lancé en binaire | 29/11/2026 |
| D12 | Documentation de sécurité et fichiers de configuration prêts à l'emploi | 29/11/2026 |
| D13 | Dossier de sécurité réalisé par l'auteur ; auto-relecture à froid | 29/11/2026 |
| D14 | Projet **académique et personnel**, un seul auteur : aucune approbation exigée, pas de `CODEOWNERS` | 30/11/2026 |
| D15 | L'interface v1 devient l'interface principale ; l'interface du socle devient la page **Examens** | 30/11/2026 |
| D16 | `public/banks/` est la **source unique** des questions : les 120 questions v1 sont converties au format v2 | 30/11/2026 |
| D17 | Actions GitHub épinglées par SHA ; `aquasecurity/trivy-action` jamais en dessous de v0.35.0 (incident GHSA-69fq-xp46-6x23) | 30/11/2026 |
| D18 | Le DAST ne bloque que sur les règles ZAP classées `FAIL` ; les avertissements restent dans le rapport | 30/11/2026 |
| D19 | Mises à jour **majeures** npm ignorées par Dependabot, traitées par un ticket dédié | 01/12/2026 |

---
