# 10. Guide de déploiement et d'exploitation

Ce runbook décrit comment mettre en ligne **theportfolio**, vérifier le déploiement, revenir en arrière et gérer les données stockées hors Git.

## 1. Prérequis

- Node.js `>=22` ([package.json](../package.json)) ; version utilisée en CI et Docker : **Node 26** ([.github/workflows/deploy.yml](../.github/workflows/deploy.yml), [infra/Dockerfile](../infra/Dockerfile)).
- Pour la cible conteneur : Docker et Docker Compose v2.
- Pour la gestion du coffre recruteur : KeePassXC et un fichier JSON source conservé **hors du dépôt**.

## 2. Déploiement sur GitHub Pages (production principale)

### Configuration initiale du dépôt GitHub

1. **Nom du dépôt et option `base`** :
   - Dépôt `<username>.github.io` : conserver `base: '/'` dans [vite.config.ts](../vite.config.ts).
   - Autre nom de dépôt (`https://<username>.github.io/<depot>/`) : **point d'attention** — même si [vite.config.ts](../vite.config.ts) indique `base: '/<depot>/'`, trois références actuelles utilisent un chemin absolu depuis `/` :
     - [index.html](../index.html) : `/favicon.svg`
     - [src/index.css](../src/index.css) : `/fonts/NationalPark-*.ttf` et `/fonts/RedHatMono-Regular.ttf`
     - [src/components/layout/Footer.tsx](../src/components/layout/Footer.tsx) : `/sbom.json`

     Pour un déploiement en sous-chemin, il faut d'abord adapter ces chemins (ou utiliser un dépôt `<username>.github.io` / un domaine personnalisé à la racine).
2. Activer **Settings > Pages > Source : GitHub Actions**. Ne jamais laisser « Deploy from a branch » : GitHub publierait alors le code source brut (`index.html` appelle `/src/main.tsx`) et le site s'afficherait en page blanche. Arrêt d'urgence : choisir la branche « None », puis cliquer sur **Save**.
3. Configurer l'environnement **Settings > Environments > `github-pages`** : limiter le déploiement à la branche `main`.
4. Renseigner les éléments finaux avant publication publique : voir la checklist de [06-securite.md](06-securite.md) et la section SEO de [03-dat.md](03-dat.md) (`canonical`, `og:image`, JSON-LD `Person`, `sitemap.xml`).

### Publier une version

Tant que le contenu est provisoire, la publication est manuelle :

1. Pousser sur `main` (ou fusionner une pull request verte).
2. Ouvrir **Actions > Vérifier et publier > Run workflow** sur la branche `main`.
3. Attendre la réussite des jobs `build` puis `deploy`.
4. Vérifier l'URL affichée dans le job `deploy` (sortie `page_url`).

### Passer en publication automatique (quand le contenu est prêt)

Actuellement, [deploy.yml](../.github/workflows/deploy.yml) limite l'upload et le job `deploy` à `github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main'`. Pour publier automatiquement à chaque push sur `main`, élargir la condition des deux étapes/jobs à `push` sur `main` (et conserver `pull_request` sans déploiement).

## 3. Déploiement en conteneur Docker (option VPS)

[infra/docker-compose.yml](../infra/docker-compose.yml) publie uniquement `127.0.0.1:8080` en HTTP. En production, il faut placer un reverse proxy TLS devant le conteneur.

### Lancement local / validation

```bash
docker compose -f infra/docker-compose.yml up --build
```

Accessible sur `http://127.0.0.1:8080`. Le conteneur tourne avec :

- utilisateur non-root `101:101` (`nginx:stable-alpine`) ;
- système de fichiers racine en lecture seule (`read_only: true`) ;
- `tmpfs` `/tmp` limité à 16 Mo ;
- `cap_drop: [ALL]` et `no-new-privileges:true` ;
- limites `mem_limit: 128m` et `pids_limit: 100` ;
- `HEALTHCHECK` toutes les 30 s sur `http://127.0.0.1:8080/`.

### Mise en ligne derrière TLS (À compléter selon l'hébergeur)

- **Domaine / DNS** : `À compléter`.
- **Reverse proxy** (Caddy, Traefik ou Nginx hôte) : terminer TLS, rediriger HTTP vers HTTPS, transmettre `X-Forwarded-Proto: https` afin d'activer l'en-tête HSTS configuré dans [infra/nginx.conf](../infra/nginx.conf).
- **Certificats TLS** : renouvellement automatique (ACME / Let's Encrypt ou équivalent) — `À compléter`.
- **Rotation des journaux** : logs Nginx envoyés sur `stdout`/`stderr` ; configurer la limite de taille du driver Docker (`json-file` `max-size` / `max-file`) côté hôte.
- **Épinglage d'images** : les images `node:26-alpine` et `nginx:stable-alpine` dans [infra/Dockerfile](../infra/Dockerfile) ne sont pas encore épinglées par digest SHA-256 (à ajouter pour des builds strictement reproductibles).

## 3 bis. Version complète : API et base

Procédure complète, offres gratuites et plan sur 6 jours : [15-hebergement-gratuit.md](15-hebergement-gratuit.md). En résumé :

1. Base Neon : deux rôles (migrations, application), `npm run db:migrate`, `npm run db:seed -- ../dist/data/catalog.v1.json`, administrateur et jeton (`npm run token:hash`).
2. API Render : racine `server`, `npm ci && npm run build`, `npm start`, santé `/api/health`, variables `NODE_ENV`, `DATABASE_URL`, `ALLOWED_ORIGINS`, `IP_HASH_SALT`, `TRUST_PROXY`.
3. Site : variable de dépôt `VITE_API_URL`, puis nouvelle publication.

Retour arrière : Render permet de redéployer une version précédente du service ; le site revient en version statique en supprimant `VITE_API_URL` puis en republiant. Une migration de base ne se défait pas : elle se corrige par une nouvelle migration.

Rotation du jeton d'administration : générer un nouveau jeton dans KeePassXC, insérer son empreinte, puis renseigner `revoque_le` sur l'ancien (`UPDATE jeton_api SET revoque_le = now() WHERE id = …`).

## 4. Vérifications post-déploiement (smoke tests)

Exécuter après chaque mise en ligne :

1. Page d'accueil HTTP 200 et absence d'erreur dans la console navigateur.
2. En-têtes de sécurité (Docker) ou balise `<meta http-equiv="Content-Security-Policy">` (GitHub Pages) présents.
3. `/sbom.json` accessible en HTTP 200 et au format JSON valide (CycloneDX).
4. Ouverture du projet `Orchestrateur PKI` : diagramme Mermaid dessiné sans blocage CSP.
5. Ouverture d'un lien `#access=<code>` réel : fragment supprimé de l'URL, données affichées, bouton « Verrouiller » fonctionnel.
6. Affichage mobile 360 px sans défilement horizontal.
7. `dist/data/catalog.v1.json` accessible (HTTP 200, JSON valide, `version: 1`).
8. Version complète : `/api/health` répond 200 ; balise CSP avec l'origine de l'API ; route d'administration sans jeton : 401.

## 5. Procédure de retour arrière (rollback)

### GitHub Pages

1. Identifier le dernier commit sain : `git log --oneline`.
2. Annuler le commit fautif avec `git revert <sha>` (préféré à un force-push sur `main`), pousser, puis relancer **Run workflow** sur `main`.
3. Vérifier la version déployée via les smoke tests ci-dessus.

### Docker / VPS

1. Tagger chaque image construite avec le SHA court ou la version (ex. `theportfolio:<version>`).
2. En cas de régression, redémarrer avec le tag précédent (`docker compose ... up -d`) et vérifier `HEALTHCHECK` (`docker ps`).

## 6. Rotation et révocation d'un code recruteur

La procédure cryptographique détaillée figure dans [06-securite.md](06-securite.md). En exploitation :

1. Générer ou mettre à jour les codes dans KeePassXC (`Portfolio/Recruteurs`).
2. Préparer le JSON **hors du dépôt** (exemple de structure) :

   ```json
   {
     "phone": "+000 00 000 00 00",
     "email": "contact@example.com",
     "availability": "À compléter",
     "links": [{ "label": "CV (PDF)", "url": "https://example.com/cv.pdf" }]
   }
   ```

3. Exécuter `node scripts/encrypt-vault.mjs <chemin-hors-depot>`.
4. Vérifier que le diff de [src/data/recruiterVault.ts](../src/data/recruiterVault.ts) ne contient que des valeurs Base64.
5. Lancer `npm test` et `npm run build`, committer, pousser et publier.
6. **Rappel** : retirer un code ne supprime pas les blobs déjà publiés dans l'historique Git ; si une coordonnée est compromise, il faut changer la donnée elle-même.

## 7. Sauvegardes hors Git

Ces éléments ne sont pas versionnés et doivent être sauvegardés séparément :

| Élément | Rôle | Emplacement de sauvegarde |
|---|---|---|
| Base KeePassXC (`*.kdbx`) | Codes recruteurs, clés SSH, correspondance code ↔ entreprise | `À compléter` |
| Fichier JSON source du coffre | Données en clair servant à régénérer `recruiterVault.ts` | `À compléter` (hors dépôt) |
| `docs/05-contenu.md` (fichier local, ignoré par Git) | Brouillon privé des contenus et préparation d'entretien | `À compléter` (hors dépôt) |

## 8. Observabilité et confidentialité

- **Analytics / télémétrie** : aucun traceur ni cookie n'est intégré dans le site (à confirmer explicitement si un outil respectueux de la vie privée est ajouté plus tard).
- **Surveillance de disponibilité** : `À compléter` (aucun moniteur externe configuré/documenté à ce stade).
