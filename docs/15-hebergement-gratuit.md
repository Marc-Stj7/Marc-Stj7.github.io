# 15. Stratégie d'hébergement gratuit

Version 1.0 du 21/12/2026. Offres vérifiées ce jour-là sur les pages citées en fin de document. Les offres gratuites changent souvent : relire les sources avant chaque mise en ligne.

## Besoin

| Élément | Besoin | Contrainte |
|---|---|---|
| Site (les deux versions) | Fichiers statiques, HTTPS | Déjà sur GitHub Pages |
| API (version complète) | Node 22 ou plus, HTTPS, variables d'environnement secrètes | Gratuit, sans carte bancaire |
| Base (version complète) | PostgreSQL 16, TLS, sauvegarde | Gratuit, sans carte bancaire, **sans expiration** |
| Trafic attendu | Quelques dizaines de visites par jour, quelques messages par semaine (estimation, pas une mesure) | — |
| Échéance | Candidatures à partir du 27/12/2026 | 6 jours |

## Comparatif

| Offre | Rôle | Carte bancaire | Limites relevées | Verdict |
|---|---|---|---|---|
| GitHub Pages | Site | Non | Site public, pas d'en-têtes personnalisés (d'où la CSP en balise meta) | **Retenu** (déjà en place) |
| Render, service web gratuit | API | Non | Mise en veille après 15 minutes sans requête, réveil d'environ une minute ; 750 heures d'instance par mois ; système de fichiers éphémère ; bande passante réduite (5 Go signalés par une source tierce, à vérifier) | **Retenu** pour l'API |
| Render, PostgreSQL gratuit | Base | Non | La base gratuite expire après 30 jours | Écarté : perte des données |
| Neon, offre gratuite | Base | Non | 1 Go de stockage par projet ; 100 heures de calcul (CU-heures) par mois ; mise en veille après 5 minutes ; 5 Go de transfert | **Retenu** pour la base |
| Oracle Cloud, Always Free | API et base sur une VM | Oui | Ressources généreuses, mais carte exigée et limites exactes à confirmer | Plus tard, pour une version Docker complète |
| Koyeb | API | Carte ou empreinte signalée | — | Écarté |

## Choix retenu

```mermaid
flowchart LR
  V["Visiteur"] -->|HTTPS| GP["GitHub Pages : site + catalog.v1.json"]
  V -->|"HTTPS, formulaires"| RD["Render : API Fastify"]
  RD -->|"TLS vérifié"| NE[("Neon : PostgreSQL 16")]
```

**GitHub Pages + Render (API) + Neon (base)**, pour 0 € par mois et sans carte bancaire. Décision tracée dans [ADR-0009](adr/0009-hebergement-render-neon.md).

Pourquoi la mise en veille ne gêne pas : le site est **statique d'abord**. Les visiteurs lisent tout sur GitHub Pages ; seuls les formulaires attendent le réveil de l'API, et le site lance ce réveil (`/api/health`) dès l'ouverture de la section Contact. Il ne faut **pas** simuler du trafic pour garder l'API éveillée : cela consomme le quota d'heures sans bénéfice pour les visiteurs.

Pourquoi la base sur Neon et non sur Render : la base gratuite de Render expire au bout de 30 jours ; celle de Neon n'expire pas.

## Mise en ligne pas à pas

### 1. Base Neon

1. Créer un compte, puis un projet `theportfolio`, région la plus proche (Europe), PostgreSQL 16.
2. Créer deux rôles :
   - `portfolio_owner`, pour les migrations, utilisé seulement depuis le poste ;
   - `portfolio_app`, pour l'API, avec les seuls droits de lecture et d'écriture :

```sql
GRANT USAGE ON SCHEMA public TO portfolio_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO portfolio_app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO portfolio_app;
ALTER DEFAULT PRIVILEGES FOR ROLE portfolio_owner IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO portfolio_app;
ALTER DEFAULT PRIVILEGES FOR ROLE portfolio_owner IN SCHEMA public GRANT USAGE ON SEQUENCES TO portfolio_app;
```

3. Ranger les deux chaînes de connexion dans KeePassXC. Elles contiennent un mot de passe : jamais dans Git, ni dans un ticket.
4. Sur le poste, dans `server/.env` (ignoré par Git) : `DATABASE_URL=<chaîne de portfolio_owner>`, puis :

```bash
cd server
npm ci
npm run db:migrate
cd .. && npm run build && cd server
npm run db:seed -- ../dist/data/catalog.v1.json
```

   Attention : `db:seed` remplace tout le catalogue. Un nouvel import efface les brouillons, les modifications faites par l'API et les traductions ; lancer `npm run export:static` avant (il ne sauve que le contenu publié).

5. Créer l'administrateur et son jeton : générer le jeton dans KeePassXC (48 caractères, lettres et chiffres), puis `npm run token:hash` (saisie masquée) et exécuter les deux `INSERT` affichés (`administrateur`, puis `jeton_api` avec une expiration à 90 jours).

### 2. API sur Render

1. Nouveau service web relié au dépôt, branche `main`, **Root Directory** `server`.
2. Build : `npm ci && npm run build`. Démarrage : `npm start`. Contrôle de santé : `/api/health`. Offre : gratuite.
3. Variables d'environnement (saisies dans Render, jamais dans Git) :

| Variable | Valeur |
|---|---|
| `NODE_ENV` | `production` |
| `NODE_VERSION` | `24` ou plus récent (selon ce que Render propose) |
| `DATABASE_URL` | Chaîne de connexion de `portfolio_app` (`sslmode=require`) |
| `ALLOWED_ORIGINS` | `https://marc-stj7.github.io` |
| `IP_HASH_SALT` | 48 caractères aléatoires générés dans KeePassXC |
| `TRUST_PROXY` | `1` pour commencer, puis vérifier avec le contrôle « adresse forgée » ci-dessous. Jamais `true` : les limites d'envoi deviennent contournables |

4. Vérifier : `https://<service>.onrender.com/api/health` répond `{"status":"ok","storage":"postgres"}` (première requête lente : réveil).

### 3. Site en version complète

1. Dans le dépôt GitHub : Settings > Secrets and variables > Actions > **Variables**, créer `VITE_API_URL=https://<service>.onrender.com`. C'est une adresse publique, pas un secret.
2. `deploy.yml` passe déjà cette variable à l'étape `npm run build`. Sans variable, le build reste en version statique. Relancer la publication.
3. Vérifier la balise CSP du site publié : `connect-src 'self' https://<service>.onrender.com`.

### 4. Contrôles après mise en ligne

| Contrôle | Attendu |
|---|---|
| Site, API arrêtée | Tout s'affiche (E10) |
| `curl -i https://<service>.onrender.com/api/health` | 200, en-têtes `x-content-type-options`, `content-security-policy` |
| Appel depuis une autre origine | Refusé par CORS |
| Route d'administration sans jeton | 401 |
| 6 envois de formulaire en 10 minutes | Le 6e reçoit 429 |
| 6 envois avec un en-tête `X-Forwarded-For` différent à chaque fois (adresse forgée) | Le 6e reçoit quand même 429 ; sinon, `TRUST_PROXY` est trop grand |

## Limites et risques

| Risque | Effet | Parade |
|---|---|---|
| Réveil lent de l'API | Premier envoi de formulaire long | Préchauffage à l'ouverture de la section Contact ; message « Le serveur se réveille » |
| Quota Neon dépassé | Base indisponible jusqu'au mois suivant | Trafic très inférieur au quota ; base qui se met en veille ; statistiques agrégées par jour |
| Changement des offres | Service coupé ou payant | Site statique indépendant ; export du catalogue ; image Docker prête pour une VM |
| Perte de la base | Messages perdus | Le catalogue se reconstruit depuis Git (`db:seed`) ; Neon garde un historique de restauration limité ; exporter régulièrement |
| Fuite d'une chaîne de connexion | Accès à la base | Rôle applicatif sans droits de structure ; rotation du mot de passe dans Neon ; KeePassXC |

## Plan sur 6 jours (22 au 27/12/2026)

| Jour | Tâche | Résultat attendu |
|---|---|---|
| Mar. 22/12 | Relire le contenu, publier la **version statique** (priorité absolue) | Site en ligne, recette mobile faite |
| Mer. 23/12 | Créer la base Neon, migrer, importer le catalogue ; créer le service Render | `/api/health` et `/api/v1/catalog` en ligne |
| Jeu. 24/12 | **Rien de prévu** : examen final de la certification pentest | — |
| Ven. 25/12 | Jeton d'administration, contrôles de sécurité du tableau ci-dessus | API vérifiée |
| Sam. 26/12 | Mettre à jour CV et lettre : liens vers le site, le dépôt et l'API | Candidatures prêtes |
| Dim. 27/12 | Envoyer les premières candidatures | — |

Les formulaires de contact et l'écran d'administration (phase 3) viennent après les premières candidatures : la version statique et l'API en ligne suffisent pour les montrer en entretien.

## Sources (consultées le 21/12/2026)

- Render, offre gratuite : https://render.com/docs/free
- Render, mise en veille et démarrage à froid : https://render.com/articles/do-render-apps-sleep-or-have-cold-starts
- Neon, offre gratuite : https://neon.com/docs/introduction/free-plan
- Neon, limites et quotas de l'offre gratuite : https://neon.com/faqs/free-plan-limits-and-quotas
- Panorama des hébergements gratuits (source tierce) : https://snapdeploy.dev/state-of-free-hosting
- Comparatif d'hébergements d'API gratuits (source tierce) : https://dev.to/snapdeploy/free-backend-hosting-7-platforms-that-wont-kill-your-api-2026-1i1g
