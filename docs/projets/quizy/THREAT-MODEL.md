# 🎯 Modèle de menaces — React Quiz

> **Version affichée dans ce portfolio :** seules les parties réalisées de Quizy sont présentées ici. Le document complet, avec ce qui est prévu, est dans le [dépôt public](https://github.com/Marc-Stj7/quizy-platform).

---

## 1. Méthode en 4 questions

1. **Que construit-on ?** Diagrammes de flux de données avec leurs frontières de confiance (§3).
2. **Qu'est-ce qui peut mal tourner ?** Pour chaque élément du diagramme, on passe en revue les 6 catégories STRIDE (§4, §5).
3. **Que fait-on contre ?** Une mesure par menace, rattachée à un risque de [SECURITY.md](../../SECURITY.md) (R1 à R31).
4. **A-t-on bien travaillé ?** Chaque mesure a un moyen de vérification : test, règle d'outil, revue (§7).

| Lettre STRIDE | Menace | Propriété violée |
|---------------|--------|------------------|
| **S** — Spoofing | Usurpation d'identité | Authentification |
| **T** — Tampering | Altération | Intégrité |
| **R** — Repudiation | Répudiation | Traçabilité |
| **I** — Information disclosure | Fuite d'information | Confidentialité |
| **D** — Denial of service | Déni de service | Disponibilité |
| **E** — Elevation of privilege | Élévation de privilèges | Autorisation |

**Cotation :** probabilité (1 faible, 2 moyenne, 3 élevée) × impact (1 faible, 2 moyen, 3 élevé) = score de 1 à 9. **≥ 6 : mesure obligatoire avant la mise en production** ; 3-4 : mesure prévue dans la phase ; ≤ 2 : accepté et suivi.

---

## 2. Actifs à protéger

| Actif | Phase | Confidentialité | Intégrité | Disponibilité |
|-------|-------|:---:|:---:|:---:|
| Code source et pipeline CI/CD | 0-3 | Moyenne (dépôt public, mais secrets CI) | **Élevée** | Moyenne |
| Résultats exportés, historique local | 0-2 | Moyenne (personnelle) | Moyenne | Faible |

---

## 3. Flux de données

### 3.1 Une application sans serveur

```mermaid
flowchart LR
  subgraph TB1["Frontière 1 — poste de l'apprenant (non fiable)"]
    U((Apprenant))
    subgraph BR["Navigateur"]
      SPA[SPA React]
      LS[(localStorage :<br/>historique, scores, thème)]
    end
    F[/Fichier importé<br/>JSON · CSV/]
    X[/Fichier exporté<br/>JSON · CSV · MD/]
  end
  subgraph TB2["Frontière 2 — GitHub (hébergeur)"]
    GP[GitHub Pages<br/>dist/ + public/banks/]
    REPO[(Dépôt Git<br/>code + banques)]
    CI[GitHub Actions]
  end
  subgraph TB3["Frontière 3 — poste de l'auteur"]
    A((Auteur))
    CLI[Quizy · qz]
    WS[(Espace de travail<br/>public/banks/)]
  end
  U -- clavier, souris --> SPA
  SPA <-- lecture / écriture --> LS
  F -- FileReader --> SPA
  SPA -- Blob --> X
  GP -- HTTPS : HTML, JS, banques --> SPA
  A --> CLI <--> WS
  WS -- git push / PR --> REPO
  REPO --> CI -- déploiement --> GP
```

### 3.3 Points d'entrée

| ID | Point d'entrée | Phase | Qui peut l'atteindre |
|----|----------------|-------|----------------------|
| EP1 | Fichier importé (questions, résultats) | 0-3 | Toute personne qui transmet un fichier à l'apprenant |
| EP2 | `localStorage` | 0-2 | Extensions du navigateur, scripts de la même origine, l'apprenant lui-même |
| EP3 | Banques servies par GitHub Pages | 0-2 | Toute personne qui obtient une fusion sur `main` |
| EP4 | Fichiers lus par Quizy (`qz import`, `taxonomy import`) | 1-2 | Toute personne qui transmet un fichier à l'auteur |
| EP5 | Pull Request (code, workflows, banques) | 0-3 | Tout compte GitHub (dépôt public) |
| EP6 | Routes de l'API `/api/v1/*` | 3 | Internet, via nginx |
| EP7 | Lien d'accès `/links/:token` | 3 | Toute personne qui possède le lien |
| EP8 | Retour SSO (OIDC) | 3 | Fournisseur d'identité, navigateur |

---

## 4. Menaces

| ID | Élément | STRIDE | Menace | P | I | Score | Mesure | Risque |
|----|---------|--------|--------|:-:|:-:|:-:|--------|--------|
| T01 | Fichier importé (EP1) | **T** | Fichier de questions piégé : texte contenant du HTML ou du JavaScript | 2 | 2 | 4 | Affichage via JSX ; seul le code en ligne est interprété, par découpage de chaîne | R3, R8 |
| T02 | Fichier importé | **D** | Fichier de 500 Mo ou de 100 000 questions qui fige l'onglet | 2 | 1 | 2 | Taille (2 Mo) et nombre (1 000) vérifiés **avant** lecture | R8 |
| T03 | Fichier de résultats | **T** | Résultat modifié pour afficher « Réussi » | 3 | 1 | 3 | Score, verdict, maîtrise et blueprint **recalculés** à l'import | R9 |
| T05 | `localStorage` (EP2) | **T** | Historique ou scores altérés, JSON invalide qui fait planter l'application | 3 | 1 | 3 | Validation champ par champ, liste vide si illisible | R4 |
| T06 | Banques (EP3) | **T** | Mauvaise réponse ou contenu inapproprié introduits dans une banque | 1 | 2 | 2 | PR relue (contenu + traduction), `validate:banks` en CI | R12 |
| T07 | Banques | **I** | Bonnes réponses lisibles dans les fichiers servis, examen blanc « trichable » | 3 | 1 | 3 | **Accepté** : l'application autonome sert à s'entraîner (SECURITY.md §2) | R17 |
| T08 | Export CSV | **T** | Cellule `=HYPERLINK(...)` exécutée dans un tableur | 1 | 2 | 2 | Préfixe `'` sur `= + - @` et tabulation | R10 |
| T09 | Export Markdown | **T** | Lien ou image distante insérés via une question | 1 | 1 | 1 | Échappement Markdown | R16 |
| T10 | Quizy (EP4) | **T** / **E** | Fichier ou code qui fait écrire hors de l'espace de travail (`../`, lien symbolique) | 1 | 3 | 3 | Chemins résolus et vérifiés sous la racine ; noms dérivés des codes | R13 |
| T11 | Quizy | **T** | Séquences ANSI dans une question : terminal trompé | 1 | 2 | 2 | Caractères de contrôle supprimés à l'affichage | R14 |
| T12 | Quizy | **D** | Deux écritures simultanées corrompent `taxonomy.json` | 1 | 2 | 2 | Écriture atomique + verrou `.quizy.lock` | R15 |
| T14 | PR (EP5) | **T** / **E** | PR qui modifie un workflow pour voler des secrets ou déployer du code malveillant | 2 | 3 | **6** | Pas de `pull_request_target` ; permissions minimales ; secrets dans des environnements protégés ; PR obligatoire et CI bloquante sur `.github/` ; auto-relecture à froid | R5, R6 |
| T15 | Dépendances npm | **T** / **E** | Paquet compromis ou *typosquatting* exécuté en CI ou livré au navigateur | 2 | 3 | **6** | `npm ci` + lockfile, `npm audit`, Trivy, Dependabot, politique d'ajout, `--ignore-scripts` à tester | R1 |
| T16 | Dépôt | **I** | Secret committé (jeton, clé) | 2 | 3 | **6** | Gitleaks en pré-commit et en CI, push protection GitHub, runbook RB-01 | R2 |
| T17 | GitHub Pages | **S** | Faux site imitant l'application (hameçonnage) | 1 | 1 | 1 | Accepté ; adresse officielle dans le README | — |

---

## 7. Vérification des mesures

| Mesure | Vérification |
|--------|--------------|
| Affichage via JSX, pas de HTML | Règle Semgrep `quizy.react.dangerously-set-inner-html` ; CodeQL `js/xss` |
| Recalcul des résultats importés | Test Vitest : fichier avec `passed: true` falsifié → verdict recalculé |
| Limites d'import | Test Vitest avec un fichier de 2,1 Mo et un de 1 001 questions |
| Chemins Quizy | Test : `--out ../../etc` refusé ; règle Semgrep `quizy.cli.unchecked-path` |
| Pipeline | OpenSSF Scorecard ≥ 8 sur `Token-Permissions`, `Dangerous-Workflow`, `Pinned-Dependencies` |
| IaC | `trivy config` sans résultat haut ou critique |

---
