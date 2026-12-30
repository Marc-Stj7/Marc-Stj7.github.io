# 🔐 Charte DevSecOps — Plan d'Assurance Sécurité (PAS)

> **Version affichée dans ce portfolio :** seules les parties réalisées de Quizy sont présentées ici. Le document complet, avec ce qui est prévu, est dans le [dépôt public](https://github.com/Marc-Stj7/quizy-platform).

Ce document décrit comment la sécurité est intégrée **à chaque étape** du cycle de vie du projet (« shift left ») et comment signaler une vulnérabilité.

## 1. Signaler une vulnérabilité

**Ne créez pas de ticket public** pour une faille de sécurité.

1. Utilisez l'onglet **Security → Report a vulnerability** du dépôt GitHub (signalement privé).
2. Décrivez la faille, les étapes pour la reproduire et son impact.
3. Le mainteneur (Marcel) accuse réception sous **72 heures** et propose un correctif sous **7 jours** pour une faille critique (procédure : [RB-05](docs/security/runbooks/RB-05-vulnerabilite-signalee.md)).

**Hors périmètre :** les attaques par déni de service volumétrique, l'ingénierie sociale contre le mainteneur, les failles de GitHub ou d'Azure eux-mêmes, les banques de questions (signaler une erreur de contenu par un ticket normal).

**Engagement :** nous ne poursuivrons pas une personne qui cherche une faille de bonne foi, sans accéder aux données d'autrui, sans dégrader le service, et qui nous laisse le temps de corriger avant de publier. Nous la créditerons dans l'avis de sécurité si elle le souhaite.

| Version | Maintenue |
|---------|-----------|
| 2.x | ✅ |
| 1.x | ✅ correctifs de sécurité jusqu'à la sortie de la 2.1 |
| < 1.0 | ❌ |

---

## 2. Périmètre

| Phase | Ce qui tourne | Surface d'attaque |
|-------|---------------|-------------------|
| 0-2 | SPA statique sur GitHub Pages ; CLI Node.js sur le poste de l'auteur | Fichiers importés, banques du dépôt, `localStorage`, dépendances npm, pipeline CI |

---

## 3. Analyse des risques

### 3.1 Risques et mesures

| ID | Risque | Prob. | Impact | Mesure |
|----|--------|-------|--------|--------|
| R1 | Dépendance npm vulnérable ou malveillante | Moyenne | Élevé | `npm audit`, Dependabot, `npm ci` avec lockfile, CLI sans dépendance (ADR-13) |
| R2 | Secret committé par erreur | Moyenne | Élevé | Gitleaks en CI, `.gitignore`, `.env.example` |
| R3 | Injection XSS via le contenu des questions | Faible | Moyen | Texte affiché via JSX uniquement ; seul le code en ligne est interprété, par découpage de chaîne et non par HTML ; pas de `dangerouslySetInnerHTML` |
| R4 | Manipulation du `localStorage` (faux scores, historique altéré) | Élevée | Faible | Validation champ par champ à la lecture ; données locales sans valeur probante |
| R5 | Modification non relue sur `main` | Moyenne | Élevé | Protection de branches, PR obligatoire, CI bloquante, auto-relecture à froid (pas de second relecteur) |
| R6 | Workflow GitHub Actions compromis | Faible | Élevé | `permissions: contents: read`, actions officielles épinglées |
| R7 | Perte du code source | Faible | Élevé | Dépôt distant GitHub + clone local + sauvegarde personnelle régulière |
| R8 *(modifié)* | Fichier importé malveillant ou trop gros | Moyenne | Moyen | ≤ 2 Mo et ≤ 1 000 questions, vérifiés **avant** lecture (CLI : sur le même descripteur, lecture bornée) ; validation stricte (type, longueur, format) ; reconstruction d'un nouvel objet avec les seuls champs connus |
| R9 | Résultat modifié pour afficher un faux « Réussi » | Moyenne | Faible | Score, verdict et matrice de maîtrise **recalculés** au réimport |
| R10 | Injection de formule dans un CSV exporté | Faible | Moyen | Cellules commençant par `=`, `+`, `-`, `@` (et tabulation, retour chariot) préfixées par `'` |
| R11 | Fuite de données par un fichier importé | Faible | Moyen | Lecture locale (`FileReader`) ; aucun envoi réseau |
| R12 | Banque de questions altérée (réponse fausse volontaire, contenu inapproprié) | Faible | Moyen | Banques modifiées uniquement par PR relue ; job CI `validate:banks` |
| R13 | CLI : écriture hors de l'espace de travail (chemin `../`, lien symbolique) | Faible | Élevé | Chemins résolus puis vérifiés sous la racine de l'espace de travail ; noms de fichiers dérivés des codes validés, jamais saisis tels quels |
| R14 | CLI : séquences d'échappement ANSI dans une question (affichage trompeur, manipulation du terminal) | Faible | Moyen | Suppression des caractères de contrôle (`\x00-\x1F` sauf `\n`, `\x7F`, `\x9B`) avant affichage |
| R15 | CLI : espace de travail corrompu ou données perdues (écriture interrompue, double écriture, suppression par erreur) | Faible | Moyen | Écriture atomique (fichier temporaire + `rename`), verrou `.quizy.lock`, code à retaper avant de supprimer un contenu, sauvegarde automatique avant toute perte (`qz backup restore`), fichiers versionnés dans Git |
| R16 | Export Markdown piégé (lien ou image distante insérés via le texte d'une question) | Faible | Faible | Échappement des caractères Markdown, aucun lien généré à partir du contenu |

## 4. Sécurité à chaque étape

```
  PLAN ──▶ CODE ──▶ BUILD ──▶ TEST ──▶ RELEASE ──▶ DEPLOY ──▶ MONITOR
   │        │        │         │         │           │           │
 Analyse  ESLint   npm ci   npm audit  Relecture   HTTPS      Dependabot
 risques  Relec-   lockfile Gitleaks   croisée     CSP        Alertes
 (§3)     ture              CodeQL     Tag signé                
                            validate:                         
                            banks                           
```

| Phase | Pratique | Outil | Responsable |
|-------|----------|-------|-------------|
| Planification | Analyse des risques, critères de sécurité dans les tickets | GitHub Issues | Marcel |
| Codage | Règles §5, auto-relecture à froid, pureté de `domain/` et `formats/` | ESLint, PR | Marcel |
| Build | Installation reproductible | `npm ci` | CI |
| Release | PR `develop` → `main` relue à froid, tag annoté | GitHub | Marcel |
| Réponse | Procédures d'incident | [Runbooks](docs/security/runbooks/README.md) | Marcel |

---

## 5. Règles de codage sécurisé

### À faire ✅

- Afficher tout texte de question via JSX (`{text}`). Le code en ligne est rendu par découpage (`split` sur les accents graves) en éléments `<code>`.
- Valider toute donnée lue depuis `localStorage`, un fichier ou le réseau (type, bornes, format) avant usage.
- Utiliser des variables `VITE_*` **uniquement pour des valeurs publiques**.
- Committer `package-lock.json`.
- Ouvrir les liens externes avec `rel="noopener noreferrer"`.

### À ne pas faire ❌

- `dangerouslySetInnerHTML`, `eval()`, `new Function()`.
- Placer un secret dans le front-end : **tout le bundle est public**.
- Committer un fichier `.env`.
- Installer un paquet inconnu sans vérifier popularité, maintenance et nom exact (*typosquatting*).
- Désactiver une règle ESLint de sécurité sans justification dans la PR.

### Lecture sécurisée du stockage local

```js
const isValidEntry = (s) =>
  s && typeof s === 'object' &&
  typeof s.pseudo === 'string' && s.pseudo.length >= 3 && s.pseudo.length <= 20 &&
  Number.isInteger(s.score) && s.score >= 0 && s.score <= 100000 &&
  typeof s.course === 'string' && s.course.length <= 50 &&
  !Number.isNaN(Date.parse(s.date));

export function loadHighScores() {
  try {
    const raw = JSON.parse(localStorage.getItem('react-quiz:highscores') ?? '[]');
    return Array.isArray(raw) ? raw.filter(isValidEntry) : [];
  } catch {
    return [];
  }
}
```

### Import de fichiers (web et CLI)

- Vérifier l'extension **et** la taille (≤ 2 Mo) **avant** de lire.
- Construire un **nouvel objet** avec les seuls champs connus, après validation ; ne jamais réutiliser l'objet importé.
- Ne jamais interpréter le contenu comme du HTML, une URL ou du code.
- Refuser tout l'import si une seule question est invalide (RG-23).

### CLI

- Résoudre chaque chemin (`path.resolve`) puis vérifier qu'il reste sous la racine de l'espace de travail ; refuser les liens symboliques sortants (`fs.realpath`).
- Dériver les noms de fichiers des codes validés (`ceh-312-50.questions.json`), jamais d'une saisie brute.
- Nettoyer les caractères de contrôle avant tout affichage terminal (R14).
- Ne jamais exécuter de commande système à partir du contenu d'un fichier.

## 6. Gestion des secrets

| Règle | Détail |
|-------|--------|
| Modèle | `.env.example` committé, sans valeur réelle |
| Fichier réel | `.env` dans `.gitignore`, jamais committé |
| CI | **Settings → Secrets and variables → Actions** |
| Fuite constatée | 1) Révoquer · 2) Régénérer · 3) Prévenir l'enseignant référent si le projet est évalué · 4) Nettoyer l'historique si nécessaire · 5) Vérifier les journaux d'accès |

---

## 7. Sécurité du dépôt et en-têtes

### 7.2 En-têtes HTTP

GitHub Pages ne permet pas d'en-têtes personnalisés : la CSP est ajoutée en `<meta>` au build par `vite.config.js` (solution partielle : `frame-ancestors` est ignoré dans une balise `<meta>`). Le conteneur nginx (`infra/docker/nginx/`) envoie la même politique en en-tête HTTP, avec `frame-ancestors 'none'`.

```html
<meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'">
```

- `font-src 'self'` : la police Manrope est servie avec l'application, sans service externe (R11) ; elle n'est jamais intégrée en `data:`.
- `form-action 'self'` : le formulaire des meilleurs scores est traité en JavaScript ; aucun envoi vers un autre site n'est possible.
- Le thème est appliqué par `public/theme-init.js`, un fichier et non un script en ligne, pour respecter `script-src 'self'`.

---
