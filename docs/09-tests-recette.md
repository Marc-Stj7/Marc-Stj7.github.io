# 09. Plan de tests et cahier de recette

Ce document complète la section « Tests » de [03-dat.md](03-dat.md) et traduit les exigences `E1` à `E8` de [01-cdc.md](01-cdc.md) en vérifications concrètes.

> Conformément à la règle de rédaction du projet, aucun résultat non exécuté n'est inventé. Les lignes non relevées restent marquées `À compléter`.

## 1. Tests automatisés existants

Commande unique : `npm test` (`vitest run`, configuration dans [vite.config.ts](../vite.config.ts) : `src/**/*.test.ts` et `scripts/**/*.test.mjs`).

| Fichier | Niveau | Ce qui est vérifié |
|---|---|---|
| [src/components/terminal/commands.test.ts](../src/components/terminal/commands.test.ts) | Unitaire | Sorties sans erreur de `help`, `whoami`, `mindset`, `cypki --help`, `cypki doctor`, `cypki leaf verify`, `pipeline`, `opsec` ; une commande sans contenu ou en erreur n'est ni annoncée ni exécutée ; insensibilité à la casse/espaces ; saisie vide ; `clear` ; commande inconnue (`help`) ; mention `Simulation` systématique sur `cypki` ; transmission du code `unlock` sans l'afficher ; option `cypki` inconnue refusée. |
| [src/utils/projectUrl.test.ts](../src/utils/projectUrl.test.ts) | Unitaire + intégrité des données | Aller-retour `readView`/`writeView` (`?categorie=` et `?projet=`) ; filtrage des valeurs inconnues ; préservation des autres paramètres d'URL ; projets aux `id` uniques ; uniquement des `repoUrl` en `https://`. |
| [src/utils/markdown.test.ts](../src/utils/markdown.test.ts) | Unitaire | Analyseur Markdown : titres, listes imbriquées, tableaux, code, citations ; aucun HTML brut produit ; seuls https et les documents `.md` voisins sont suivis (`javascript:`, `data:` et `http:` refusés). |
| [src/data/catalog.test.ts](../src/data/catalog.test.ts) | Intégrité des données | Outils, compétences et documents : identifiants uniques, références valides, compétence sans preuve refusée, `05-contenu.md` jamais exposé, chaque document se charge et s'analyse. |
| [src/services/catalog.test.ts](../src/services/catalog.test.ts) | Contrat du catalogue | Catalogue version 1 complet ; relu sans erreur après passage en JSON ; refus d'une version, d'une liste, d'une date, d'un document privé ou orphelin, de projets en double ; fichiers embarqués identiques à `documentMetas.ts` ; libellé pour chaque avancement ; aucune catégorie vide ; aucun titre générique. |
| [src/services/dataProvider.test.ts](../src/services/dataProvider.test.ts) | Unitaire (fetch simulé) | Fournisseur statique sans réseau ; API en https seulement ; catalogue jamais demandé à l'API ; envoi JSON sans cookie ; traduction de 400, 413, 429, 5xx, coupure réseau et délai dépassé ; préchauffage `/api/health` ; statistiques coupées si le visiteur refuse le suivi. |
| [src/utils/csp.test.ts](../src/utils/csp.test.ts) | Unitaire | CSP fermée en version statique ; seule l'origine de l'API ajoutée à `connect-src` ; API sans TLS refusée hors localhost. |
| `server/test/app.test.ts` | API (stockage en mémoire) | Santé et en-têtes, CORS, 404, catalogue publié et cache, RG-05, formulaires (RG-20, RG-22, RG-23, IP jamais en clair), demandes d'accès, statistiques (RG-28), administration (jeton, transitions RG-21 et RG-26, journal RG-31, projets, export RG-29), purge RG-24. |
| `server/test/domain.test.ts` | Unitaire | Validation du catalogue, transitions, configuration, empreintes, anti-spam, règle TLS de connexion. |
| `server/test/postgres.test.ts` | Intégration (PostgreSQL réel si `TEST_DATABASE_URL`) | 27 tables, migrations idempotentes, aller-retour du catalogue, contraintes SQL, jetons expirés ou révoqués, purge, API complète sur PostgreSQL. |
| `server/test/model.test.ts` | Cohérence documentaire | MLD de [13-modele-donnees.md](13-modele-donnees.md) identique au MPD (tables, colonnes, ordre) ; chaque table documentée dans le dictionnaire. |
| [scripts/vault.test.mjs](../scripts/vault.test.mjs) | Unitaire + compatibilité script/navigateur | Ouverture du coffre avec 2 codes distincts (avec trim) ; refus d'un code faux ou vide ; refus d'un bloc `data` ou `keys` altéré ; sel et IV uniques par chiffrement ; 600 000 itérations PBKDF2 par défaut ; rejet des codes faibles ou dupliqués (`codeProblem`, `sealVault`) ; lecture de `#access=<code>` (`accessCodeFrom`). |

## 2. Contrôles statiques et build

| Commande | Rôle |
|---|---|
| `npm run lint` | ESLint (`@eslint/js`, `typescript-eslint` strict, `react-hooks`, `no-console: error` sur `src/`). |
| `npm run build` | Vérification TypeScript stricte (`tsc -b`), build Vite dans `dist/` avec injection de la balise `<meta>` CSP, puis génération de `dist/sbom.json` via `postbuild` (`npm sbom --sbom-format=cyclonedx --omit=dev`). |
| `npm audit --audit-level=high` | Analyse des vulnérabilités npm de sévérité élevée ou critique (exécutée en CI). |

## 3. Matrice de recette (exigences E1 à E8)

| Réf. | Exigence | Méthode de vérification | Preuve attendue | Statut |
|---|---|---|---|---|
| E1 | Lisible sur mobile | Ouvrir la page à 360 px de largeur (devtools ou Playwright) et parcourir toutes les sections et modales | Aucun défilement horizontal (`scrollWidth <= innerWidth`), boutons rapides du terminal visibles | À compléter |
| E2 | Accessible | Navigation 100 % au clavier (lien d'évitement, menu, terminal, filtres, modale projet avec Échap et retour du focus, coffre recruteur) ; vérification des contrastes WCAG 2.1 AA ; `prefers-reduced-motion: reduce` | Relevé clavier/axe-core ou Lighthouse, contrastes documentés dans [04-wireframes.md](04-wireframes.md) | À compléter |
| E3 | Rapide | Vérifier les chunks produits par `npm run build` et l'onglet Réseau au chargement initial puis à l'ouverture d'un projet avec diagramme (`Quizy`) | Chunk `mermaid` chargé uniquement à l'ouverture de la modale | À compléter |
| E4 | Aucun lien mort | Vérifier que les projets sans `repoUrl` n'affichent aucun lien ; tester tous les liens externes (`profile.links`, `repoUrl`) et `/sbom.json` | Aucune erreur HTTP 4xx/5xx | À compléter |
| E5 | Aucun secret dans Git | Inspection manuelle + recherche dans le dépôt et dans `dist/` (aucun code, e-mail ou téléphone en clair) ; scan automatique si configuré (voir [11-cicd.md](11-cicd.md)) | Rapport de scan ou résultat `git grep` | À compléter |
| E6 | Honnête | Vérifier la mention `Simulation` dans le terminal `cypki`, le rôle de l'IA sur chaque projet renseigné, le masquage de la section REX tant que `interviewRex` est vide | Contrôle visuel et tests `commands.test.ts` | À compléter |
| E7 | Référençable | Inspecter `dist/index.html` : `<title>`, `<meta name="description">`, balises Open Graph, `<noscript>`, puis vérifier après ajout de l'URL cible : `canonical`, `og:image`, JSON-LD `Person`, `sitemap.xml` | Extrait HTML final + test d'aperçu | À compléter |
| E8 | Typé strictement | Lancer `npm run build` (`tsc -b && vite build`) | Code de sortie 0 sans erreur TypeScript | Vérifié en local le 27/12/2026 |

### Version complète (exigences E9 à E18)

| Réf. | Exigence | Méthode de vérification | Preuve attendue | Statut |
|---|---|---|---|---|
| E9 | Un seul catalogue | `npm run build`, puis `cd server && npm run db:seed -- ../dist/data/catalog.v1.json` sur une base jetable, puis `npm run export:static` et comparaison | Import sans erreur ; export au même contenu, listes dans le même ordre | Vérifié le 21/12/2026 sur PostgreSQL 16 local : 17 projets, 41 outils, 19 compétences, aller-retour identique |
| E10 | Statique d'abord | Site construit avec `VITE_API_URL`, API arrêtée : parcourir toutes les sections | Tout s'affiche ; seuls les formulaires signalent l'attente | À compléter |
| E11 | Formulaires sûrs | Tests `app.test.ts` ; en ligne : champ inconnu, 6 envois en 10 minutes | 400 ; 429 au 6e envoi | Tests automatiques |
| E12 | Administration tracée | Tests `app.test.ts` ; en ligne : route d'administration sans jeton | 401 ; une ligne de journal par modification | Tests automatiques |
| E13 | Export vérifiable | `POST /api/v1/admin/exports` ; recalculer le SHA-256 du JSON reçu | Empreintes identiques ; aucun brouillon exporté | Tests automatiques |
| E14 | Statistiques respectueuses | Navigateur avec Do Not Track : onglet Réseau | Aucun appel à `/api/v1/events` ; aucun cookie | À compléter |
| E15 | Données minimisées | Tests de purge ; requête SQL sur `empreinte_ip` des lignes de plus de 30 jours | Aucune empreinte de plus de 30 jours | Tests automatiques |
| E16 | Prêt pour l'anglais | Insérer une traduction `en` dans `projet_traduction` ; une traduction `fr` est refusée | Contrainte respectée | À compléter |
| E17 | Gratuit | Tableaux de bord Render et Neon | Offre gratuite, aucune carte enregistrée | À compléter |
| E18 | Testé | Job `server` de la CI | Vert à chaque push | À compléter (première exécution en CI) |

## 4. Scénarios navigateur et sécurité manuels

1. **Terminal** : taper `help`, `whoami`, `cypki --help`, flèche haut/bas pour l'historique, `unlock <faux-code>` (vérifier que le code est masqué à l'écran et absent de l'historique), `clear`.
2. **Filtres et modale projet** : filtrer sur « Assisté par IA », vérifier `?categorie=ai-augmented` dans l'URL, ouvrir `Quizy`, vérifier `?projet=quizy`, contrôler le rendu Mermaid sous CSP active, recharger la page (la modale doit se rouvrir), fermer avec `Échap` (le focus revient sur la carte).
3. **Diagramme Mermaid invalide** : vérifier en test local ou temporaire que l'erreur affiche le code source dans un bloc `<pre>` (branche `state === 'failed'` de `MermaidDiagram.tsx`).
4. **Coffre recruteur** : ouvrir `/#access=<code-valide>` et vérifier que le fragment est immédiatement retiré de l'URL via `history.replaceState`, qu'aucune donnée n'est écrite dans `localStorage`, `sessionStorage`, cookies ou console, et qu'un rechargement ou le bouton « Verrouiller » referme le coffre. Tester aussi un code invalide (message d'erreur générique).
5. **Parité CSP** : comparer la fonction `contentSecurityPolicy()` de `src/utils/csp.ts` (sans API) et la directive `Content-Security-Policy` dans [infra/nginx.conf](../infra/nginx.conf). Les deux doivent être identiques, à l'exception de `frame-ancestors 'none'` présent uniquement dans Nginx.
6. **Conteneur Docker durci** :

   ```bash
   docker compose -f infra/docker-compose.yml up --build -d
   docker compose -f infra/docker-compose.yml exec web id
   curl -I http://127.0.0.1:8080/
   docker compose -f infra/docker-compose.yml exec web wget -qO- http://127.0.0.1:8080/sbom.json | head -c 200
   docker compose -f infra/docker-compose.yml down
   ```

   Attendus : UID/GID `101:101` (non-root), en-têtes `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, pas d'en-tête `Server` versionné (`server_tokens off`), `Strict-Transport-Security` absent en HTTP direct et présent uniquement si `X-Forwarded-Proto: https`.

## 5. Tests manquants à envisager

Déjà couvert par `npm run e2e` ([e2e/site.e2e.mjs](../e2e/site.e2e.mjs), Playwright pilotant Chrome installé) : titre, 360 px sans défilement horizontal, filtre par compétence, lecture d'un document Markdown avec retour du focus, masquage du code `unlock`, code faux refusé, double validation d'un code valide (si `E2E_CODE` est défini dans l'environnement, jamais en argument). Exécuté en CI après le build (Chrome préinstallé sur `ubuntu-24.04`), sans `E2E_CODE` : le test du code valide reste donc local.

- Compléter ces tests E2E : parcours clavier, rendu Mermaid sous CSP, flux `#access=`.
- Audit automatisé d'accessibilité (axe-core ou Lighthouse CI).
- Vérification automatisée de parité CSP entre `src/utils/csp.ts` et [infra/nginx.conf](../infra/nginx.conf).
- Écrans de la version complète (phase 3) : parcours des formulaires au clavier, états d'envoi annoncés, serveur simulé lent.
- Analyse d'image Docker (`trivy image`), lint Dockerfile (`hadolint`) et tests de structure (`container-structure-test`).
